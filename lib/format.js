// Formatting helpers shared by pages and components.
// Dates are always rendered in UTC so the server and the browser agree.

const LONG = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
const SHORT = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }
const MONTH = { month: 'short', year: 'numeric', timeZone: 'UTC' }

const toDate = (value) => {
  if (!value) return null
  const d = value instanceof Date ? value : new Date(value)
  return Number.isNaN(d.getTime()) ? null : d
}

export function formatDate(value, style = 'long') {
  const d = toDate(value)
  if (!d) return ''
  const options = style === 'short' ? SHORT : style === 'month' ? MONTH : LONG
  return new Intl.DateTimeFormat('en-GB', options).format(d)
}

/** `2026-07-20` for the datetime attribute. */
export function isoDay(value) {
  const d = toDate(value)
  return d ? d.toISOString().slice(0, 10) : undefined
}

export function yearOf(value) {
  const d = toDate(value)
  return d ? d.getUTCFullYear() : null
}

/** 1234 -> 1.2K, 118764 -> 119K, 2500000 -> 2.5M */
export function formatCount(n) {
  if (n == null || Number.isNaN(Number(n))) return ''
  const v = Number(n)
  if (v >= 1e6) return `${(v / 1e6).toFixed(v >= 1e7 ? 0 : 1).replace(/\.0$/, '')}M`
  if (v >= 1e3) return `${(v / 1e3).toFixed(v >= 1e5 ? 0 : 1).replace(/\.0$/, '')}K`
  return String(v)
}

/** 18983 -> 18,983 */
export function formatNumber(n) {
  if (n == null) return ''
  return new Intl.NumberFormat('en-US').format(n)
}

export function formatDuration(seconds) {
  if (!seconds) return ''
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const pad = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

export function plural(n, one, many) {
  return `${n} ${n === 1 ? one : many || `${one}s`}`
}
