import { useMemo } from 'react'
import { getMDXComponent } from 'mdx-bundler/client'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { MDXComponents } from '@/components/MDXComponents'
import { EmbedProvider } from '@/components/embeds/EmbedContext'
import { ArrowLeft, ArrowRight } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import { getFiles, getFileBySlug, getAllFilesFrontMatter } from '@/lib/mdx'
import { formatDate, isoDay } from '@/lib/format'

export async function getStaticPaths() {
  const files = getFiles('case-studies')
  return {
    paths: files.map((file) => ({
      params: { slug: file.replace(/\.(mdx|md)/, '') },
    })),
    fallback: false,
  }
}

export async function getStaticProps({ params }) {
  const post = await getFileBySlug('case-studies', params.slug)
  const allCaseStudies = await getAllFilesFrontMatter('case-studies')
  const otherStudies = allCaseStudies
    .filter((cs) => cs.slug !== params.slug)
    .slice(0, 2)
    .map((cs) => ({
      slug: cs.slug,
      title: cs.title,
      summary: cs.summary || '',
      client: cs.client || '',
    }))

  return {
    props: {
      post,
      otherStudies,
    },
  }
}

// The page supplies its own frame, so the MDX "wrapper" layout is not used here.
const { wrapper, ...components } = MDXComponents

export default function CaseStudy({ post, otherStudies }) {
  const { mdxSource, frontMatter, embeds } = post
  const MDXContent = useMemo(() => getMDXComponent(mdxSource), [mdxSource])

  return (
    <>
      <PageSEO
        title={`${frontMatter.title} | ${siteMetadata.title}`}
        description={frontMatter.summary}
      />

      <article className="page pt-top">
        <header className="mx-auto max-w-wide">
          <Link href="/work#case-studies" className="link-arrow text-ink-soft">
            <ArrowLeft size={14} /> All work
          </Link>
          <p className="eyebrow mt-8 flex flex-wrap gap-x-2.5 gap-y-1">
            <span className="text-accent">Case study</span>
            {frontMatter.client && (
              <>
                <span aria-hidden="true">/</span>
                <span>{frontMatter.client}</span>
              </>
            )}
            {frontMatter.date && (
              <>
                <span aria-hidden="true">/</span>
                <time dateTime={isoDay(frontMatter.date)}>
                  {formatDate(frontMatter.date, 'month')}
                </time>
              </>
            )}
          </p>
          <h1 className="title-1 mt-5">{frontMatter.title}</h1>
          {frontMatter.summary && <p className="lede mt-6 max-w-2xl">{frontMatter.summary}</p>}

          {frontMatter.tags && frontMatter.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {frontMatter.tags.map((tag) => (
                <li key={tag} className="chip">
                  {tag}
                </li>
              ))}
            </ul>
          )}

          {frontMatter.metrics && frontMatter.metrics.length > 0 && (
            <dl className="mt-10 grid grid-cols-2 border-y border-ink/10 sm:grid-cols-3">
              {frontMatter.metrics.map((metric) => (
                <div
                  key={metric.label}
                  className="border-ink/10 py-6 pr-6 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:pl-6 sm:[&:nth-child(3n+1)]:border-l-0 sm:[&:nth-child(3n+1)]:pl-0"
                >
                  <dd className="font-serif text-2xl leading-tight text-ink sm:text-3xl">
                    {metric.value}
                  </dd>
                  <dt className="eyebrow mt-2">{metric.label}</dt>
                </div>
              ))}
            </dl>
          )}
        </header>

        <div className="essay mx-auto mt-12 max-w-essay">
          <EmbedProvider value={embeds}>
            <MDXContent components={components} />
          </EmbedProvider>
        </div>

        <footer className="mx-auto mt-16 max-w-wide">
          <div className="rounded-xl border border-ink/[0.14] bg-raised p-8 text-center sm:p-12">
            <h2 className="title-2">Have a project like this?</h2>
            <p className="mx-auto mt-3 max-w-lg text-ink-soft">
              Tell me what you are building and where it is stuck.
            </p>
            <Link href="/contact" className="btn-primary mt-6">
              Get in touch <ArrowRight size={15} />
            </Link>
          </div>

          {otherStudies.length > 0 && (
            <section className="mt-14" aria-labelledby="more-studies">
              <h2 id="more-studies" className="eyebrow">
                More case studies
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {otherStudies.map((study) => (
                  <Link
                    key={study.slug}
                    href={`/case-studies/${study.slug}`}
                    className="group block rounded-xl border border-ink/10 p-6 transition-colors hover:border-ink/30"
                  >
                    <p className="eyebrow">{study.client}</p>
                    <h3 className="title-3 mt-2 transition-colors group-hover:text-accent">
                      {study.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-ink-soft">
                      {study.summary}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </footer>
      </article>
    </>
  )
}
