import { getAllFilesFrontMatter } from '@/lib/mdx'
import { forLists } from '@/lib/posts'
import siteMetadata from '@/data/siteMetadata'
import ListLayout from '@/layouts/ListLayout'
import { PageSEO } from '@/components/SEO'

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter('blog')
  return { props: { posts: forLists(posts) } }
}

export default function Blog({ posts }) {
  return (
    <>
      <PageSEO
        title={`Writing | ${siteMetadata.title}`}
        description="Essays and field notes by 0xSero on local AI, open source, faith and work."
      />
      <ListLayout
        posts={posts}
        title="Essays and field notes"
        intro="Long-form writing on local AI, open source, faith and work. The essays were first published on X and are kept here in full, with every image and every post they cite."
        feature
      />
    </>
  )
}
