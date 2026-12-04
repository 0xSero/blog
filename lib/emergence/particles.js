import { blend, css } from './field'

// Particle life. Particles come in four kinds, and each kind is drawn to or pushed
// from each other kind by a fixed amount, picked at random for every visit. Out of a
// sixteen-number table come cells, membranes, chasers and worms that hold together.

const KINDS = 4
const REACH = 64 // how far a particle feels others, in CSS pixels
const CORE = 0.3 // inside this share of the reach, every pair pushes apart
const FRICTION = 0.86

export default function particles({ width, height, colors, lowPower }) {
  const count = Math.round(
    Math.min(lowPower ? 500 : 1300, Math.max(260, (width * height) / (lowPower ? 2800 : 1300)))
  )
  // Who is drawn to whom: positive pulls, negative pushes.
  const rule = new Float32Array(KINDS * KINDS)
  for (let i = 0; i < rule.length; i++) rule[i] = Math.random() * 2 - 1
  // Like kinds hold together, so there are always some cells to see.
  for (let k = 0; k < KINDS; k++) rule[k * KINDS + k] = 0.4 + Math.random() * 0.6

  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const vx = new Float32Array(count)
  const vy = new Float32Array(count)
  const kind = new Uint8Array(count)
  for (let i = 0; i < count; i++) {
    x[i] = Math.random() * width
    y[i] = Math.random() * height
    kind[i] = i % KINDS
  }

  const gc = Math.max(1, Math.floor(width / REACH))
  const gr = Math.max(1, Math.floor(height / REACH))
  const cw = width / gc
  const ch = height / gr
  const start = new Int32Array(gc * gr + 1)
  const order = new Int32Array(count)
  const cellOf = new Int32Array(count)

  const force = (r, a) => {
    if (r < CORE) return r / CORE - 1
    if (r < 1) return a * (1 - Math.abs(2 * r - 1 - CORE) / (1 - CORE))
    return 0
  }

  let pointer = null

  const step = (dt) => {
    const k = Math.min(2, dt / 16.7)
    start.fill(0)
    for (let i = 0; i < count; i++) {
      const c = Math.min(gc - 1, (x[i] / cw) | 0) + Math.min(gr - 1, (y[i] / ch) | 0) * gc
      cellOf[i] = c
      start[c + 1]++
    }
    for (let c = 0; c < gc * gr; c++) start[c + 1] += start[c]
    const fill = start.slice(0, gc * gr)
    for (let i = 0; i < count; i++) order[fill[cellOf[i]]++] = i

    for (let i = 0; i < count; i++) {
      const cx = cellOf[i] % gc
      const cy = (cellOf[i] / gc) | 0
      let fx = 0
      let fy = 0
      for (let oy = -1; oy <= 1; oy++) {
        const ry = (cy + oy + gr) % gr
        for (let ox = -1; ox <= 1; ox++) {
          const rx = (cx + ox + gc) % gc
          const cell = rx + ry * gc
          for (let p = start[cell]; p < start[cell + 1]; p++) {
            const j = order[p]
            if (j === i) continue
            let dx = x[j] - x[i]
            let dy = y[j] - y[i]
            // The plane wraps around at the edges.
            if (dx > width / 2) dx -= width
            else if (dx < -width / 2) dx += width
            if (dy > height / 2) dy -= height
            else if (dy < -height / 2) dy += height
            const d = Math.sqrt(dx * dx + dy * dy)
            if (d === 0 || d >= REACH) continue
            const f = force(d / REACH, rule[kind[i] * KINDS + kind[j]])
            fx += (dx / d) * f
            fy += (dy / d) * f
          }
        }
      }
      if (pointer) {
        const dx = x[i] - pointer.x
        const dy = y[i] - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 120 * 120 && d2 > 1) {
          const d = Math.sqrt(d2)
          fx += (dx / d) * 3 * (1 - d / 120)
          fy += (dy / d) * 3 * (1 - d / 120)
        }
      }
      vx[i] = vx[i] * Math.pow(FRICTION, k) + fx * 0.18 * k
      vy[i] = vy[i] * Math.pow(FRICTION, k) + fy * 0.18 * k
    }
    for (let i = 0; i < count; i++) {
      x[i] = (x[i] + vx[i] * k + width) % width
      y[i] = (y[i] + vy[i] * k + height) % height
    }
    if (pointer && performance.now() - pointer.at > 1000) pointer = null
  }

  // One kind in the accent, the others in shades of the text color.
  const paint = [
    css(colors.accent, 0.9),
    css(blend(colors.bg, colors.ink, 0.55)),
    css(blend(colors.bg, colors.ink, 0.32)),
    css(blend(colors.bg, colors.accent, 0.4)),
  ]
  let first = true

  return {
    warm: 220,
    frame(dt) {
      step(dt)
    },
    step: () => step(16.7),
    draw(ctx) {
      // Fading instead of clearing leaves short trails.
      ctx.fillStyle = css(colors.bg, first ? 1 : 0.35)
      ctx.fillRect(0, 0, width, height)
      first = false
      for (let t = 0; t < KINDS; t++) {
        ctx.fillStyle = paint[t]
        ctx.beginPath()
        for (let i = t; i < count; i += KINDS) {
          ctx.moveTo(x[i] + 1.5, y[i])
          ctx.arc(x[i], y[i], 1.5, 0, Math.PI * 2)
        }
        ctx.fill()
      }
    },
    // The pointer pushes particles away.
    poke(px, py) {
      pointer = { x: px, y: py, at: performance.now() }
    },
  }
}
