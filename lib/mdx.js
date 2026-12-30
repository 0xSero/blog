import { bundleMDX } from 'mdx-bundler'
import { getMDXComponent } from 'mdx-bundler/client'
import { Children, isValidElement } from 'react'
import { MDXComponents } from '@/components/MDXComponents'
import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'
import readingTime from 'reading-time'
import { visit } from 'unist-util-visit'
import getAllFilesRecursively from './utils/files'
// Remark packages
import remarkGfm from 'remark-gfm'
import remarkFootnotes from 'remark-footnotes'
import remarkMath from 'remark-math'
import remarkExtractFrontmatter from './remark-extract-frontmatter'
import remarkCodeTitles from './remark-code-title'
import remarkTocHeadings from './remark-toc-headings'
import remarkImgToJsx from './remark-img-to-jsx'
// Rehype packages
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeKatex from 'rehype-katex'
import rehypeCitation from 'rehype-citation'
import rehypePrismPlus from 'rehype-prism-plus'
import rehypePresetMinify from 'rehype-preset-minify'

const root = process.cwd()

// Run compiled MDX only during static generation. Page data contains text and
// [tag, props, ...children] tuples, never JavaScript for the browser to evaluate.
const componentNames = new Map(
  Object.entries(MDXComponents).map(([name, component]) => [component, name])
)

function serializeNode(node) {
  if (!isValidElement(node)) return node
  const tag = typeof node.type === 'string' ? node.type : componentNames.get(node.type)
  if (!tag) throw new Error('Register custom MDX components in MDXComponents before using them')
  const { children, ...props } = node.props
  return [tag, props, ...Children.toArray(children).map(serializeNode)]
}

export function getFiles(type) {
  const prefixPaths = path.join(root, 'data', type)
  const files = getAllFilesRecursively(prefixPaths)
  // Only want to return blog/path and ignore root, replace is needed to work on Windows
  return files.map((file) => file.slice(prefixPaths.length + 1).replace(/\\/g, '/'))
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))

/**
 * Collect the build-time data for every embed a document uses, so that
 * <XPost>, <LinkCard> and <YouTube> render without any request from the browser.
 */
export function collectEmbeds(source) {
  const posts = {}
  const links = {}
  for (const [, id] of source.matchAll(/<XPost\s+id="(\d+)"/g)) {
    const file = path.join(root, 'data', 'x-posts', `${id}.json`)
    if (fs.existsSync(file)) posts[id] = readJson(file)
  }
  const previewsFile = path.join(root, 'data', 'link-previews.json')
  const previews = fs.existsSync(previewsFile) ? readJson(previewsFile) : {}
  for (const [, url] of source.matchAll(/<LinkCard\s+url="([^"]+)"/g)) {
    if (previews[url]) links[url] = previews[url]
  }
  for (const [, id] of source.matchAll(/<YouTube\s+id="([^"]+)"/g)) {
    if (previews[`yt:${id}`]) links[`yt:${id}`] = previews[`yt:${id}`]
  }
  return { posts, links }
}

/** Minutes to read, from the prose rather than the compiled bundle. */
function minutesToRead(source) {
  const text = matter(source)
    .content.replace(/<[^>]+>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
  return Math.max(1, Math.round(readingTime(text).minutes))
}

export function formatSlug(slug) {
  return slug.replace(/\.(mdx|md)/, '')
}

export function dateSortDesc(a, b) {
  if (a > b) return -1
  if (a < b) return 1
  return 0
}

export async function getFileBySlug(type, slug) {
  const mdxPath = path.join(root, 'data', type, `${slug}.mdx`)
  const mdPath = path.join(root, 'data', type, `${slug}.md`)
  const source = fs.existsSync(mdxPath)
    ? fs.readFileSync(mdxPath, 'utf8')
    : fs.readFileSync(mdPath, 'utf8')

  // https://github.com/kentcdodds/mdx-bundler#nextjs-esbuild-enoent
  if (process.platform === 'win32') {
    process.env.ESBUILD_BINARY_PATH = path.join(root, 'node_modules', 'esbuild', 'esbuild.exe')
  } else {
    process.env.ESBUILD_BINARY_PATH = path.join(root, 'node_modules', 'esbuild', 'bin', 'esbuild')
  }

  let toc = []

  const { code, frontmatter } = await bundleMDX({
    source,
    // mdx imports can be automatically source from the components directory
    cwd: path.join(root, 'components'),
    xdmOptions(options, frontmatter) {
      // this is the recommended way to add custom remark/rehype plugins:
      // The syntax might look weird, but it protects you in case we add/remove
      // plugins in the future.
      options.remarkPlugins = [
        ...(options.remarkPlugins ?? []),
        remarkExtractFrontmatter,
        [remarkTocHeadings, { exportRef: toc }],
        remarkGfm,
        remarkCodeTitles,
        [remarkFootnotes, { inlineNotes: true }],
        remarkMath,
        remarkImgToJsx,
      ]
      options.rehypePlugins = [
        ...(options.rehypePlugins ?? []),
        rehypeSlug,
        rehypeAutolinkHeadings,
        rehypeKatex,
        [rehypeCitation, { path: path.join(root, 'data') }],
        [rehypePrismPlus, { ignoreMissing: true }],
        rehypePresetMinify,
      ]
      return options
    },
    esbuildOptions: (options) => {
      options.loader = {
        ...options.loader,
        '.js': 'jsx',
      }
      return options
    },
  })

  const Content = getMDXComponent(code)
  return {
    content: serializeNode(Content({ components: MDXComponents, toc, frontMatter: frontmatter })),
    toc,
    embeds: collectEmbeds(source),
    frontMatter: {
      readingTime: readingTime(code),
      readingMinutes: minutesToRead(source),
      slug: slug || null,
      fileName: fs.existsSync(mdxPath) ? `${slug}.mdx` : `${slug}.md`,
      ...frontmatter,
      date: frontmatter.date ? new Date(frontmatter.date).toISOString() : null,
    },
  }
}

export async function getAllFilesFrontMatter(folder) {
  const prefixPaths = path.join(root, 'data', folder)

  const files = getAllFilesRecursively(prefixPaths)

  const allFrontMatter = []

  files.forEach((file) => {
    // Replace is needed to work on Windows
    const fileName = file.slice(prefixPaths.length + 1).replace(/\\/g, '/')
    // Remove Unexpected File
    if (path.extname(fileName) !== '.md' && path.extname(fileName) !== '.mdx') {
      return
    }
    const source = fs.readFileSync(file, 'utf8')
    const { data: frontmatter } = matter(source)
    if (frontmatter.draft !== true && frontmatter.title) {
      allFrontMatter.push({
        readingMinutes: minutesToRead(source),
        ...frontmatter,
        slug: formatSlug(fileName),
        date: frontmatter.date ? new Date(frontmatter.date).toISOString() : null,
      })
    }
  })

  return allFrontMatter.sort((a, b) => dateSortDesc(a.date, b.date))
}
