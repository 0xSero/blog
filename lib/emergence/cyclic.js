import { blit, gridFor, makeField, ramp } from './field'

// A cyclic cellular automaton (David Griffeath, 1988). Every cell holds one of a
// ring of states and is taken over by any neighbour holding the next state in the
// ring. From pure noise the grid settles into rotating spirals that never stop.
// (States count down here, so a freshly taken cell is the brightest.)

const STATES = 12

export default function cyclic({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 4 : 4, lowPower ? 60000 : 130000)
  const field = makeField(cols, rows)
  const base = ramp(colors, { gamma: 1 })
  // Each wave has a bright leading edge that fades behind it.
  const shade = new Uint32Array(STATES)
  for (let s = 0; s < STATES; s++) {
    shade[s] = base[Math.round(Math.pow(s / (STATES - 1), 2.6) * 165)]
  }
  const size = cols * rows
  let cur = new Uint8Array(size)
  let next = new Uint8Array(size)
  for (let i = 0; i < size; i++) cur[i] = (Math.random() * STATES) | 0
  let clock = 0

  const step = () => {
    for (let r = 0; r < rows; r++) {
      const up = (r === 0 ? rows - 1 : r - 1) * cols
      const mid = r * cols
      const down = (r === rows - 1 ? 0 : r + 1) * cols
      for (let c = 0; c < cols; c++) {
        const s = cur[mid + c]
        const want = s === 0 ? STATES - 1 : s - 1
        const l = c === 0 ? cols - 1 : c - 1
        const rt = c === cols - 1 ? 0 : c + 1
        next[mid + c] =
          cur[up + c] === want ||
          cur[down + c] === want ||
          cur[mid + l] === want ||
          cur[mid + rt] === want
            ? want
            : s
      }
    }
    const swap = cur
    cur = next
    next = swap
  }

  return {
    warm: 260,
    frame(dt) {
      clock += dt
      let n = 0
      while (clock >= 34 && n < 3) {
        clock -= 34
        step()
        n++
      }
      if (clock > 200) clock = 0
    },
    step,
    draw(ctx) {
      const px = field.pixels
      for (let i = 0; i < size; i++) px[i] = shade[cur[i]]
      blit(field, ctx, width, height, true)
    },
    // The pointer scrambles a small patch back into noise.
    poke(px, py) {
      const cx = ((px / width) * cols) | 0
      const cy = ((py / height) * rows) | 0
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy > 25) continue
          const c = (cx + dx + cols) % cols
          const r = (cy + dy + rows) % rows
          cur[r * cols + c] = (Math.random() * STATES) | 0
        }
      }
    },
  }
}
