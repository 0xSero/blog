import { blend, blit, gridFor, makeField, pack } from './field'

// Diffusion-limited aggregation (Witten and Sander, 1981). Particles wander at random
// and stick the moment they touch the crystal. Because the tips reach out furthest,
// they catch the most particles, and the crystal grows the branching shape of frost,
// lightning and mineral dendrites.
//
// The crystal is held to a share of the screen: once it is full, its oldest cells
// dissolve as new ones settle, so it keeps growing without filling everything.

const DX = [1, -1, 0, 0, 1, 1, -1, -1]
const DY = [0, 0, 1, -1, 1, -1, 1, -1]

export default function crystal({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, 3, lowPower ? 40000 : 110000)
  const field = makeField(cols, rows)
  const size = cols * rows
  const stuck = new Uint8Array(size)
  const age = new Float32Array(size) // 1 when a cell settles, easing toward 0
  const order = new Int32Array(size) // settled cells, oldest first, as a ring
  let head = 0
  let count = 0
  const limit = Math.round(size * 0.075)

  const bg = pack(colors.bg)
  const shades = new Uint32Array(64)
  for (let i = 0; i < 64; i++) {
    const t = i / 63
    // Old cells are a deep red, new ones glow bright.
    const base = blend(colors.bg, colors.accent, 0.55)
    shades[i] = pack(blend(base, blend(colors.accent, colors.ink, 0.45), t * t))
  }

  const settle = (i) => {
    if (stuck[i]) return
    if (count === limit) {
      const old = order[head]
      stuck[old] = 0
      age[old] = 0
      head = (head + 1) % size
      count--
    }
    stuck[i] = 1
    age[i] = 1
    order[(head + count) % size] = i
    count++
  }

  // Seeds: a few points in the outer part of the screen, clear of the words in the middle.
  const seed = (cx, cy) => settle(cy * cols + cx)
  const seeds = lowPower ? 3 : 5
  for (let k = 0; k < seeds; k++) {
    const angle = (k / seeds) * Math.PI * 2 + Math.random() * 0.8
    const r = 0.36 + Math.random() * 0.1
    seed(
      Math.max(1, Math.min(cols - 2, Math.round(cols / 2 + Math.cos(angle) * cols * r))),
      Math.max(1, Math.min(rows - 2, Math.round(rows / 2 + Math.sin(angle) * rows * r)))
    )
  }

  // Walkers start a short way out from a random part of the crystal and give up after
  // a while, which keeps the growth steady without changing the shape it takes.
  const walkers = lowPower ? 500 : 1200
  const LIFE = 3000
  const wx = new Int32Array(walkers)
  const wy = new Int32Array(walkers)
  const life = new Int32Array(walkers)
  const place = (k) => {
    const from = order[(head + ((Math.random() * count) | 0)) % size]
    const angle = Math.random() * Math.PI * 2
    const r = 28 + Math.random() * 30
    wx[k] = ((((from % cols) + Math.round(Math.cos(angle) * r)) % cols) + cols) % cols
    wy[k] = (((((from / cols) | 0) + Math.round(Math.sin(angle) * r)) % rows) + rows) % rows
    life[k] = LIFE
  }
  for (let k = 0; k < walkers; k++) place(k)

  const touching = (x, y) => {
    for (let d = 0; d < 8; d++) {
      const nx = x + DX[d]
      const ny = y + DY[d]
      if (nx >= 0 && ny >= 0 && nx < cols && ny < rows && stuck[ny * cols + nx]) return true
    }
    return false
  }

  const step = () => {
    for (let k = 0; k < walkers; k++) {
      const d = (Math.random() * 4) | 0
      let x = wx[k] + DX[d]
      let y = wy[k] + DY[d]
      if (x < 0) x = cols - 1
      else if (x >= cols) x = 0
      if (y < 0) y = rows - 1
      else if (y >= rows) y = 0
      wx[k] = x
      wy[k] = y
      if (!stuck[y * cols + x] && touching(x, y)) {
        settle(y * cols + x)
        place(k)
      } else if (--life[k] <= 0) place(k)
    }
  }

  return {
    warm: 400,
    step,
    frame(dt) {
      const steps = lowPower ? 6 : 12
      for (let n = 0; n < steps; n++) step()
      const fade = Math.pow(0.985, dt / 16.7)
      for (let n = 0, i = head; n < count; n++, i = (i + 1) % size) {
        const cell = order[i]
        age[cell] *= fade
      }
    },
    draw(ctx) {
      const px = field.pixels
      px.fill(bg)
      for (let n = 0, i = head; n < count; n++, i = (i + 1) % size) {
        const cell = order[i]
        px[cell] = shades[(age[cell] * 63) | 0]
      }
      blit(field, ctx, width, height, false)
    },
    // The pointer plants a new seed.
    poke(x, y) {
      const cx = Math.max(0, Math.min(cols - 1, ((x / width) * cols) | 0))
      const cy = Math.max(0, Math.min(rows - 1, ((y / height) * rows) | 0))
      seed(cx, cy)
    },
  }
}
