// Checks that every line on the entry screen still appears, word for word, in the
// post it links to. Run it after editing data/splashQuotes.js or re-importing posts.
//
//   node scripts/check-splash-quotes.mjs
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import splashQuotes from '../data/splashQuotes.js'

// Compare text the way a reader sees it: tags and Markdown marks removed, curly
// apostrophes and quotes made straight, runs of white space collapsed.
const plain = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/[*_`]/g, '')
    .replace(/\\(.)/g, '$1')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:!?])/g, '$1')

let failed = 0
for (const { text, slug } of splashQuotes) {
  const file = ['mdx', 'md'].map((ext) => join('data/blog', `${slug}.${ext}`)).find(existsSync)
  if (!file) {
    console.error(`No post for "${slug}"`)
    failed++
  } else if (!plain(readFileSync(file, 'utf8')).includes(plain(text))) {
    console.error(`Not found in ${file}: ${text}`)
    failed++
  }
}
console.log(`${splashQuotes.length - failed} of ${splashQuotes.length} lines found in their posts.`)
process.exit(failed ? 1 : 0)
