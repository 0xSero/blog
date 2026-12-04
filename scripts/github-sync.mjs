// Refreshes data/github.json: star counts for the projects shown on the site.
//
//   node scripts/github-sync.mjs        (set GITHUB_TOKEN to avoid rate limits)
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OWNERS = ['0xSero', 'sybil-solutions']
const headers = {
  accept: 'application/vnd.github+json',
  'user-agent': 'site-sync',
  ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
}

const repos = {}
let totalStars = 0
let repoCount = 0
for (const owner of OWNERS) {
  for (let page = 1; page < 20; page++) {
    const res = await fetch(
      `https://api.github.com/users/${owner}/repos?per_page=100&type=owner&page=${page}`,
      { headers }
    )
    if (!res.ok) throw new Error(`GitHub API ${res.status} for ${owner}`)
    const list = await res.json()
    for (const r of list) {
      if (r.fork || r.private) continue
      repoCount++
      totalStars += r.stargazers_count
      repos[r.full_name] = {
        stars: r.stargazers_count,
        description: r.description || '',
        language: r.language || '',
        homepage: r.homepage || '',
        pushed: r.pushed_at,
      }
    }
    if (list.length < 100) break
  }
}

writeFileSync(
  join(ROOT, 'data', 'github.json'),
  JSON.stringify({ updated: new Date().toISOString(), totalStars, repoCount, repos }, null, 2) +
    '\n'
)
console.log(`${repoCount} repos, ${totalStars} stars`)
