import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import siteMetadata from '@/data/siteMetadata'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import { getAllTags } from '@/lib/tags'
import kebabCase from '@/lib/utils/kebabCase'

export async function getStaticProps() {
  const counts = await getAllTags('blog')
  // getAllTags keys are URL forms; recover the names as they were written.
  const posts = await getAllFilesFrontMatter('blog')
  const names = {}
  for (const post of posts) {
    for (const tag of post.tags || []) {
      const key = kebabCase(tag)
      if (!names[key]) names[key] = tag
    }
  }
  const tags = Object.keys(counts)
    .map((key) => ({ key, name: names[key] || key, count: counts[key] }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
  return { props: { tags } }
}

export default function Tags({ tags }) {
  const max = tags.length ? tags[0].count : 1

  return (
    <>
      <PageSEO
        title={`Topics | ${siteMetadata.title}`}
        description="Every topic covered in the writing on Sybil Solutions."
      />
      <div className="page pt-top">
        <header className="max-w-3xl">
          <p className="eyebrow">Writing</p>
          <h1 className="title-1 mt-4">Topics</h1>
          <p className="lede mt-5">
            {tags.length} topics across the writing. Bigger means written about more often.
          </p>
        </header>

        <ul className="mt-12 flex flex-wrap items-baseline gap-x-7 gap-y-4 border-t border-ink/10 pt-10">
          {tags.map((tag) => {
            const weight = tag.count / max
            const size = 1.05 + weight * 1.9
            return (
              <li key={tag.key}>
                <Link
                  href={`/tags/${tag.key}`}
                  className="group inline-flex items-baseline gap-1.5 font-serif leading-tight text-ink-soft transition-colors hover:text-accent"
                  style={{ fontSize: `${size.toFixed(2)}rem` }}
                >
                  {tag.name}
                  <sup className="tabular font-mono text-[0.6875rem] text-ink-faint group-hover:text-accent">
                    {tag.count}
                  </sup>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </>
  )
}
