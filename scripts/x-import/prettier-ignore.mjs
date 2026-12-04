// Keeps prettier, and so the pre-commit hook, away from everything the importer
// generates. Prettier reflows the inline HTML in the generated posts across lines,
// which MDX then reads as nested paragraphs, so a formatted post renders differently.
//
// Only the block between the two marker lines in .prettierignore is rewritten.
// Run by build.mjs, or on its own: node scripts/x-import/prettier-ignore.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { ARTICLES } from './articles.config.mjs'
import { ROOT } from './lib.mjs'

const START = '# x-import: generated files, listed by scripts/x-import/prettier-ignore.mjs'
const END = '# x-import: end'

export function writePrettierIgnore() {
  const file = join(ROOT, '.prettierignore')
  const current = existsSync(file) ? readFileSync(file, 'utf8') : ''
  const before = current.split(START)[0].trim()
  const after = (current.split(END)[1] || '').trim()
  const block = [
    START,
    'scripts/x-import/raw/',
    'data/x-posts/',
    ...Object.values(ARTICLES)
      .map((article) => `data/blog/${article.slug}.mdx`)
      .sort(),
    END,
  ].join('\n')
  writeFileSync(file, [before, block, after].filter(Boolean).join('\n\n') + '\n')
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) writePrettierIgnore()
