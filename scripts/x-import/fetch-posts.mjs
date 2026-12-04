// Fetches structured data for every post that the imported articles embed or link to,
// using X's public embed endpoint (the same one the official embed widget uses).
//
//   node scripts/x-import/fetch-posts.mjs [--force]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { RAW, loadArticles, collectPostIds, readJson, sleep } from './lib.mjs'

const force = process.argv.includes('--force')
const outDir = join(RAW, 'posts')
mkdirSync(outDir, { recursive: true })

const token = (id) => ((Number(id) / 1e15) * Math.PI).toString(36).replace(/(0+|\.)/g, '')

async function fetchPost(id) {
  const url = `https://cdn.syndication.twimg.com/tweet-result?id=${id}&token=${token(id)}&lang=en`
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
      if (res.status === 404) return { __typename: 'TweetTombstone', id_str: id, notFound: true }
      if (res.ok) {
        const text = await res.text()
        if (text.trim()) return JSON.parse(text)
      }
    } catch (err) {
      if (attempt === 3) throw err
    }
    await sleep(800 * (attempt + 1))
  }
  return { __typename: 'TweetTombstone', id_str: id, fetchFailed: true }
}

const ids = new Set()
for (const article of loadArticles()) {
  ids.add(article.id)
  const { embedded, linked } = collectPostIds(article)
  embedded.forEach((id) => ids.add(id))
  linked.forEach((id) => ids.add(id))
}

let fetched = 0
const queue = [...ids]
const seen = new Set()
while (queue.length) {
  const id = queue.shift()
  if (seen.has(id)) continue
  seen.add(id)
  const file = join(outDir, `${id}.json`)
  let data
  if (existsSync(file) && !force) {
    data = readJson(file)
  } else {
    data = await fetchPost(id)
    writeFileSync(file, JSON.stringify(data, null, 1))
    fetched++
    await sleep(150)
  }
  // Quoted posts come inline, but fetch them on their own too so they carry full media.
  const quotedId = data.quoted_tweet && data.quoted_tweet.id_str
  if (quotedId && !seen.has(quotedId)) queue.push(quotedId)
  console.log(
    id,
    data.__typename,
    data.user ? `@${data.user.screen_name}` : '',
    data.mediaDetails ? `media:${data.mediaDetails.length}` : '',
    data.card ? `card:${data.card.name}` : '',
    data.article ? 'article' : '',
    data.quoted_tweet ? `quotes:${data.quoted_tweet.id_str}` : '',
    data.note_tweet ? 'note' : ''
  )
}
console.log(`\n${seen.size} posts, ${fetched} fetched this run`)
