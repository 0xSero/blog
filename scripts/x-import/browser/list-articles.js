;(async () => {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
  for (let i = 0; i < 40 && !document.querySelector('article'); i++) await sleep(500)
  const seen = new Map()
  const collect = () => {
    document.querySelectorAll('article').forEach((a) => {
      const links = [...a.querySelectorAll('a[href]')].map((x) => x.getAttribute('href'))
      const status = links.find((h) => /\/status\/\d+$/.test(h))
      if (!status || seen.has(status)) return
      const lines = a.innerText.split('\n')
      const idx = lines.indexOf('Article')
      const cover = [...a.querySelectorAll('img')]
        .map((i) => i.src)
        .filter((s) => /pbs\.twimg\.com\/media/.test(s))
      seen.set(status, {
        status,
        id: status.match(/\/status\/(\d+)/)[1],
        dateText: lines[2] || '',
        leadIn: idx > 3 ? lines.slice(3, idx).join('\n').trim() : '',
        title: idx >= 0 ? lines[idx + 1] || '' : '',
        preview: idx >= 0 ? lines[idx + 2] || '' : '',
        cover: cover[0] || '',
        stats: a.querySelector('[role="group"][aria-label]')?.getAttribute('aria-label') || '',
        isArticle: idx >= 0,
      })
    })
  }
  let stable = 0
  let lastCount = -1
  let lastH = 0
  for (let i = 0; i < 400 && stable < 8; i++) {
    collect()
    window.scrollBy(0, 1000)
    await sleep(700)
    const h = document.documentElement.scrollHeight
    const atBottom = window.innerHeight + window.scrollY >= h - 50
    if (seen.size === lastCount && h === lastH && atBottom) stable++
    else stable = 0
    lastCount = seen.size
    lastH = h
  }
  collect()
  return { url: location.href, count: seen.size, items: [...seen.values()] }
})()
