// Refreshes data/huggingface.json: public models published under the site's account.
//
//   node scripts/huggingface-sync.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const AUTHOR = '0xSero'

const res = await fetch(`https://huggingface.co/api/models?author=${AUTHOR}&limit=1000`, {
  headers: { 'user-agent': 'site-sync' },
})
if (!res.ok) throw new Error(`Hugging Face API ${res.status}`)
const models = await res.json()

const top = [...models]
  .sort((a, b) => (b.likes || 0) - (a.likes || 0) || (b.downloads || 0) - (a.downloads || 0))
  .slice(0, 12)
  .map((m) => ({
    id: m.id,
    name: m.id.split('/').pop(),
    likes: m.likes || 0,
    downloads: m.downloads || 0,
    task: m.pipeline_tag || '',
  }))

const out = {
  updated: new Date().toISOString(),
  author: AUTHOR,
  url: `https://huggingface.co/${AUTHOR}`,
  modelCount: models.length,
  totalLikes: models.reduce((n, m) => n + (m.likes || 0), 0),
  monthlyDownloads: models.reduce((n, m) => n + (m.downloads || 0), 0),
  top,
}
writeFileSync(join(ROOT, 'data', 'huggingface.json'), JSON.stringify(out, null, 2) + '\n')
console.log(
  `${out.modelCount} models, ${out.totalLikes} likes, ${out.monthlyDownloads} downloads (30 days)`
)
