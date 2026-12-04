// Captures raw article data from X through a signed-in browser (the Sitegeist bridge).
//
//   node scripts/x-import/browser/scrape.mjs list            # every article on the profile
//   node scripts/x-import/browser/scrape.mjs articles [id…]  # full content of each article
//   node scripts/x-import/browser/scrape.mjs posts <id…>     # full text of long posts
//
// Output lands in scripts/x-import/raw/. Run fetch-posts.mjs and build.mjs afterwards.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { connect, sleep } from './mcpclient.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const raw = join(here, '..', 'raw')
const HANDLE = '0xSero'
const mode = process.argv[2] || 'list'
const ids = process.argv.slice(3)
// The formatter puts a leading semicolon on these scripts; the browser evaluates them as an expression.
const js = (name) => readFileSync(join(here, name), 'utf8').trim().replace(/^;/, '')
const unwrap = (r) => (r && typeof r === 'object' && 'value' in r ? r.value : r)
mkdirSync(join(raw, 'articles'), { recursive: true })
mkdirSync(join(raw, 'post-text'), { recursive: true })

const mcp = await connect()
let tabId
const open = async (url) => {
  const nav = await mcp.call('navigate', { url, waitUntil: 'load', ...(tabId ? { tabId } : {}) })
  tabId = nav.tabId
  await sleep(1500)
}
try {
  const listPath = join(raw, 'list.json')
  if (mode === 'list' || !existsSync(listPath)) {
    await open(`https://x.com/${HANDLE}/articles`)
    const list = unwrap(await mcp.call('run_js', { code: js('list-articles.js'), tabId }))
    writeFileSync(listPath, JSON.stringify(list, null, 2))
    console.log(`list: ${list.items.filter((i) => i.isArticle).length} articles`)
  }
  if (mode === 'articles') {
    const list = JSON.parse(readFileSync(listPath, 'utf8'))
    for (const item of list.items.filter(
      (i) => i.isArticle && (!ids.length || ids.includes(i.id))
    )) {
      await open(`https://x.com/${HANDLE}/article/${item.id}`)
      let data
      for (let attempt = 0; attempt < 3; attempt++) {
        data = unwrap(await mcp.call('run_js', { code: js('extract-article.js'), tabId }))
        if (data && !data.error) break
        await sleep(3000)
      }
      writeFileSync(join(raw, 'articles', `${item.id}.json`), JSON.stringify(data))
      console.log(item.id, data.title || data.error)
    }
  }
  if (mode === 'posts') {
    for (const id of ids) {
      await open(`https://x.com/i/status/${id}`)
      const data = unwrap(await mcp.call('run_js', { code: js('extract-post.js'), tabId }))
      if (data && !data.error) {
        writeFileSync(join(raw, 'post-text', `${id}.json`), JSON.stringify(data, null, 1))
      }
      console.log(id, data.error || `${data.length} chars, ${data.segments.length} segments`)
    }
  }
} finally {
  if (tabId) await mcp.call('tabs_close', { tabId }).catch(() => {})
  mcp.close()
}
