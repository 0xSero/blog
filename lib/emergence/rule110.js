import { blend, css, gridFor, makeField, pack } from './field'

// Rule 110, a one-dimensional cellular automaton. Each cell looks at itself and
// its two neighbours and takes its next value from an eight-entry table. Time runs
// down the screen. Matthew Cook proved in 2004 that this rule can compute anything.

const RULE = 110

export default function rule110({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 4 : 5, 90000)
  const field = makeField(cols, rows)
  const on = pack(blend(colors.bg, colors.ink, 0.3))
  const fresh = pack(blend(colors.bg, colors.accent, 0.85))
  const off = pack(colors.bg)
  let row = new Uint8Array(cols)
  let next = new Uint8Array(cols)
  let clock = 0
  for (let c = 0; c < cols; c++) row[c] = Math.random() < 0.5 ? 1 : 0

  // The picture scrolls up one row at a time; the newest generation is the bottom row.
  const px = field.pixels
  const advance = () => {
    px.copyWithin(0, cols)
    const base = (rows - 1) * cols
    for (let c = 0; c < cols; c++) {
      const l = row[c === 0 ? cols - 1 : c - 1]
      const r = row[c === cols - 1 ? 0 : c + 1]
      const v = (RULE >> ((l << 2) | (row[c] << 1) | r)) & 1
      next[c] = v
      px[base + c] = v ? fresh : off
    }
    // The previous newest row cools to grey.
    const prev = base - cols
    if (prev >= 0) for (let c = 0; c < cols; c++) if (px[prev + c] === fresh) px[prev + c] = on
    const swap = row
    row = next
    next = swap
  }
  px.fill(off)
  for (let i = 0; i < rows; i++) advance()

  return {
    warm: 0,
    frame(dt) {
      clock += dt
      while (clock >= 42) {
        clock -= 42
        advance()
      }
    },
    draw(ctx) {
      field.ctx.putImageData(field.image, 0, 0)
      ctx.imageSmoothingEnabled = false
      ctx.drawImage(field.canvas, 0, 0, cols, rows, 0, 0, width, height)
      // Older generations fade toward the top of the screen.
      const fade = ctx.createLinearGradient(0, 0, 0, height)
      fade.addColorStop(0, css(colors.bg, 0.97))
      fade.addColorStop(0.45, css(colors.bg, 0.75))
      fade.addColorStop(1, css(colors.bg, 0.1))
      ctx.fillStyle = fade
      ctx.fillRect(0, 0, width, height)
    },
    // Touching the screen flips a few cells in the newest generation.
    poke(pxl) {
      const c = ((pxl / width) * cols) | 0
      for (let d = -2; d <= 2; d++) {
        const i = (c + d + cols) % cols
        row[i] = Math.random() < 0.5 ? 1 : 0
      }
    },
  }
}
