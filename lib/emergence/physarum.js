import { blit, gridFor, makeField, quietRamp } from './field'

// Slime mould (Physarum polycephalum), after Jeff Jones's 2010 model.
// Every agent samples the trail ahead, to its left and to its right, turns toward
// the strongest reading, steps forward and leaves a deposit. The trail spreads and
// fades. Nothing tells the agents to build a network; they build one anyway.

const TURNS = 1024 // headings are stored as steps around a circle
const COS = new Float32Array(TURNS)
const SIN = new Float32Array(TURNS)
for (let i = 0; i < TURNS; i++) {
  COS[i] = Math.cos((i / TURNS) * Math.PI * 2)
  SIN[i] = Math.sin((i / TURNS) * Math.PI * 2)
}

export default function physarum({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 3 : 2, lowPower ? 90000 : 340000)
  const field = makeField(cols, rows)
  const lut = quietRamp(colors, { reach: 0.3, red: 0.3 })
  const size = cols * rows
  let trail = new Float32Array(size)
  let scratch = new Float32Array(size)

  // Fewer agents than the grid could hold, so the network stays open.
  const count = Math.min(lowPower ? 5000 : 16000, Math.round(size * 0.05))
  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const heading = new Uint16Array(count)
  for (let i = 0; i < count; i++) {
    x[i] = Math.random() * cols
    y[i] = Math.random() * rows
    heading[i] = (Math.random() * TURNS) | 0
  }

  const SENSOR_ANGLE = Math.round(TURNS * 0.085) // about 30 degrees
  const TURN = Math.round(TURNS * 0.07)
  const SENSOR_REACH = 9
  const DEPOSIT = 0.5
  const DECAY = 0.89
  const SPREAD = 0.42 // how much of each cell is shared with its neighbours per step

  const sense = (px, py) => {
    let cx = px | 0
    let cy = py | 0
    if (cx < 0) cx += cols
    else if (cx >= cols) cx -= cols
    if (cy < 0) cy += rows
    else if (cy >= rows) cy -= rows
    return trail[cy * cols + cx]
  }

  const step = () => {
    for (let i = 0; i < count; i++) {
      const h = heading[i]
      const l = (h - SENSOR_ANGLE + TURNS) & (TURNS - 1)
      const r = (h + SENSOR_ANGLE) & (TURNS - 1)
      const ahead = sense(x[i] + COS[h] * SENSOR_REACH, y[i] + SIN[h] * SENSOR_REACH)
      const left = sense(x[i] + COS[l] * SENSOR_REACH, y[i] + SIN[l] * SENSOR_REACH)
      const right = sense(x[i] + COS[r] * SENSOR_REACH, y[i] + SIN[r] * SENSOR_REACH)

      let next = h
      if (ahead < left && ahead < right) next = h + (Math.random() < 0.5 ? -TURN : TURN)
      else if (left > ahead && left > right) next = h - TURN
      else if (right > ahead && right > left) next = h + TURN
      next = (next + TURNS) & (TURNS - 1)
      heading[i] = next

      let nx = x[i] + COS[next]
      let ny = y[i] + SIN[next]
      if (nx < 0) nx += cols
      else if (nx >= cols) nx -= cols
      if (ny < 0) ny += rows
      else if (ny >= rows) ny -= rows
      x[i] = nx
      y[i] = ny
      trail[(ny | 0) * cols + (nx | 0)] += DEPOSIT
    }

    // Share the trail with its neighbours (two passes of a three-cell average), then fade it.
    for (let row = 0; row < rows; row++) {
      const o = row * cols
      scratch[o] = (trail[o + cols - 1] + trail[o] + trail[o + 1]) / 3
      for (let c = 1; c < cols - 1; c++) {
        scratch[o + c] = (trail[o + c - 1] + trail[o + c] + trail[o + c + 1]) / 3
      }
      scratch[o + cols - 1] = (trail[o + cols - 2] + trail[o + cols - 1] + trail[o]) / 3
    }
    for (let row = 0; row < rows; row++) {
      const o = row * cols
      const up = (row === 0 ? rows - 1 : row - 1) * cols
      const down = (row === rows - 1 ? 0 : row + 1) * cols
      for (let c = 0; c < cols; c++) {
        const mean = (scratch[up + c] + scratch[o + c] + scratch[down + c]) / 3
        trail[o + c] = (trail[o + c] + (mean - trail[o + c]) * SPREAD) * DECAY
      }
    }
  }

  return {
    warm: 90,
    frame() {
      step()
    },
    draw(ctx) {
      const px = field.pixels
      for (let i = 0; i < size; i++) {
        const v = trail[i]
        px[i] = lut[((v / (v + 1.25)) * 235) | 0]
      }
      blit(field, ctx, width, height, true)
    },
    // The pointer leaves food: a patch of strong trail that agents converge on.
    poke(px, py) {
      const cx = ((px / width) * cols) | 0
      const cy = ((py / height) * rows) | 0
      for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
          if (dx * dx + dy * dy > 16) continue
          const c = (cx + dx + cols) % cols
          const r = (cy + dy + rows) % rows
          trail[r * cols + c] += 1.2
        }
      }
    },
  }
}
