;(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

  // Wait for the article body.
  for (let i = 0; i < 40 && !document.querySelector('[data-article-part="body"]'); i++) {
    await sleep(500)
  }
  const bodyPart = document.querySelector('[data-article-part="body"]')
  if (!bodyPart) return { error: 'no article body', url: location.href, title: document.title }

  // Scroll through so lazily streamed embeds and images resolve.
  const scroller = document.scrollingElement || document.documentElement
  let last = -1
  for (let i = 0; i < 200; i++) {
    window.scrollBy(0, 900)
    await sleep(220)
    const y = Math.round(scroller.scrollTop)
    if (y === last && window.innerHeight + y >= scroller.scrollHeight - 20) break
    last = y
  }
  await sleep(1500)
  window.scrollTo(0, 0)
  await sleep(300)

  const KEEP = new Set([
    'href',
    'src',
    'alt',
    'width',
    'height',
    'datetime',
    'aria-label',
    'data-href',
    'data-slot',
    'data-article-part',
    'data-article-body-html',
    'data-engagement-action',
    'data-post-avatar',
    'dir',
    'lang',
    'value',
    'role',
    'poster',
    'title',
    'start',
    'type',
    'colspan',
    'rowspan',
    'data-language',
    'data-testid',
    'srcset',
  ])
  const DROP = new Set(['SVG', 'STYLE', 'SCRIPT', 'BUTTON', 'NOSCRIPT', 'LINK', 'TEMPLATE'])

  const toTree = (node) => {
    if (node.nodeType === 3) {
      return node.nodeValue ? { text: node.nodeValue } : null
    }
    if (node.nodeType !== 1) return null
    const tag = node.tagName.toUpperCase()
    if (DROP.has(tag)) return null
    const out = { tag: tag.toLowerCase() }
    const attrs = {}
    for (const name of node.getAttributeNames()) {
      if (KEEP.has(name)) attrs[name] = node.getAttribute(name)
    }
    if (tag === 'IMG') {
      attrs.currentSrc = node.currentSrc || node.src
      attrs.naturalWidth = node.naturalWidth
      attrs.naturalHeight = node.naturalHeight
    }
    if (tag === 'VIDEO') {
      attrs.currentSrc = node.currentSrc || node.src || ''
      attrs.sources = [...node.querySelectorAll('source')].map((s) => s.src)
      attrs.videoWidth = node.videoWidth
      attrs.videoHeight = node.videoHeight
      attrs.loop = node.loop
      attrs.muted = node.muted
    }
    if (tag === 'IFRAME') attrs.src = node.src
    if (tag === 'PRE' || tag === 'CODE') attrs.rawText = node.textContent
    if (Object.keys(attrs).length) out.attrs = attrs
    const kids = []
    for (const child of node.childNodes) {
      const t = toTree(child)
      if (t) kids.push(t)
    }
    if (kids.length) out.children = kids
    return out
  }

  const text = (sel, root = document) => root.querySelector(sel)?.innerText?.trim() || ''
  const cover = document.querySelector('[data-article-part="cover"]')
  const byline = document.querySelector('[data-article-part="byline"]')
  const time = byline?.querySelector('time')
  const statsGroup = [...document.querySelectorAll('[role="group"][aria-label]')].find(
    (g) => !g.closest('[data-slot="embedded-tweet-frame"]')
  )

  const vocab = {}
  bodyPart.querySelectorAll('*').forEach((e) => {
    vocab[e.tagName] = (vocab[e.tagName] || 0) + 1
  })

  return {
    url: location.href,
    pageTitle: document.title,
    title: text('[data-article-part="title"]'),
    datetime: time?.getAttribute('datetime') || '',
    bylineText: byline?.innerText || '',
    cover: cover
      ? {
          href: cover.getAttribute('href'),
          src: cover.querySelector('img')?.currentSrc || cover.querySelector('img')?.src || '',
        }
      : null,
    stats: statsGroup?.getAttribute('aria-label') || '',
    vocab,
    plainTextLength: bodyPart.innerText.length,
    body: toTree(bodyPart),
  }
})()
