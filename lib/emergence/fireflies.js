import { css } from './field'

// Fireflies (pulse-coupled oscillators, after Mirollo and Strogatz, 1990). Each one
// has its own clock and flashes when it runs out. A flash pushes the clocks of the
// fireflies nearby a little forward. Nobody keeps time for the swarm, yet neighbours
// fall into step and waves of light roll across it, as they do in Southeast Asian
// mangroves.

const PERIOD = 2400 // ms between a firefly's own flashes
const REACH = 70 // how far a flash is seen, in CSS pixels
const NUDGE = 0.085 // how far a seen flash advances a clock, as a share of the period

export default function fireflies({ width, height, colors, lowPower }) {
  const count = Math.round(
    Math.min(lowPower ? 260 : 700, Math.max(140, (width * height) / (lowPower ? 4200 : 2200)))
  )
  const x = new Float32Array(count)
  const y = new Float32Array(count)
  const vx = new Float32Array(count)
  const vy = new Float32Array(count)
  const phase = new Float32Array(count)
  const light = new Float32Array(count) // 1 at a flash, fading
  for (let i = 0; i < count; i++) {
    x[i] = Math.random() * width
    y[i] = Math.random() * height
    const a = Math.random() * Math.PI * 2
    vx[i] = Math.cos(a) * 0.12
    vy[i] = Math.sin(a) * 0.12
    phase[i] = Math.random()
  }

  // Fireflies are sorted into a coarse grid so a flash only reaches nearby cells.
  const gc = Math.max(1, Math.ceil(width / REACH))
  const gr = Math.max(1, Math.ceil(height / REACH))
  const start = new Int32Array(gc * gr + 1)
  const order = new Int32Array(count)
  const cellOf = new Int32Array(count)
  const flashed = []

  const index = () => {
    start.fill(0)
    for (let i = 0; i < count; i++) {
      const c = Math.min(gc - 1, (x[i] / REACH) | 0) + Math.min(gr - 1, (y[i] / REACH) | 0) * gc
      cellOf[i] = c
      start[c + 1]++
    }
    for (let c = 0; c < gc * gr; c++) start[c + 1] += start[c]
    const fill = start.slice(0, gc * gr)
    for (let i = 0; i < count; i++) order[fill[cellOf[i]]++] = i
  }

  const flash = (i) => {
    phase[i] = 0
    light[i] = 1
    flashed.push(i)
  }

  const step = (dt) => {
    const k = dt / 16.7
    for (let i = 0; i < count; i++) {
      // A slow, wandering drift.
      vx[i] += (Math.random() - 0.5) * 0.02 * k
      vy[i] += (Math.random() - 0.5) * 0.02 * k
      const s = Math.hypot(vx[i], vy[i])
      if (s > 0.25) {
        vx[i] *= 0.25 / s
        vy[i] *= 0.25 / s
      }
      x[i] = (x[i] + vx[i] * k + width) % width
      y[i] = (y[i] + vy[i] * k + height) % height
      light[i] *= Math.pow(0.9, k)
      phase[i] += dt / PERIOD
      if (phase[i] >= 1) flash(i)
    }
    index()
    // Each flash nudges the clocks around it, which can set off more flashes in turn.
    while (flashed.length) {
      const i = flashed.pop()
      const cx = cellOf[i] % gc
      const cy = (cellOf[i] / gc) | 0
      for (let oy = -1; oy <= 1; oy++) {
        const ry = cy + oy
        if (ry < 0 || ry >= gr) continue
        for (let ox = -1; ox <= 1; ox++) {
          const rx = cx + ox
          if (rx < 0 || rx >= gc) continue
          const cell = rx + ry * gc
          for (let p = start[cell]; p < start[cell + 1]; p++) {
            const j = order[p]
            if (j === i || light[j] > 0.5) continue
            const dx = x[j] - x[i]
            const dy = y[j] - y[i]
            if (dx * dx + dy * dy > REACH * REACH) continue
            phase[j] += NUDGE
            if (phase[j] >= 1) flash(j)
          }
        }
      }
    }
  }

  const dim = css(colors.accent, 0.4)
  return {
    warm: 600,
    frame(dt) {
      step(Math.min(dt, 50))
    },
    step: () => step(33),
    draw(ctx) {
      ctx.fillStyle = css(colors.bg)
      ctx.fillRect(0, 0, width, height)
      ctx.fillStyle = dim
      ctx.beginPath()
      for (let i = 0; i < count; i++) {
        if (light[i] > 0.08) continue
        ctx.moveTo(x[i] + 1.5, y[i])
        ctx.arc(x[i], y[i], 1.5, 0, Math.PI * 2)
      }
      ctx.fill()
      for (let i = 0; i < count; i++) {
        const l = light[i]
        if (l <= 0.08) continue
        ctx.fillStyle = css(colors.accent, 0.12 * l)
        ctx.beginPath()
        ctx.arc(x[i], y[i], 4 + 10 * l, 0, Math.PI * 2)
        ctx.fill()
        ctx.fillStyle = css(colors.accent, 0.35 + 0.6 * l)
        ctx.beginPath()
        ctx.arc(x[i], y[i], 1.6 + 0.8 * l, 0, Math.PI * 2)
        ctx.fill()
      }
    },
    // The pointer flashes: the fireflies around it light up together.
    poke(px, py) {
      for (let i = 0; i < count; i++) {
        const dx = x[i] - px
        const dy = y[i] - py
        if (dx * dx + dy * dy < 60 * 60) flash(i)
      }
    },
  }
}
