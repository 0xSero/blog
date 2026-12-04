// Downloads remote media once (cached on disk) and writes optimized local copies.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import sharp from 'sharp'
import { HERE, ROOT, sleep } from './lib.mjs'

const CACHE = join(HERE, '.cache')
mkdirSync(CACHE, { recursive: true })
const PUBLIC = join(ROOT, 'public')
const UA =
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

const sha = (s) => createHash('sha1').update(s).digest('hex')
export const shortHash = (s) => sha(s).slice(0, 12)

export async function download(url, { accept } = {}) {
  const file = join(CACHE, sha(url))
  if (existsSync(file)) return readFileSync(file)
  let lastErr
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': UA, ...(accept ? { accept } : {}) },
        redirect: 'follow',
        signal: AbortSignal.timeout(120000),
      })
      if (res.ok) {
        const buf = Buffer.from(await res.arrayBuffer())
        writeFileSync(file, buf)
        return buf
      }
      lastErr = new Error(`HTTP ${res.status} for ${url}`)
      if (res.status === 404 || res.status === 403 || res.status === 401) break
      if (res.status === 429) await sleep(8000)
    } catch (err) {
      lastErr = err
    }
    await sleep(700 * (attempt + 1))
  }
  throw lastErr
}

/** Best available rendition for a pbs.twimg.com image URL. */
export function bestImageUrl(url) {
  if (!url) return url
  let m = url.match(/^(https:\/\/pbs\.twimg\.com\/media\/[A-Za-z0-9_-]+)\.(jpg|jpeg|png|webp)$/)
  if (m) return `${m[1]}?format=${m[2] === 'jpeg' ? 'jpg' : m[2]}&name=large`
  m = url.match(
    /^(https:\/\/pbs\.twimg\.com\/media\/[A-Za-z0-9_-]+)\?format=([a-z]+)&name=[A-Za-z0-9]+$/
  )
  if (m) return `${m[1]}?format=${m[2]}&name=large`
  if (/pbs\.twimg\.com\/profile_images\//.test(url)) {
    return url.replace(/_(normal|bigger|mini|x96|reasonably_small)(\.[a-z]+)$/i, '_200x200$2')
  }
  if (/_video_thumb\//.test(url)) return url.replace(/([?&]name=)[a-z0-9]+/i, '$1large')
  return url
}

/**
 * Save an optimized WebP copy under /public and return { src, width, height }.
 * `rel` is the path below /public without an extension.
 */
export async function saveImage(url, rel, { maxWidth = 1600, quality = 84, square = 0 } = {}) {
  const candidates = [...new Set([bestImageUrl(url), url])]
  let buf
  let lastErr
  for (const candidate of candidates) {
    try {
      buf = await download(candidate)
      break
    } catch (err) {
      lastErr = err
    }
  }
  if (!buf) throw lastErr
  const out = join(PUBLIC, `${rel}.webp`)
  mkdirSync(dirname(out), { recursive: true })
  let img = sharp(buf, { animated: false }).rotate()
  if (square) img = img.resize(square, square, { fit: 'cover' })
  else img = img.resize({ width: maxWidth, withoutEnlargement: true })
  const info = await img.webp({ quality, effort: 5 }).toFile(out)
  return { src: `/${rel}.webp`, width: info.width, height: info.height }
}

/** JPEG rendition for social cards (some scrapers still reject WebP). */
export async function saveJpeg(url, rel, { width = 1200, height = 630 } = {}) {
  const buf = await download(bestImageUrl(url)).catch(() => download(url))
  const out = join(PUBLIC, `${rel}.jpg`)
  mkdirSync(dirname(out), { recursive: true })
  await sharp(buf)
    .rotate()
    .resize(width, height, { fit: 'cover', position: 'attention' })
    .jpeg({ quality: 84, mozjpeg: true })
    .toFile(out)
  return `/${rel}.jpg`
}

/**
 * Save the best MP4 rendition that stays under `maxBytes` (estimated from bitrate and
 * duration). Returns null when even the smallest rendition is too large to self-host.
 */
export async function saveVideo(
  variants,
  rel,
  { durationMs = 0, maxBytes = 12 * 1024 * 1024 } = {}
) {
  const mp4s = (variants || [])
    .map((v) => ({ url: v.url || v.src, type: v.content_type || v.type, bitrate: v.bitrate || 0 }))
    .filter((v) => v.type === 'video/mp4' && v.url)
    .map((v) => {
      const m = v.url.match(/\/(\d+)x(\d+)\//)
      const estimate = durationMs && v.bitrate ? (v.bitrate / 8) * (durationMs / 1000) : 0
      return { ...v, width: m ? Number(m[1]) : 0, height: m ? Number(m[2]) : 0, estimate }
    })
    .sort((a, b) => b.width * b.height - a.width * a.height || b.bitrate - a.bitrate)
  if (!mp4s.length) return null
  const pick = mp4s.find((v) => v.width <= 1280 && v.height <= 1280 && v.estimate <= maxBytes)
  if (!pick) return null
  const buf = await download(pick.url)
  if (buf.length > maxBytes * 1.5) return null
  const out = join(PUBLIC, `${rel}.mp4`)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, buf)
  return { src: `/${rel}.mp4`, width: pick.width, height: pick.height, bytes: buf.length }
}

export async function fetchText(url) {
  const buf = await download(url, { accept: 'text/html,application/xhtml+xml,*/*;q=0.8' })
  return buf.toString('utf8')
}

export async function fetchJson(url) {
  const buf = await download(url, { accept: 'application/json' })
  return JSON.parse(buf.toString('utf8'))
}

/** Follow a short link (t.co) to where it points. Cached; returns the input on failure. */
export async function resolveShortUrl(url) {
  if (!/^https?:\/\/t\.co\//.test(url || '')) return url
  const file = join(CACHE, `redirect-${sha(url)}`)
  if (existsSync(file)) return readFileSync(file, 'utf8')
  try {
    // t.co answers plain clients with a 301; browsers get an HTML page instead.
    const res = await fetch(url, {
      redirect: 'manual',
      headers: { 'user-agent': 'curl/8.5.0' },
      signal: AbortSignal.timeout(20000),
    })
    const location = res.headers.get('location')
    if (location && /^https?:\/\//.test(location)) {
      // Drop tracking parameters that X appends.
      const clean = location.replace(/[?&]utm_[a-z]+=[^&#]*/g, '').replace(/\?$/, '')
      writeFileSync(file, clean)
      return clean
    }
  } catch (err) {
    console.warn(`  ! could not resolve ${url}: ${err.message}`)
  }
  return url
}
