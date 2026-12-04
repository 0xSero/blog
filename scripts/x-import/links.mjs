// Builds preview data (title, description, image) for standalone links and YouTube videos.
import { fetchJson, fetchText, saveImage, shortHash } from './media.mjs'

export function youtubeId(url) {
  try {
    const u = new URL(url)
    const host = u.hostname.replace(/^www\.|^m\./, '')
    if (host === 'youtu.be') return u.pathname.slice(1).split('/')[0] || null
    if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') return u.searchParams.get('v')
      const m = u.pathname.match(/^\/(?:shorts|live|embed)\/([A-Za-z0-9_-]{6,})/)
      if (m) return m[1]
    }
  } catch {
    // not a URL
  }
  return null
}

const decodeHtml = (s) =>
  String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ')
    .trim()

function metaContent(html, names) {
  for (const name of names) {
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${name}["'][^>]*?content=(?:"([^"]*)"|'([^']*)')`,
        'i'
      ),
      new RegExp(
        `<meta[^>]+content=(?:"([^"]*)"|'([^']*)')[^>]*?(?:property|name)=["']${name}["']`,
        'i'
      ),
    ]
    for (const re of patterns) {
      const m = html.match(re)
      if (m && (m[1] || m[2])) return decodeHtml(m[1] || m[2])
    }
  }
  return ''
}

export async function youtubePreview(id) {
  const out = {
    kind: 'youtube',
    id,
    url: `https://www.youtube.com/watch?v=${id}`,
    title: '',
    author: '',
    image: null,
  }
  try {
    const data = await fetchJson(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(out.url)}&format=json`
    )
    out.title = data.title || ''
    out.author = data.author_name || ''
  } catch (err) {
    console.warn(`  ! youtube oembed ${id}: ${err.message}`)
  }
  for (const name of ['maxresdefault', 'sddefault', 'hqdefault']) {
    try {
      out.image = await saveImage(
        `https://i.ytimg.com/vi/${id}/${name}.jpg`,
        `static/images/x/links/yt-${id}`,
        { maxWidth: 1280 }
      )
      break
    } catch {
      // try the next size
    }
  }
  return out
}

export async function linkPreview(url) {
  const u = new URL(url)
  const out = {
    kind: 'link',
    url,
    domain: u.hostname.replace(/^www\./, ''),
    title: '',
    description: '',
    image: null,
  }
  let html = ''
  try {
    html = await fetchText(url)
  } catch (err) {
    console.warn(`  ! preview ${url}: ${err.message}`)
    return out
  }
  const head = html.slice(0, 400000)
  out.title =
    metaContent(head, ['og:title', 'twitter:title']) ||
    decodeHtml((head.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1])
  out.description = metaContent(head, ['og:description', 'twitter:description', 'description'])
  const site = metaContent(head, ['og:site_name'])
  if (site) out.site = site
  const image = metaContent(head, [
    'og:image:secure_url',
    'og:image',
    'twitter:image',
    'twitter:image:src',
  ])
  if (image) {
    try {
      const abs = new URL(image, url).toString()
      out.image = await saveImage(abs, `static/images/x/links/${shortHash(url)}`, {
        maxWidth: 1200,
      })
    } catch (err) {
      console.warn(`  ! preview image ${url}: ${err.message}`)
    }
  }
  if (out.description.length > 220) {
    out.description = out.description.slice(0, 217).replace(/\s+\S*$/, '') + '…'
  }
  return out
}
