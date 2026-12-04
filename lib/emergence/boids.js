import { css } from './field'

// Flocking, after Craig Reynolds's 1986 "boids". Each bird sees only its near
// neighbours and does three things: keeps its distance, matches their heading,
// and drifts toward their centre. No bird leads.

export default function boids({ width, height, colors, lowPower }) {
  const count = Math.round(
    Math.min(lowPower ? 340 : 1100, Math.max(160, (width * height) / (lowPower ? 2400 : 1250)))
  )
  const SIGHT = 62
  const NEAR = 24
  const MAX = 3.1
  const MIN = 2.1

  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const vx = new Float32Array(count)
  const vy = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    x[i] = Math.random() * width
    y[i] = Math.random() * height
    const a = Math.random() * Math.PI * 2
    vx[i] = Math.cos(a) * 2.4
    vy[i] = Math.sin(a) * 2.4
  }

  // Birds are sorted into a coarse grid so each one only checks nearby cells.
  const gc = Math.max(1, Math.ceil(width / SIGHT))
  const gr = Math.max(1, Math.ceil(height / SIGHT))
  const start = new Int32Array(gc * gr + 1)
  const order = new Int32Array(count)
  const cellOf = new Int32Array(count)

  let pointer = null
  let first = true

  const step = (dt) => {
    const k = Math.min(2, dt / 16.7)
    start.fill(0)
    for (let i = 0; i < count; i++) {
      const c = Math.min(gc - 1, (x[i] / SIGHT) | 0) + Math.min(gr - 1, (y[i] / SIGHT) | 0) * gc
      cellOf[i] = c
      start[c + 1]++
    }
    for (let c = 0; c < gc * gr; c++) start[c + 1] += start[c]
    const fill = start.slice(0, gc * gr)
    for (let i = 0; i < count; i++) order[fill[cellOf[i]]++] = i

    for (let i = 0; i < count; i++) {
      const cx = cellOf[i] % gc
      const cy = (cellOf[i] / gc) | 0
      let n = 0
      let mx = 0
      let my = 0
      let ax = 0
      let ay = 0
      let sx = 0
      let sy = 0
      for (let oy = -1; oy <= 1; oy++) {
        const ry = cy + oy
        if (ry < 0 || ry >= gr) continue
        for (let ox = -1; ox <= 1; ox++) {
          const rx = cx + ox
          if (rx < 0 || rx >= gc) continue
          const cell = rx + ry * gc
          for (let p = start[cell]; p < start[cell + 1]; p++) {
            const j = order[p]
            if (j === i) continue
            const dx = x[j] - x[i]
            const dy = y[j] - y[i]
            const d2 = dx * dx + dy * dy
            if (d2 > SIGHT * SIGHT || d2 === 0) continue
            n++
            mx += dx
            my += dy
            ax += vx[j]
            ay += vy[j]
            if (d2 < NEAR * NEAR) {
              const d = Math.sqrt(d2)
              const push = (NEAR - d) / NEAR / d
              sx -= dx * push
              sy -= dy * push
            }
          }
        }
      }
      if (n) {
        vx[i] += ((mx / n) * 0.0011 + (ax / n - vx[i]) * 0.06 + sx * 0.26) * k
        vy[i] += ((my / n) * 0.0011 + (ay / n - vy[i]) * 0.06 + sy * 0.26) * k
      }
      // The pointer is a hawk: birds within reach scatter from it.
      if (pointer) {
        const dx = x[i] - pointer.x
        const dy = y[i] - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 150 * 150 && d2 > 1) {
          const d = Math.sqrt(d2)
          const f = ((150 - d) / 150) * 0.55 * k
          vx[i] += (dx / d) * f
          vy[i] += (dy / d) * f
        }
      }
      // A little restlessness keeps flocks from settling into a fixed shape.
      vx[i] += (Math.random() - 0.5) * 0.09 * k
      vy[i] += (Math.random() - 0.5) * 0.09 * k
      const speed = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]) || 1
      if (speed > MAX) {
        vx[i] = (vx[i] / speed) * MAX
        vy[i] = (vy[i] / speed) * MAX
      } else if (speed < MIN) {
        vx[i] = (vx[i] / speed) * MIN
        vy[i] = (vy[i] / speed) * MIN
      }
    }
    for (let i = 0; i < count; i++) {
      x[i] += vx[i] * k
      y[i] += vy[i] * k
      if (x[i] < 0) x[i] += width
      else if (x[i] >= width) x[i] -= width
      if (y[i] < 0) y[i] += height
      else if (y[i] >= height) y[i] -= height
    }
    if (pointer && performance.now() - pointer.at > 1200) pointer = null
  }

  return {
    warm: 90,
    frame(dt) {
      step(dt)
    },
    draw(ctx) {
      // Fading rather than clearing leaves a short wake behind each bird.
      ctx.fillStyle = css(colors.bg, first ? 1 : 0.16)
      ctx.fillRect(0, 0, width, height)
      first = false
      ctx.lineCap = 'round'
      for (let pass = 0; pass < 2; pass++) {
        ctx.beginPath()
        for (let i = pass; i < count; i += 2) {
          ctx.moveTo(x[i] - vx[i] * 2.6, y[i] - vy[i] * 2.6)
          ctx.lineTo(x[i], y[i])
        }
        ctx.strokeStyle = pass ? css(colors.accent, 0.9) : css(colors.accent, 0.45)
        ctx.lineWidth = pass ? 1.6 : 1.2
        ctx.stroke()
      }
    },
    poke(px, py) {
      pointer = { x: px, y: py, at: performance.now() }
    },
  }
}
