import { blend, blit, gridFor, makeField, pack } from './field'

// Langton's ant (Chris Langton, 1986). An ant on a grid turns right on a white cell
// and left on a black one, flips the cell and steps forward. For about ten thousand
// steps it makes a mess; then, every time, it starts building a straight "highway"
// and marches off along it. Nobody has proved why.

const DIRS = [
  [0, -1],
  [1, 0],
  [0, 1],
  [-1, 0],
]

export default function ants({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 4 : 3, lowPower ? 40000 : 120000)
  const field = makeField(cols, rows)
  const size = cols * rows
  const grid = new Uint8Array(size)
  const heat = new Float32Array(size) // 1 when a cell flips, fading
  const bg = pack(colors.bg)
  const set = pack(blend(colors.bg, colors.accent, 0.35))
  const hot = new Uint32Array(32)
  for (let i = 0; i < 32; i++) {
    hot[i] = pack(blend(blend(colors.bg, colors.accent, 0.35), colors.ink, (i / 31) * 0.5))
  }

  const ax = []
  const ay = []
  const ad = []
  const launch = (cx, cy) => {
    ax.push(cx)
    ay.push(cy)
    ad.push((Math.random() * 4) | 0)
  }
  // A few ants, set down away from the middle of the screen where the words are.
  const count = lowPower ? 2 : 3
  for (let k = 0; k < count; k++) {
    const angle = (k / count) * Math.PI * 2 + Math.random()
    launch(
      Math.round(cols / 2 + Math.cos(angle) * cols * 0.32),
      Math.round(rows / 2 + Math.sin(angle) * rows * 0.32)
    )
  }

  const step = () => {
    for (let k = 0; k < ax.length; k++) {
      const i = ay[k] * cols + ax[k]
      ad[k] = (ad[k] + (grid[i] ? 3 : 1)) % 4
      grid[i] ^= 1
      heat[i] = 1
      ax[k] = (ax[k] + DIRS[ad[k]][0] + cols) % cols
      ay[k] = (ay[k] + DIRS[ad[k]][1] + rows) % rows
    }
  }

  return {
    warm: 2500,
    step,
    frame(dt) {
      const steps = Math.round((lowPower ? 40 : 70) * Math.min(2, dt / 16.7))
      for (let n = 0; n < steps; n++) step()
      const fade = Math.pow(0.86, dt / 16.7)
      for (let i = 0; i < size; i++) if (heat[i] > 0.01) heat[i] *= fade
    },
    draw(ctx) {
      const px = field.pixels
      for (let i = 0; i < size; i++) {
        const h = heat[i]
        px[i] = h > 0.03 ? hot[(h * 31) | 0] : grid[i] ? set : bg
      }
      blit(field, ctx, width, height, false)
    },
    // The pointer sets down another ant.
    poke(x, y) {
      if (ax.length >= 24) return
      launch(
        Math.max(0, Math.min(cols - 1, ((x / width) * cols) | 0)),
        Math.max(0, Math.min(rows - 1, ((y / height) * rows) | 0))
      )
    },
  }
}
