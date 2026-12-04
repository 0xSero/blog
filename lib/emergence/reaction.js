import { blit, gridFor, makeField, ramp } from './field'

// Reaction-diffusion (the Gray-Scott model). Two chemicals spread at different
// speeds; one is fed in steadily, and the other consumes it to make more of itself.
// Turing proposed this mechanism in 1952 to explain spots and stripes on animals.

export default function reaction({ width, height, colors, lowPower }) {
  const { cols, rows } = gridFor(width, height, lowPower ? 4 : 3, lowPower ? 40000 : 150000)
  const field = makeField(cols, rows)
  // A steep curve between two concentrations gives the growth a firm edge.
  const base = ramp(colors)
  const lut = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    const t = Math.min(1, Math.max(0, (i / 255 - 0.3) / 0.4))
    lut[i] = base[Math.round(t * t * (3 - 2 * t) * 150)]
  }
  const size = cols * rows
  let a = new Float32Array(size).fill(1)
  let b = new Float32Array(size)
  let a2 = new Float32Array(size).fill(1)
  let b2 = new Float32Array(size)

  // This feed and kill rate grows coral: branches that fork and fill the plane.
  const FEED = 0.0545
  const KILL = 0.062
  // Slower spreading than the textbook values draws finer branches.
  const DA = 0.72
  const DB = 0.36

  const seed = (cx, cy, radius) => {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy > radius * radius) continue
        const c = cx + dx
        const r = cy + dy
        const i = ((r + rows) % rows) * cols + ((c + cols) % cols)
        b[i] = 1
        a[i] = 0
      }
    }
  }
  const seeds = lowPower ? 14 : 44
  for (let i = 0; i < seeds; i++) seed((Math.random() * cols) | 0, (Math.random() * rows) | 0, 3)

  const step = () => {
    for (let r = 0; r < rows; r++) {
      const up = (r === 0 ? rows - 1 : r - 1) * cols
      const mid = r * cols
      const down = (r === rows - 1 ? 0 : r + 1) * cols
      for (let c = 0; c < cols; c++) {
        const l = c === 0 ? cols - 1 : c - 1
        const rt = c === cols - 1 ? 0 : c + 1
        const i = mid + c
        const av = a[i]
        const bv = b[i]
        const lapA =
          (a[mid + l] + a[mid + rt] + a[up + c] + a[down + c]) * 0.2 +
          (a[up + l] + a[up + rt] + a[down + l] + a[down + rt]) * 0.05 -
          av
        const lapB =
          (b[mid + l] + b[mid + rt] + b[up + c] + b[down + c]) * 0.2 +
          (b[up + l] + b[up + rt] + b[down + l] + b[down + rt]) * 0.05 -
          bv
        const abb = av * bv * bv
        a2[i] = av + DA * lapA - abb + FEED * (1 - av)
        b2[i] = bv + DB * lapB + abb - (KILL + FEED) * bv
      }
    }
    let t = a
    a = a2
    a2 = t
    t = b
    b = b2
    b2 = t
  }

  const maxSteps = lowPower ? 8 : 12

  return {
    warm: lowPower ? 220 : 140,
    frame() {
      // Run as many steps as fit in a few milliseconds, so slow devices stay smooth.
      const begin = performance.now()
      for (let n = 0; n < maxSteps; n++) {
        step()
        if (performance.now() - begin > 7) break
      }
    },
    step,
    draw(ctx) {
      const px = field.pixels
      for (let i = 0; i < size; i++) {
        const v = b[i] * 640
        px[i] = lut[v > 255 ? 255 : v | 0]
      }
      blit(field, ctx, width, height, true)
    },
    poke(px, py) {
      seed(((px / width) * cols) | 0, ((py / height) * rows) | 0, 2)
    },
  }
}
