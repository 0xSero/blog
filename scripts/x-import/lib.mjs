// Shared helpers for the X article importer.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

export const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT = join(HERE, '..', '..')
export const RAW = join(HERE, 'raw')
export const HANDLE = '0xSero'

export const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'))

export function loadArticles() {
  const dir = join(RAW, 'articles')
  return readdirSync(dir)
    .filter((f) => /^\d+\.json$/.test(f))
    .map((f) => ({ id: f.replace('.json', ''), ...readJson(join(dir, f)) }))
}

// ---- tree helpers (the scraped article is a cleaned DOM tree) ----
export const isEl = (n, tag) => n && n.tag === tag
export const attr = (n, name) => (n && n.attrs ? n.attrs[name] : undefined)
export const kids = (n) => (n && n.children) || []

export function textOf(n) {
  if (!n) return ''
  if (n.tag === undefined) return n.text || ''
  if (n.tag === 'br') return '\n'
  return kids(n).map(textOf).join('')
}

export function findAll(n, pred, acc = [], { descend = true } = {}) {
  if (!n || typeof n !== 'object') return acc
  if (pred(n)) {
    acc.push(n)
    if (!descend) return acc
  }
  for (const c of kids(n)) findAll(c, pred, acc, { descend })
  return acc
}

export const find = (n, pred) => findAll(n, pred)[0]

/** The element whose children alternate between html chunks and embeds. */
export function articleRoot(article) {
  return (
    find(article.body, (n) =>
      kids(n).some((c) => attr(c, 'data-article-body-html') !== undefined)
    ) || article.body
  )
}

export const isFrame = (n) => attr(n, 'data-slot') === 'embedded-tweet-frame'

export function statusIdFromHref(href) {
  if (!href) return null
  const m = String(href).match(
    /^(?:https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com)?\/(?:[A-Za-z0-9_]+|i(?:\/web)?)\/status(?:es)?\/(\d+)/
  )
  return m ? m[1] : null
}

/** "3 replies, 1 repost, 53 likes, 2 bookmarks, 3371 views" -> numbers */
export function parseStats(label) {
  const out = {}
  if (!label) return out
  const map = {
    repl: 'replies',
    repost: 'reposts',
    like: 'likes',
    bookmark: 'bookmarks',
    view: 'views',
  }
  for (const part of label.split(',')) {
    const m = part.trim().match(/^([\d,.]+)\s+([a-z]+)/i)
    if (!m) continue
    const key = Object.keys(map).find((k) => m[2].toLowerCase().startsWith(k))
    if (key) out[map[key]] = Number(m[1].replace(/[,.]/g, ''))
  }
  return out
}

/** Collect every post id an article embeds or links to. */
export function collectPostIds(article) {
  const embedded = new Set()
  const linked = new Set()
  const stats = {}
  const root = articleRoot(article)
  for (const frame of findAll(root, isFrame, [], { descend: false })) {
    const id = statusIdFromHref(attr(frame, 'data-href'))
    if (!id) continue
    embedded.add(id)
    const group = find(frame, (n) => attr(n, 'role') === 'group' && attr(n, 'aria-label'))
    if (group) stats[id] = parseStats(attr(group, 'aria-label'))
    for (const a of findAll(frame, (n) => isEl(n, 'a') && attr(n, 'href'))) {
      const other = statusIdFromHref(attr(a, 'href'))
      if (other && other !== id) linked.add(other)
    }
  }
  for (const chunk of kids(root)) {
    if (attr(chunk, 'data-article-body-html') === undefined && findAll(chunk, isFrame).length)
      continue
    for (const a of findAll(chunk, (n) => isEl(n, 'a') && attr(n, 'href'))) {
      const id = statusIdFromHref(attr(a, 'href'))
      if (id && !embedded.has(id)) linked.add(id)
    }
  }
  return { embedded: [...embedded], linked: [...linked], stats }
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
