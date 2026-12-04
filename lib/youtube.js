// YouTube feed for the site.
//
// The committed archive (data/youtube.json, refreshed by `npm run youtube:sync`)
// holds every video on the channel. On top of it, getVideos() reads the channel's
// public RSS feed, which lists the 15 newest uploads. Pages that call it use
// incremental regeneration, so a new upload shows up within the hour without a
// deploy. If YouTube cannot be reached the archive is served as is.
import archive from '@/data/youtube.json'

export const CHANNEL = archive.channel
export const REVALIDATE_SECONDS = 60 * 60

const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL.id}`

const decode = (s) =>
  String(s || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&amp;/g, '&')

export function parseFeed(xml) {
  const videos = []
  for (const entry of String(xml).split('<entry>').slice(1)) {
    const pick = (re) => (entry.match(re) || [])[1] || ''
    const id = pick(/<yt:videoId>([^<]+)</)
    if (!id) continue
    videos.push({
      id,
      title: decode(pick(/<title>([^<]*)</)),
      published: pick(/<published>([^<]+)</) || null,
      exact: true,
      views: Number(pick(/<media:statistics views="(\d+)"/)) || null,
    })
  }
  return videos
}

async function fetchFeed() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 6000)
  try {
    const res = await fetch(FEED_URL, { signal: controller.signal })
    if (!res.ok) return []
    return parseFeed(await res.text())
  } catch (err) {
    return []
  } finally {
    clearTimeout(timer)
  }
}

export function mergeVideos(archived, live) {
  const byId = new Map(archived.map((v) => [v.id, { ...v }]))
  for (const v of live) {
    const old = byId.get(v.id) || {}
    byId.set(v.id, {
      id: v.id,
      title: v.title || old.title || '',
      published: v.published || old.published || null,
      exact: true,
      duration: old.duration || null,
      views: Math.max(v.views || 0, old.views || 0) || null,
    })
  }
  return [...byId.values()].sort((a, b) =>
    String(b.published || '').localeCompare(String(a.published || ''))
  )
}

/** Every video, newest first. `live` reports whether the RSS feed answered. */
export async function getVideos() {
  const live = await fetchFeed()
  return { channel: CHANNEL, videos: mergeVideos(archive.videos, live), live: live.length > 0 }
}

export const thumbnail = (id, size = 'hqdefault') => `https://i.ytimg.com/vi/${id}/${size}.jpg`

/**
 * The sharpest thumbnail a video actually has. Not every upload gets the HD
 * rendition, so ask before using it and fall back to the size that always exists.
 */
export async function bestThumbnail(id) {
  for (const size of ['maxresdefault', 'sddefault']) {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4000)
    try {
      const res = await fetch(thumbnail(id, size), { method: 'HEAD', signal: controller.signal })
      if (res.ok) return thumbnail(id, size)
    } catch (err) {
      // fall through to the next size
    } finally {
      clearTimeout(timer)
    }
  }
  return thumbnail(id)
}
export const watchUrl = (id) => `https://www.youtube.com/watch?v=${id}`

export function formatDuration(seconds) {
  if (!seconds) return ''
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = Math.floor(seconds % 60)
  const pad = (n) => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}

export function formatCount(n) {
  if (n == null) return ''
  if (n >= 1e6) return `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/, '')}M`
  if (n >= 1e3) return `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, '')}K`
  return String(n)
}
