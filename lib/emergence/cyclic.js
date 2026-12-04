import { blend, blit, gridFor, makeField, pack } from './field'

// A cyclic cellular automaton (David Griffeath, 1988). Every cell holds one of a
// ring of states and is taken over by any neighbour holding the next state in the
// ring. From pure noise the grid settles into rotating spirals that never stop.
// (States count down here, so a freshly taken cell is the brightest.)

const STATES = 14

export default function cyclic({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 4 : 4, lowPower ? 60000 : 130000)
  const field = makeField(cols, rows)
  // Only the front of each wave is drawn: a red edge and a short grey tail behind it.
  // Everything else is background, so the spirals read as lines, not a filled screen.
  const shade = new Uint32Array(STATES).fill(pack(colors.bg))
  shade[STATES - 1] = pack(blend(colors.bg, colors.accent, 0.55))
  shade[STATES - 2] = pack(blend(colors.bg, colors.ink, 0.13))
  const size = cols * rows
  let cur = new Uint8Array(size)
  let next = new Uint8Array(size)
  // The waves run in a few round pools around the edge of the screen; the rest is
  // still, so the spirals sit in the frame instead of covering it.
  const WALL = 255
  const pools = lowPower ? 3 : 4
  const centres = []
  for (let k = 0; k < pools; k++) {
    const angle = (k / pools) * Math.PI * 2 + Math.random() * 0.9
    centres.push([
      cols / 2 + Math.cos(angle) * cols * 0.36,
      rows / 2 + Math.sin(angle) * rows * 0.34,
      Math.min(cols, rows) * (0.2 + Math.random() * 0.08),
    ])
  }
  const inPool = (c, r) =>
    centres.some(([x, y, radius]) => (c - x) ** 2 + (r - y) ** 2 < radius ** 2)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      cur[r * cols + c] = inPool(c, r) ? (Math.random() * STATES) | 0 : WALL
    }
  }
  next.set(cur)
  let clock = 0

  const step = () => {
    for (let r = 0; r < rows; r++) {
      const up = (r === 0 ? rows - 1 : r - 1) * cols
      const mid = r * cols
      const down = (r === rows - 1 ? 0 : r + 1) * cols
      for (let c = 0; c < cols; c++) {
        const s = cur[mid + c]
        if (s === WALL) continue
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
    // Long enough for the noise to settle past its maze stage into spirals.
    warm: 700,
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
      for (let i = 0; i < size; i++) px[i] = cur[i] === WALL ? shade[0] : shade[cur[i]]
      blit(field, ctx, width, height, true)
    },
    // The pointer scrambles a small patch of a pool back into noise.
    poke(px, py) {
      const cx = ((px / width) * cols) | 0
      const cy = ((py / height) * rows) | 0
      for (let dy = -5; dy <= 5; dy++) {
        for (let dx = -5; dx <= 5; dx++) {
          if (dx * dx + dy * dy > 25) continue
          const c = (cx + dx + cols) % cols
          const r = (cy + dy + rows) % rows
          if (cur[r * cols + c] !== WALL) cur[r * cols + c] = (Math.random() * STATES) | 0
        }
      }
    },
  }
}
