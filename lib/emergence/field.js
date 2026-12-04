// Shared helpers for the simulations on the entry screen.
//
// Grid simulations paint into a small offscreen canvas, one pixel per cell, and
// that canvas is stretched over the screen. It keeps the per-frame work tiny.

const mix = (a, b, t) => a + (b - a) * t

/**
 * A 256-step color ramp from the page background, through the accent color, to the text color.
 * Returned as packed pixels ready to write into an ImageData buffer.
 */
export function ramp({ bg, accent, ink }, { gamma = 1, peak = 0.45 } = {}) {
  const lut = new Uint32Array(256)
  for (let i = 0; i < 256; i++) {
    const t = Math.pow(i / 255, gamma)
    const g = Math.min(1, t * 1.15)
    // The last stretch of the ramp warms toward the text color for highlights.
    const h = Math.max(0, (t - 0.72) / 0.28) * peak
    const r = mix(mix(bg[0], accent[0], g), ink[0], h)
    const gr = mix(mix(bg[1], accent[1], g), ink[1], h)
    const b = mix(mix(bg[2], accent[2], g), ink[2], h)
    lut[i] = (255 << 24) | (Math.round(b) << 16) | (Math.round(gr) << 8) | Math.round(r)
  }
  return lut
}

/**
 * A quieter ramp for patterns that fill the screen: background, through a faint
 * shade of the text color, and only the top `red` share of the range turns accent.
 * `reach` is how far toward the text color the grey part goes (0 to 1).
 */
export function quietRamp({ bg, accent, ink }, { reach = 0.22, red = 0.22, glow = 0.85 } = {}) {
  const lut = new Uint32Array(256)
  const grey = [0, 1, 2].map((k) => mix(bg[k], ink[k], reach))
  const hot = [0, 1, 2].map((k) => mix(bg[k], accent[k], glow))
  for (let i = 0; i < 256; i++) {
    const t = i / 255
    const c = [0, 1, 2].map((k) =>
      t < 1 - red ? mix(bg[k], grey[k], t / (1 - red)) : mix(grey[k], hot[k], (t - (1 - red)) / red)
    )
    lut[i] = (255 << 24) | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])
  }
  return lut
}

/** Pack an [r, g, b] color as one ImageData pixel. */
export const pack = ([r, g, b]) =>
  ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0

/** A color part of the way from one [r, g, b] to another. */
export const blend = (a, b, t) => [0, 1, 2].map((k) => mix(a[k], b[k], t))

/** An offscreen canvas with direct access to its pixels. */
export function makeField(cols, rows) {
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const ctx = canvas.getContext('2d')
  const image = ctx.createImageData(cols, rows)
  const pixels = new Uint32Array(image.data.buffer)
  return { canvas, ctx, image, pixels, cols, rows }
}

/** Stretch a field over the visible canvas. */
export function blit(field, ctx, width, height, smooth) {
  field.ctx.putImageData(field.image, 0, 0)
  ctx.imageSmoothingEnabled = smooth
  if (smooth) ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(field.canvas, 0, 0, field.cols, field.rows, 0, 0, width, height)
}

/** Pick a cell size so the grid never exceeds `maxCells`. */
export function gridFor(width, height, cell, maxCells) {
  let size = cell
  while (Math.ceil(width / size) * Math.ceil(height / size) > maxCells) size += 1
  return { size, cols: Math.ceil(width / size), rows: Math.ceil(height / size) }
}

export const css = ([r, g, b], a = 1) => `rgba(${r},${g},${b},${a})`
