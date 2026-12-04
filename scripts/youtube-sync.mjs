// Refreshes data/youtube.json, the committed archive of the channel's videos.
//
//   node scripts/youtube-sync.mjs
//
// The site also reads the channel's RSS feed at build time and on a timer (see
// lib/youtube.js), so new uploads appear on their own. This script only matters
// for the long tail: RSS carries the 15 newest videos, the archive carries all
// of them. It uses yt-dlp when it is installed and falls back to RSS alone.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const FILE = join(ROOT, 'data', 'youtube.json')
const HANDLE = '0xSero'
const CHANNEL_ID = 'UCeNLqAes-kUMjWksPA6d-BA'

const previous = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { videos: [] }
const byId = new Map(previous.videos.map((v) => [v.id, v]))
const channel = {
  id: CHANNEL_ID,
  handle: HANDLE,
  title: (previous.channel && previous.channel.title) || HANDLE,
  url: `https://www.youtube.com/@${HANDLE}`,
  subscribers: (previous.channel && previous.channel.subscribers) || null,
}

// 1. Full listing through yt-dlp (optional).
try {
  const json = execFileSync(
    'yt-dlp',
    [
      '--flat-playlist',
      '-J',
      '--extractor-args',
      'youtubetab:approximate_date',
      `https://www.youtube.com/@${HANDLE}/videos`,
    ],
    { maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'], timeout: 180000 }
  )
  const data = JSON.parse(json.toString('utf8'))
  if (data.channel) channel.title = data.channel
  if (data.channel_follower_count) channel.subscribers = data.channel_follower_count
  for (const e of data.entries || []) {
    if (!e || !e.id) continue
    const old = byId.get(e.id) || {}
    byId.set(e.id, {
      id: e.id,
      title: e.title || old.title || '',
      // yt-dlp only knows "3 weeks ago" here; an exact date from RSS wins below.
      published:
        old.exact && old.published
          ? old.published
          : e.timestamp
          ? new Date(e.timestamp * 1000).toISOString()
          : old.published || null,
      exact: Boolean(old.exact),
      duration: e.duration || old.duration || null,
      views: e.view_count ?? old.views ?? null,
    })
  }
  console.log(`yt-dlp: ${(data.entries || []).length} videos`)
} catch (err) {
  console.warn(`yt-dlp unavailable (${err.code || err.message}); using RSS only`)
}

// 2. Exact dates and fresh view counts for the newest uploads, from RSS.
try {
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`)
  const xml = await res.text()
  const decode = (s) =>
    s
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
  let n = 0
  for (const entry of xml.split('<entry>').slice(1)) {
    const pick = (re) => (entry.match(re) || [])[1] || ''
    const id = pick(/<yt:videoId>([^<]+)</)
    if (!id) continue
    const old = byId.get(id) || {}
    const views = Number(pick(/<media:statistics views="(\d+)"/))
    byId.set(id, {
      id,
      title: decode(pick(/<title>([^<]*)</)) || old.title || '',
      published: pick(/<published>([^<]+)</) || old.published || null,
      exact: true,
      duration: old.duration || null,
      views: Math.max(views || 0, old.views || 0) || null,
    })
    n++
  }
  console.log(`rss: ${n} videos`)
} catch (err) {
  console.warn(`rss failed: ${err.message}`)
}

const videos = [...byId.values()].sort((a, b) =>
  String(b.published || '').localeCompare(String(a.published || ''))
)
writeFileSync(
  FILE,
  JSON.stringify({ updated: new Date().toISOString(), channel, videos }, null, 2) + '\n'
)
console.log(`wrote ${videos.length} videos to data/youtube.json`)
