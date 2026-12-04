import { blit, css, gridFor, makeField, quietRamp } from './field'

// Conway's Game of Life. A live cell with two or three live neighbours survives;
// a dead cell with exactly three comes alive. Gliders, oscillators and long-lived
// chaos all follow from that one sentence.

const R_PENTOMINO = [
  [1, 0],
  [2, 0],
  [0, 1],
  [1, 1],
  [1, 2],
]

export default function life({ width, height, colors, lowPower }) {
  const { size: cell, cols, rows } = gridFor(width, height, lowPower ? 7 : 8, 60000)
  const field = makeField(cols, rows)
  const lut = quietRamp(colors, { reach: 0.32, red: 0.2 })
  const total = cols * rows
  let cur = new Uint8Array(total)
  let next = new Uint8Array(total)
  const glow = new Float32Array(total)
  let clock = 0
  let generation = 0

  for (let i = 0; i < total; i++) cur[i] = Math.random() < 0.11 ? 1 : 0

  const stamp = (cx, cy, shape) => {
    for (const [dx, dy] of shape) {
      const c = (cx + dx + cols) % cols
      const r = (cy + dy + rows) % rows
      cur[r * cols + c] = 1
    }
  }

  const step = () => {
    let changed = 0
    for (let r = 0; r < rows; r++) {
      const up = (r === 0 ? rows - 1 : r - 1) * cols
      const mid = r * cols
      const down = (r === rows - 1 ? 0 : r + 1) * cols
      for (let c = 0; c < cols; c++) {
        const l = c === 0 ? cols - 1 : c - 1
        const rt = c === cols - 1 ? 0 : c + 1
        const n =
          cur[up + l] +
          cur[up + c] +
          cur[up + rt] +
          cur[mid + l] +
          cur[mid + rt] +
          cur[down + l] +
          cur[down + c] +
          cur[down + rt]
        const alive = cur[mid + c]
        const v = n === 3 || (alive && n === 2) ? 1 : 0
        if (v !== alive) changed++
        next[mid + c] = v
      }
    }
    const swap = cur
    cur = next
    next = swap
    generation++
    // A settled board gets a new seed so there is always something unfolding.
    if (changed < total * 0.012 || generation % 220 === 0) {
      for (let k = 0; k < 3; k++) {
        stamp((Math.random() * cols) | 0, (Math.random() * rows) | 0, R_PENTOMINO)
      }
    }
  }

  return {
    warm: 12,
    frame(dt) {
      clock += dt
      if (clock >= 95) {
        clock = 0
        step()
      }
      // Cells brighten quickly when born and leave an ember when they die.
      // A newborn cell flares red, then settles to grey while it lives; a dead one fades.
      for (let i = 0; i < total; i++) {
        if (cur[i]) glow[i] = glow[i] < 0.05 ? 1 : glow[i] + (0.62 - glow[i]) * 0.08
        else glow[i] *= 0.86
      }
    },
    draw(ctx) {
      const px = field.pixels
      for (let i = 0; i < total; i++) px[i] = lut[(glow[i] * 255) | 0]
      blit(field, ctx, width, height, false)
      // Hairlines between cells, so the grid reads as separate squares.
      ctx.fillStyle = css(colors.bg)
      const sx = width / cols
      const sy = height / rows
      for (let c = 1; c < cols; c++) ctx.fillRect(Math.round(c * sx), 0, 1, height)
      for (let r = 1; r < rows; r++) ctx.fillRect(0, Math.round(r * sy), width, 1)
    },
    poke(px, py) {
      stamp(((px / width) * cols) | 0, ((py / height) * rows) | 0, R_PENTOMINO)
    },
    cell,
  }
}
