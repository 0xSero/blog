// Turns raw embed data for a post into the compact shape the <XPost> component renders,
// with every avatar, photo, card image and video saved locally.
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { RAW, readJson, statusIdFromHref } from './lib.mjs'
import { resolveShortUrl, saveImage, saveVideo, shortHash } from './media.mjs'

const decode = (s) =>
  String(s || '')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, '&')

const rawPost = (id) => {
  const file = join(RAW, 'posts', `${id}.json`)
  return existsSync(file) ? readJson(file) : null
}

const fullText = (id) => {
  const file = join(RAW, 'post-text', `${id}.json`)
  return existsSync(file) ? readJson(file) : null
}

/** Split post text into plain text / link / mention / hashtag segments. */
function segmentsFromEntities(raw, { dropUrls = [] } = {}) {
  const chars = Array.from(raw.text || '')
  const range = raw.display_text_range || [0, chars.length]
  let end = range[1]
  const ents = []
  const e = raw.entities || {}
  for (const h of e.hashtags || []) ents.push({ type: 'hashtag', indices: h.indices, text: h.text })
  for (const s of e.symbols || []) ents.push({ type: 'cashtag', indices: s.indices, text: s.text })
  for (const m of e.user_mentions || [])
    ents.push({ type: 'mention', indices: m.indices, text: m.screen_name })
  for (const u of e.urls || []) ents.push({ type: 'url', indices: u.indices, url: u })
  for (const m of e.media || []) {
    ents.push({ type: 'media', indices: m.indices })
    if (m.indices[0] < end) end = m.indices[0]
  }
  ents.sort((a, b) => a.indices[0] - b.indices[0])
  const out = []
  let pos = range[0]
  const push = (seg) => {
    const last = out[out.length - 1]
    if (seg.t === 'text' && last && last.t === 'text') last.v += seg.v
    else out.push(seg)
  }
  for (const ent of ents) {
    const [s, f] = ent.indices
    if (s < pos || s >= end) continue
    if (s > pos) push({ t: 'text', v: decode(chars.slice(pos, s).join('')) })
    pos = Math.min(f, end)
    if (ent.type === 'media') continue
    if (ent.type === 'url') {
      const expanded = ent.url.expanded_url || ent.url.url
      if (dropUrls.some((d) => d && (expanded === d || ent.url.url === d))) continue
      push({ t: 'link', v: ent.url.display_url || expanded, href: expanded })
    } else if (ent.type === 'mention') {
      push({ t: 'mention', v: `@${ent.text}`, href: `https://x.com/${ent.text}` })
    } else if (ent.type === 'hashtag') {
      push({ t: 'hashtag', v: `#${ent.text}`, href: `https://x.com/hashtag/${ent.text}` })
    } else if (ent.type === 'cashtag') {
      push({ t: 'text', v: `$${ent.text}` })
    }
  }
  if (pos < end) push({ t: 'text', v: decode(chars.slice(pos, end).join('')) })
  // Tidy leading/trailing whitespace.
  if (out.length && out[0].t === 'text') out[0].v = out[0].v.replace(/^\s+/, '')
  if (out.length && out[out.length - 1].t === 'text') {
    out[out.length - 1].v = out[out.length - 1].v.replace(/\s+$/, '')
  }
  return out.filter((s) => s.t !== 'text' || s.v)
}

async function author(user) {
  const handle = user.screen_name
  let avatar = null
  try {
    avatar = (
      await saveImage(
        user.profile_image_url_https,
        `static/images/x/avatars/${handle.toLowerCase()}`,
        {
          square: 96,
          quality: 86,
        }
      )
    ).src
  } catch (err) {
    console.warn(`  ! avatar for @${handle}: ${err.message}`)
  }
  return {
    name: user.name,
    handle,
    avatar,
    verified: Boolean(user.is_blue_verified || user.verified),
    business: user.verified_type === 'Business' || user.profile_image_shape === 'Square',
  }
}

async function media(raw, { selfHostVideo = true } = {}) {
  const items = []
  let n = 0
  for (const m of raw.mediaDetails || []) {
    n++
    const base = `static/images/x/posts/${raw.id_str}-${n}`
    const alt = m.ext_alt_text || ''
    try {
      if (m.type === 'photo') {
        const img = await saveImage(m.media_url_https, base, { maxWidth: 1400 })
        items.push({ type: 'photo', ...img, alt })
      } else if (m.type === 'video' || m.type === 'animated_gif') {
        const poster = await saveImage(m.media_url_https, `${base}-poster`, { maxWidth: 1280 })
        const durationMs = (m.video_info && m.video_info.duration_millis) || 0
        // Quoted posts keep a poster that links out; only top-level posts carry the file.
        const video =
          selfHostVideo || m.type === 'animated_gif'
            ? await saveVideo(
                m.video_info && m.video_info.variants,
                `static/videos/x/${raw.id_str}-${n}`,
                { durationMs }
              )
            : null
        items.push({
          type: m.type === 'animated_gif' ? 'gif' : 'video',
          poster: poster.src,
          width: (video && video.width) || poster.width,
          height: (video && video.height) || poster.height,
          src: video ? video.src : null,
          durationMs: (m.video_info && m.video_info.duration_millis) || null,
          alt,
        })
      }
    } catch (err) {
      console.warn(`  ! media ${n} of ${raw.id_str}: ${err.message}`)
    }
  }
  return items
}

async function card(raw) {
  const c = raw.card
  if (!c || !c.binding_values) return null
  const bv = c.binding_values
  const str = (k) => (bv[k] && bv[k].string_value) || ''
  const title = str('title')
  const imgKey = [
    'photo_image_full_size_original',
    'thumbnail_image_original',
    'photo_image_full_size_large',
    'summary_photo_image_large',
    'thumbnail_image_large',
    'player_image_large',
  ].find((k) => bv[k] && bv[k].image_value)
  const urlEnt = ((raw.entities && raw.entities.urls) || []).find((u) => u.url === c.url)
  const href = str('card_url') || (urlEnt && urlEnt.expanded_url) || c.url
  if (!title && !imgKey) return null
  let image = null
  if (imgKey) {
    try {
      image = await saveImage(
        bv[imgKey].image_value.url,
        `static/images/x/cards/${shortHash(bv[imgKey].image_value.url.split('?')[0])}`,
        { maxWidth: 1200 }
      )
    } catch (err) {
      console.warn(`  ! card image of ${raw.id_str}: ${err.message}`)
    }
  }
  return {
    href: await resolveShortUrl((urlEnt && urlEnt.expanded_url) || href),
    domain: str('vanity_url') || str('domain'),
    title,
    description: str('description'),
    image,
    large: /large_image|player/.test(c.name || ''),
  }
}

async function articleCard(raw, articleIndex) {
  const a = raw.article
  if (!a) return null
  const internal = articleIndex[raw.id_str]
  let cover = null
  const info = a.cover_media && a.cover_media.media_info
  if (internal && internal.cover) {
    cover = internal.cover
  } else if (info && info.original_img_url) {
    try {
      cover = await saveImage(
        info.original_img_url,
        `static/images/x/cards/article-${raw.id_str}`,
        { maxWidth: 1200 }
      )
    } catch (err) {
      console.warn(`  ! article cover of ${raw.id_str}: ${err.message}`)
    }
  }
  return {
    title: a.title || '',
    preview: (a.preview_text || '').replace(/\s+/g, ' ').trim(),
    cover,
    href: internal
      ? `/blog/${internal.slug}`
      : `https://x.com/${raw.user.screen_name}/status/${raw.id_str}`,
    internal: Boolean(internal),
  }
}

/**
 * @param {string} id
 * @param {{ stats?: object, articleIndex: object, depth?: number, inline?: object }} opts
 */
export async function normalizePost(id, { stats = {}, articleIndex, depth = 0, inline } = {}) {
  const raw = rawPost(id) || inline
  if (!raw || raw.__typename !== 'Tweet') {
    const reason =
      (raw && raw.tombstone && raw.tombstone.text && raw.tombstone.text.text) ||
      'This post is unavailable.'
    return {
      id,
      url: `https://x.com/i/status/${id}`,
      unavailable: true,
      reason: reason.replace(/\s*Learn more\s*$/, ''),
    }
  }
  const quotedId = raw.quoted_tweet && raw.quoted_tweet.id_str
  const quotedUrl =
    quotedId && raw.quoted_tweet.user
      ? `https://twitter.com/${raw.quoted_tweet.user.screen_name}/status/${quotedId}`
      : null
  const dropUrls = []
  for (const u of (raw.entities && raw.entities.urls) || []) {
    const ex = u.expanded_url || ''
    if (raw.article && /\/i\/article\//.test(ex)) dropUrls.push(ex)
    if (quotedId && statusIdFromHref(ex.replace('twitter.com', 'x.com')) === quotedId)
      dropUrls.push(ex)
    if (raw.card && u.url === raw.card.url) dropUrls.push(ex)
  }
  if (quotedUrl) dropUrls.push(quotedUrl)

  let text = segmentsFromEntities(raw, { dropUrls })
  let truncated = false
  if (raw.note_tweet) {
    const full = fullText(id)
    if (full && Array.isArray(full.segments) && full.segments.length) text = full.segments
    else truncated = true
  }

  const post = {
    id,
    url: `https://x.com/${raw.user.screen_name}/status/${id}`,
    createdAt: raw.created_at,
    lang: raw.lang || 'en',
    author: await author(raw.user),
    text,
    truncated,
    media: await media(raw, { selfHostVideo: depth === 0 }),
    card: await card(raw),
    article: await articleCard(raw, articleIndex),
    quoted: null,
    stats: {
      replies: stats.replies ?? raw.conversation_count ?? null,
      reposts: stats.reposts ?? null,
      likes: stats.likes ?? raw.favorite_count ?? null,
      bookmarks: stats.bookmarks ?? null,
      views: stats.views ?? null,
    },
  }
  if (quotedId && depth === 0) {
    post.quoted = await normalizePost(quotedId, {
      articleIndex,
      depth: 1,
      inline: raw.quoted_tweet,
    })
    if (post.quoted) delete post.quoted.quoted
  }
  return post
}
