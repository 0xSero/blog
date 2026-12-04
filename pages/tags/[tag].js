import { TagSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayout'
import generateRss from '@/lib/generate-rss'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import { forLists } from '@/lib/posts'
import { getAllTags } from '@/lib/tags'
import kebabCase from '@/lib/utils/kebabCase'
import fs from 'fs'
import path from 'path'

const root = process.cwd()

export async function getStaticPaths() {
  const tags = await getAllTags('blog')

  return {
    paths: Object.keys(tags).map((tag) => ({
      params: {
        tag,
      },
    })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const allPosts = await getAllFilesFrontMatter('blog')
  const filteredPosts = allPosts.filter(
    (post) => post.draft !== true && (post.tags || []).map((t) => kebabCase(t)).includes(params.tag)
  )
  // The tag as it was written in a post ("Local AI"), not its URL form ("local-ai").
  const label =
    filteredPosts.flatMap((p) => p.tags || []).find((t) => kebabCase(t) === params.tag) ||
    params.tag

  // rss
  if (filteredPosts.length > 0) {
    const rss = generateRss(filteredPosts, `tags/${params.tag}/feed.xml`)
    const rssPath = path.join(root, 'public', 'tags', params.tag)
    fs.mkdirSync(rssPath, { recursive: true })
    fs.writeFileSync(path.join(rssPath, 'feed.xml'), rss)
  }

  return { props: { posts: forLists(filteredPosts), tag: params.tag, label } }
}

export default function Tag({ posts, label }) {
  return (
    <>
      <TagSEO
        title={`${label} | ${siteMetadata.title}`}
        description={`Writing filed under ${label} on ${siteMetadata.title}`}
      />
      <ListLayout
        posts={posts}
        eyebrow="Topic"
        title={label}
        intro={`${posts.length} ${posts.length === 1 ? 'piece' : 'pieces'} filed under this topic.`}
      />
    </>
  )
}
