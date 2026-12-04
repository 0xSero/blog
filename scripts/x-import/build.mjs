// Converts the captured X articles into MDX posts with local media.
//
//   node scripts/x-import/build.mjs            # all articles
//   node scripts/x-import/build.mjs <post id>  # a single article
//
// Inputs:  scripts/x-import/raw/{list.json,articles/*.json,posts/*.json}
// Outputs: data/blog/<slug>.mdx, data/x-posts/<id>.json, data/link-previews.json,
//          public/static/images/x/**, public/static/videos/x/**
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { ARTICLES } from './articles.config.mjs'
import {
  HANDLE,
  RAW,
  ROOT,
  articleRoot,
  attr,
  collectPostIds,
  find,
  findAll,
  isEl,
  isFrame,
  kids,
  loadArticles,
  parseStats,
  readJson,
  statusIdFromHref,
  textOf,
} from './lib.mjs'
import { saveImage, saveJpeg } from './media.mjs'
import { normalizePost } from './posts.mjs'
import { linkPreview, youtubeId, youtubePreview } from './links.mjs'
import { writePrettierIgnore } from './prettier-ignore.mjs'

const only = process.argv.slice(2).filter((a) => /^\d+$/.test(a))
const list = readJson(join(RAW, 'list.json'))
const listById = Object.fromEntries(list.items.map((i) => [i.id, i]))
const articles = loadArticles().filter((a) => ARTICLES[a.id])
const missing = loadArticles().filter((a) => !ARTICLES[a.id])
if (missing.length) {
  console.warn('No config for:', missing.map((a) => `${a.id} ${a.title}`).join('; '))
}

const POSTS_DIR = join(ROOT, 'data', 'x-posts')
const PREVIEWS_FILE = join(ROOT, 'data', 'link-previews.json')
mkdirSync(POSTS_DIR, { recursive: true })
const previews = existsSync(PREVIEWS_FILE) ? readJson(PREVIEWS_FILE) : {}
const warnings = []
const warn = (article, msg) => warnings.push(`[${ARTICLES[article.id].slug}] ${msg}`)

// ---------------------------------------------------------------------------
// 1. Covers first, so embedded article cards can point at local images.
// ---------------------------------------------------------------------------
const articleIndex = {}
for (const article of articles) {
  const cfg = ARTICLES[article.id]
  let cover = null
  let og = null
  if (article.cover && article.cover.src) {
    cover = await saveImage(article.cover.src, `static/images/x/${cfg.slug}/cover`, {
      maxWidth: 1800,
      quality: 82,
    })
    og = await saveJpeg(article.cover.src, `static/images/x/${cfg.slug}/og`)
    // A lighter rendition for cards on the home page and the writing index.
    const thumb = await saveImage(article.cover.src, `static/images/x/${cfg.slug}/cover-sm`, {
      maxWidth: 880,
      quality: 78,
    })
    cover.thumb = thumb.src
  }
  articleIndex[article.id] = { slug: cfg.slug, title: article.title, cover, og }
}

// ---------------------------------------------------------------------------
// 2. Normalize every embedded / linked post.
// ---------------------------------------------------------------------------
const domStats = {}
const wanted = new Set()
for (const article of articles) {
  const { embedded, linked, stats } = collectPostIds(article)
  Object.assign(domStats, stats)
  embedded.forEach((id) => wanted.add(id))
  linked.forEach((id) => wanted.add(id))
}
const posts = {}
for (const id of wanted) {
  posts[id] = await normalizePost(id, { stats: domStats[id], articleIndex })
  writeFileSync(join(POSTS_DIR, `${id}.json`), JSON.stringify(posts[id], null, 2) + '\n')
}
console.log(`posts: ${Object.keys(posts).length}`)

// ---------------------------------------------------------------------------
// 3. MDX conversion helpers.
// ---------------------------------------------------------------------------
const escText = (s) =>
  String(s)
    .replace(/\\/g, '\\\\')
    .replace(/&/g, '&amp;')
    .replace(/([`*_{}[\]<>~$|])/g, '\\$1')

const BR = '<br />'
const trimBr = (s) =>
  s
    .replace(/^(?:\s|<br \/>)+/, '')
    .replace(/(?:\s|<br \/>)+$/, '')
    .replace(/(?:<br \/>\s*){3,}/g, `${BR}${BR}`)

function wrap(tag, inner) {
  inner = inner.replace(new RegExp(`</?${tag}>`, 'g'), '')
  const m = inner.match(/^((?:\s|<br \/>)*)([\s\S]*?)((?:\s|<br \/>)*)$/)
  if (!m[2]) return inner
  return `${m[1]}<${tag}>${m[2]}</${tag}>${m[3]}`
}

const encodeHref = (href) =>
  href
    .replace(/\(/g, '%28')
    .replace(/\)/g, '%29')
    .replace(/ /g, '%20')
    .replace(/</g, '%3C')
    .replace(/>/g, '%3E')

const absolute = (href) => (href && href.startsWith('/') ? `https://x.com${href}` : href)

const isBareUrlText = (text, href) => {
  const t = text.trim().replace(/…$/, '')
  if (!t) return true
  if (/^https?:\/\//i.test(t)) return true
  const bare = href.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
  return t.replace(/^www\./, '').replace(/\/$/, '') === bare
}

function inlineCode(text) {
  const run = Math.max(0, ...(text.match(/`+/g) || []).map((m) => m.length))
  const fence = '`'.repeat(run + 1)
  const pad = /^`|`$/.test(text) ? ' ' : ''
  return `${fence}${pad}${text}${pad}${fence}`
}

function makeInline(ctx) {
  const inline = (n) => {
    if (n.tag === undefined) return escText(n.text || '').replace(/\r?\n/g, BR)
    switch (n.tag) {
      case 'br':
        return BR
      case 'b':
      case 'strong':
        return wrap('strong', kids(n).map(inline).join(''))
      case 'i':
      case 'em':
        return wrap('em', kids(n).map(inline).join(''))
      case 's':
      case 'del':
      case 'strike':
        return wrap('del', kids(n).map(inline).join(''))
      case 'code':
        return inlineCode(textOf(n))
      case 'img':
      case 'figcaption':
        return ''
      case 'a': {
        const inner = kids(n).map(inline).join('')
        let href = absolute(attr(n, 'href'))
        if (!href) return inner
        if (/\/article\/\d+\/media\//.test(href)) return inner
        const mention = href.match(/^https:\/\/(?:x|twitter)\.com\/([A-Za-z0-9_]+)\/?$/)
        if (mention && ctx.unlink.has(mention[1])) return inner
        if (/^https:\/\/(?:x|twitter)\.com\/search\?/.test(href)) return inner
        const text = textOf(n)
        const statusId = statusIdFromHref(href)
        if (statusId && articleIndex[statusId]) {
          // A link to one of the imported articles: keep the reader on the site.
          href = `/blog/${articleIndex[statusId].slug}`
        } else {
          ctx.blockLinks.push({ href, text, statusId, bare: isBareUrlText(text, href), mention })
        }
        return `[${inner || escText(href)}](${encodeHref(href)})`
      }
      default:
        return kids(n).map(inline).join('')
    }
  }
  return inline
}

/** Keep a paragraph from being read as a list, heading, import or raw JSX block. */
function protect(body) {
  if (!body) return body
  if (/^</.test(body) || /^(import|export)\b/.test(body)) return `<p>${body}</p>`
  if (/^\d{1,9}[.)](\s|$)/.test(body)) return body.replace(/^(\d{1,9})([.)])/, '$1\\$2')
  if (/^(#{1,6}(\s|$)|[-+=](\s|$)|-{3,}\s*$|={3,}\s*$)/.test(body)) return `\\${body}`
  return body
}

async function previewFor(href) {
  const yt = youtubeId(href)
  if (yt) {
    const key = `yt:${yt}`
    if (!previews[key]) previews[key] = await youtubePreview(yt)
    return { key, data: previews[key], mdx: `<YouTube id="${yt}" />` }
  }
  // Retry entries whose image failed to download on an earlier run.
  if (!previews[href] || !previews[href].image) previews[href] = await linkPreview(href)
  const data = previews[href]
  return { key: href, data, mdx: data.title ? `<LinkCard url=${JSON.stringify(href)} />` : null }
}

async function convert(article) {
  const cfg = ARTICLES[article.id]
  const { embedded } = collectPostIds(article)
  const ctx = {
    slug: cfg.slug,
    unlink: new Set(cfg.unlinkMentions || []),
    embedded: new Set(embedded),
    shownPosts: new Set(),
    shownLinks: new Set(),
    blockLinks: [],
    fig: 0,
    used: { posts: new Set(), links: new Set() },
  }
  const inline = makeInline(ctx)
  const out = []

  const xpost = (id) => {
    ctx.used.posts.add(id)
    ctx.shownPosts.add(id)
    if (!posts[id]) warn(article, `post ${id} has no data`)
    return `<XPost id="${id}" />`
  }

  /** Preview blocks for the links collected while rendering the current block. */
  const trailingPreviews = async ({ standalone = false } = {}) => {
    const blocks = []
    for (const link of ctx.blockLinks) {
      if (link.statusId) {
        if (ctx.embedded.has(link.statusId) || ctx.shownPosts.has(link.statusId)) continue
        if (!posts[link.statusId]) continue
        blocks.push(xpost(link.statusId))
        continue
      }
      if (link.mention) continue
      if (!standalone && !link.bare) continue
      if (!/^https?:\/\//.test(link.href)) continue
      if (/^https?:\/\/api\./.test(link.href)) continue
      if (ctx.shownLinks.has(link.href)) continue
      const preview = await previewFor(link.href)
      if (!preview.mdx) continue
      ctx.shownLinks.add(link.href)
      ctx.used.links.add(preview.key)
      blocks.push(preview.mdx)
    }
    ctx.blockLinks = []
    return blocks
  }

  const isStandaloneLink = (n) => {
    const anchors = findAll(n, (c) => isEl(c, 'a') && attr(c, 'href')).filter(
      (a) => !/\/media\//.test(attr(a, 'href'))
    )
    return anchors.length === 1 && textOf(n).trim() === textOf(anchors[0]).trim()
  }

  const paragraph = async (n) => {
    ctx.blockLinks = []
    const body = trimBr(kids(n).map(inline).join(''))
    if (!body) return []
    if (isStandaloneLink(n)) {
      const cards = await trailingPreviews({ standalone: true })
      if (cards.length) return cards
      return [protect(body)]
    }
    return [protect(body), ...(await trailingPreviews())]
  }

  const heading = async (n, level) => {
    ctx.blockLinks = []
    if (isStandaloneLink(n)) {
      kids(n).map(inline)
      const cards = await trailingPreviews({ standalone: true })
      if (cards.length) return cards
    }
    ctx.blockLinks = []
    const text = escText(textOf(n).replace(/\s+/g, ' ').trim())
    if (!text) return []
    return [`${'#'.repeat(level)} ${text}`]
  }

  const listLines = (n, depth) => {
    const ordered = isEl(n, 'ol')
    const indent = '    '.repeat(depth)
    const lines = []
    let i = 0
    for (const li of kids(n)) {
      if (!isEl(li, 'li')) continue
      i++
      const nested = kids(li).filter((c) => isEl(c, 'ul') || isEl(c, 'ol'))
      const body = trimBr(
        kids(li)
          .filter((c) => !nested.includes(c))
          .map(inline)
          .join('')
      )
      const marker = ordered ? `${attr(li, 'value') || i}. ` : '- '
      lines.push(`${indent}${marker}${body}`)
      for (const sub of nested) lines.push(...listLines(sub, depth + 1))
    }
    return lines
  }

  const list = async (n) => {
    ctx.blockLinks = []
    const lines = listLines(n, 0)
    if (!lines.length) return []
    return [lines.join('\n'), ...(await trailingPreviews())]
  }

  const quote = async (n) => {
    ctx.blockLinks = []
    const blockKids = kids(n).filter((c) => ['p', 'ul', 'ol', 'h2', 'h3'].includes(c.tag))
    let parts
    if (blockKids.length) {
      parts = []
      for (const c of blockKids) {
        if (isEl(c, 'ul') || isEl(c, 'ol')) parts.push(listLines(c, 0).join('\n'))
        else parts.push(protect(trimBr(kids(c).map(inline).join(''))))
      }
      parts = parts.filter(Boolean)
    } else {
      const body = trimBr(kids(n).map(inline).join(''))
      parts = body ? [protect(body)] : []
    }
    if (!parts.length) return []
    const quoted = parts
      .map((p) =>
        p
          .split('\n')
          .map((l) => `> ${l}`)
          .join('\n')
      )
      .join('\n>\n')
    return [quoted, ...(await trailingPreviews())]
  }

  const figure = async (n) => {
    const img = find(n, (c) => isEl(c, 'img'))
    if (!img) return []
    const cap = find(n, (c) => isEl(c, 'figcaption'))
    const caption = cap ? textOf(cap).replace(/\s+/g, ' ').trim() : ''
    ctx.fig++
    const name = String(ctx.fig).padStart(2, '0')
    try {
      const saved = await saveImage(attr(img, 'src'), `static/images/x/${ctx.slug}/${name}`, {
        maxWidth: 1600,
        quality: 80,
      })
      const alt = caption || attr(img, 'alt') || ''
      const props = [
        `src="${saved.src}"`,
        `width={${saved.width}}`,
        `height={${saved.height}}`,
        `alt={${JSON.stringify(alt)}}`,
      ]
      if (caption) props.push(`caption={${JSON.stringify(caption)}}`)
      return [`<Figure ${props.join(' ')} />`]
    } catch (err) {
      warn(article, `image ${attr(img, 'src')}: ${err.message}`)
      return []
    }
  }

  const codeBlock = (n) => {
    const pre = find(n, (c) => isEl(c, 'pre'))
    const codeEl = find(pre, (c) => isEl(c, 'code'))
    const raw = (attr(codeEl, 'rawText') ?? attr(pre, 'rawText') ?? textOf(pre))
      .replace(/^\s*\n/, '')
      .replace(/\s+$/, '')
    let lang = ''
    for (const c of kids(n)) {
      if (findAll(c, (x) => isEl(x, 'pre')).length) break
      const t = textOf(c).trim().toLowerCase()
      if (/^[a-z0-9+#-]{1,20}$/.test(t)) lang = t
    }
    const run = Math.max(2, ...(raw.match(/`+/g) || []).map((m) => m.length))
    const fence = '`'.repeat(run + 1)
    return [`${fence}${lang}\n${raw}\n${fence}`]
  }

  const block = async (n) => {
    switch (n.tag) {
      case 'h1':
      case 'h2':
        return heading(n, 2)
      case 'h3':
      case 'h4':
        return heading(n, 3)
      case 'p':
        return paragraph(n)
      case 'ul':
      case 'ol':
        return list(n)
      case 'blockquote':
        return quote(n)
      case 'hr':
        return ['* * *']
      case 'figure':
        return figure(n)
      case 'pre':
        return codeBlock({ tag: 'div', children: [n] })
      case undefined:
        return (n.text || '').trim() ? [protect(escText(n.text.trim()))] : []
      default:
        if (findAll(n, (c) => isEl(c, 'pre')).length) return codeBlock(n)
        if (textOf(n).trim()) {
          warn(article, `unhandled <${n.tag}> rendered as a paragraph`)
          return paragraph(n)
        }
        return []
    }
  }

  const root = articleRoot(article)
  for (const child of kids(root)) {
    if (isEl(child, 'style')) continue
    if (attr(child, 'data-article-body-html') !== undefined) {
      for (const b of kids(child)) out.push(...(await block(b)))
      continue
    }
    const frames = findAll(child, isFrame, [], { descend: false })
    if (frames.length) {
      for (const f of frames) out.push(xpost(statusIdFromHref(attr(f, 'data-href'))))
      continue
    }
    if (isEl(child, 'a')) {
      out.push(...(await paragraph({ tag: 'p', children: [child] })))
      continue
    }
    out.push(...(await block(child)))
  }

  // ---- front matter ----
  const paras = findAll(root, (n) => isEl(n, 'p') && !findAll(n, isFrame).length)
    .map((p) => textOf(p).replace(/\s+/g, ' ').trim())
    .filter((t) => t.length > 40)
  let summary = ''
  for (const p of paras) {
    summary = summary ? `${summary} ${p}` : p
    if (summary.length >= 150) break
  }
  if (summary.length > 200) summary = summary.slice(0, 197).replace(/\s+\S*$/, '') + '…'

  const item = listById[article.id] || {}
  const stats = parseStats(article.stats || item.stats)
  const minutes = Number((article.bylineText.match(/(\d+)\s+min read/) || [])[1]) || null
  const index = articleIndex[article.id]
  const yaml = (v) => JSON.stringify(v)
  const fm = [
    '---',
    `title: ${yaml(article.title)}`,
    `date: ${yaml(article.datetime)}`,
    `category: ${yaml(cfg.category)}`,
    `tags: ${yaml(cfg.tags)}`,
    'draft: false',
    `summary: ${yaml(summary)}`,
  ]
  if (item.leadIn) fm.push(`dek: ${yaml(item.leadIn.replace(/\s+/g, ' ').trim())}`)
  if (index.og) fm.push(`images: ${yaml([index.og])}`)
  if (index.cover) {
    fm.push(`cover: ${yaml(index.cover.src)}`)
    if (index.cover.thumb) fm.push(`coverThumb: ${yaml(index.cover.thumb)}`)
    fm.push(`coverWidth: ${index.cover.width}`)
    fm.push(`coverHeight: ${index.cover.height}`)
  }
  if (minutes) fm.push(`readingMinutes: ${minutes}`)
  fm.push(`xId: ${yaml(article.id)}`)
  fm.push(`xUrl: ${yaml(`https://x.com/${HANDLE}/status/${article.id}`)}`)
  for (const key of ['replies', 'reposts', 'likes', 'bookmarks', 'views']) {
    if (stats[key] != null) fm.push(`x${key[0].toUpperCase()}${key.slice(1)}: ${stats[key]}`)
  }
  fm.push('---')

  const mdx = `${fm.join('\n')}\n\n${out.join('\n\n')}\n`
  writeFileSync(join(ROOT, 'data', 'blog', `${cfg.slug}.mdx`), mdx)
  console.log(
    `${cfg.slug}: ${out.length} blocks, ${ctx.fig} figures, ${ctx.used.posts.size} posts, ${ctx.used.links.size} link cards`
  )
}

for (const article of articles) {
  if (only.length && !only.includes(article.id)) continue
  await convert(article)
}

writeFileSync(
  PREVIEWS_FILE,
  JSON.stringify(Object.fromEntries(Object.entries(previews).sort()), null, 2) + '\n'
)
writeFileSync(
  join(ROOT, 'data', 'x-articles.json'),
  JSON.stringify(
    Object.fromEntries(
      Object.entries(articleIndex).map(([id, a]) => [id, { slug: a.slug, title: a.title }])
    ),
    null,
    2
  ) + '\n'
)
writePrettierIgnore()
if (warnings.length) {
  console.log('\nWarnings:')
  for (const w of warnings) console.log('  ' + w)
}
