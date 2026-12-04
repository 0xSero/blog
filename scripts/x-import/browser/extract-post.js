;(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  const id = location.pathname.match(/status\/(\d+)/)?.[1]
  let article = null
  for (let i = 0; i < 40 && !article; i++) {
    article = [...document.querySelectorAll('article')].find((a) =>
      [...a.querySelectorAll('a[href]')].some((x) =>
        new RegExp(`/status/${id}(/analytics)?$`).test(x.getAttribute('href'))
      )
    )
    if (!article) await sleep(500)
  }
  if (!article) return { id, error: 'post not found', title: document.title }
  await sleep(1200)
  // Expand a long post if the page shows it collapsed.
  const more = [...article.querySelectorAll('button, [role="button"], a')].find((b) =>
    /^show more$/i.test((b.innerText || '').trim())
  )
  if (more && more.tagName !== 'A') {
    more.click()
    await sleep(1500)
  }
  const block = [...article.querySelectorAll('div[dir="auto"][lang]')].find(
    (d) => !d.closest('[data-slot="embedded-tweet-frame"]') && d.closest('article') === article
  )
  if (!block) return { id, error: 'no text block' }
  const segments = []
  const push = (seg) => {
    const last = segments[segments.length - 1]
    if (seg.t === 'text' && last && last.t === 'text') last.v += seg.v
    else segments.push(seg)
  }
  const walk = (node) => {
    if (node.nodeType === 3) return push({ t: 'text', v: node.nodeValue })
    if (node.nodeType !== 1) return
    const tag = node.tagName
    if (tag === 'BR') return push({ t: 'text', v: '\n' })
    if (tag === 'IMG') return push({ t: 'text', v: node.alt || '' })
    if (tag === 'BUTTON' || tag === 'SVG') return
    if (tag === 'A') {
      const raw = node.getAttribute('href') || ''
      const text = node.innerText
      if (/^\/[A-Za-z0-9_]+$/.test(raw) && text.startsWith('@')) {
        return push({ t: 'mention', v: text, href: `https://x.com${raw}` })
      }
      if (/^\/hashtag\//.test(raw))
        return push({ t: 'hashtag', v: text, href: `https://x.com${raw}` })
      const href = node.getAttribute('title') || (raw.startsWith('/') ? `https://x.com${raw}` : raw)
      return push({ t: 'link', v: text, href })
    }
    node.childNodes.forEach(walk)
  }
  block.childNodes.forEach(walk)
  if (segments.length && segments[0].t === 'text') segments[0].v = segments[0].v.replace(/^\s+/, '')
  const last = segments[segments.length - 1]
  if (last && last.t === 'text') last.v = last.v.replace(/\s+$/, '')
  return {
    id,
    segments: segments.filter((s) => s.t !== 'text' || s.v),
    length: block.innerText.length,
    expanded: Boolean(more),
  }
})()
