// After a production build, replay the page data with string evaluation disabled.
// Bundle just the shared renderer so build-time MDX tooling stays out of the test.
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { buildSync } = require('esbuild')
const { createElement } = require('react')
const { renderToString } = require('react-dom/server')
const { routes } = require('../.next/prerender-manifest.json')

buildSync({
  entryPoints: ['components/MDXComponents.js'],
  outfile: '.next/check-mdx.cjs',
  bundle: true,
  platform: 'node',
  packages: 'external',
  jsx: 'automatic',
  loader: { '.js': 'jsx' },
})
const { MDXContent } = require('../.next/check-mdx.cjs')

for (const section of ['blog', 'case-studies']) {
  const paths = Object.keys(routes).filter((route) => route.startsWith(`/${section}/`))
  assert.ok(paths.length, `No built pages found for ${section}`)
  for (const route of paths) {
    const file = `.next/server/pages${route}`
    const { pageProps } = JSON.parse(readFileSync(`${file}.json`, 'utf8'))
    assert.ok(!('mdxSource' in pageProps.post), `${route} sends compiled MDX to the browser`)
    const body = renderToString(createElement(MDXContent, { post: pageProps.post }))
    const html = readFileSync(`${file}.html`, 'utf8')
    assert.ok(body && html.includes(body), `${route} does not match the pre-rendered article`)
  }
  console.log(`Checked ${paths.length} pages under /${section}.`)
}
