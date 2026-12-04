/* eslint-disable @next/next/no-img-element */
import { useState } from 'react'
import Link from '@/components/Link'
import { BlogSEO } from '@/components/SEO'
import Tag from '@/components/Tag'
import NewsletterForm from '@/components/NewsletterForm'
import siteMetadata from '@/data/siteMetadata'
import { formatCount, formatDate, isoDay } from '@/lib/format'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  LinkIcon,
  Reply,
  Repost,
  Views,
  XLogo,
} from '@/components/icons'

const CopyLink = ({ url }) => {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      setCopied(false)
    }
  }
  return (
    <button type="button" onClick={copy} className="btn-ghost">
      {copied ? <Check size={15} /> : <LinkIcon size={15} />}
      <span aria-live="polite">{copied ? 'Link copied' : 'Copy link'}</span>
    </button>
  )
}

const XStat = ({ icon: Icon, value, label }) =>
  value == null ? null : (
    <span className="inline-flex items-center gap-1.5">
      <Icon />
      <span className="tabular">{formatCount(value)}</span>
      <span className="sr-only">{label}</span>
    </span>
  )

const Neighbor = ({ post, direction }) => {
  if (!post) return <span className="hidden sm:block" />
  const next = direction === 'next'
  return (
    <Link
      href={`/blog/${post.slug}`}
      rel={next ? 'next' : 'prev'}
      className={`group block rounded-xl border border-ink/10 p-5 transition-colors hover:border-ink/30 ${
        next ? 'sm:text-right' : ''
      }`}
    >
      <span className={`eyebrow flex items-center gap-2 ${next ? 'sm:justify-end' : ''}`}>
        {!next && <ArrowLeft size={13} />}
        {next ? 'Newer' : 'Older'}
        {next && <ArrowRight size={13} />}
      </span>
      <span className="title-3 mt-2 block transition-colors group-hover:text-accent">
        {post.title}
      </span>
    </Link>
  )
}

export default function PostLayout({ frontMatter, authorDetails, next, prev, children }) {
  const {
    slug,
    date,
    title,
    tags,
    category,
    dek,
    cover,
    coverWidth,
    coverHeight,
    readingMinutes,
    xUrl,
  } = frontMatter
  const url = `${siteMetadata.siteUrl}/blog/${slug}`
  const author = (authorDetails && authorDetails[0]) || {}
  const hasXStats =
    xUrl && ['xViews', 'xLikes', 'xReposts', 'xReplies'].some((k) => frontMatter[k] != null)
  const shareUrl = `https://x.com/intent/post?text=${encodeURIComponent(
    `${title} by @${siteMetadata.handle}`
  )}&url=${encodeURIComponent(url)}`

  return (
    <>
      <BlogSEO url={url} authorDetails={authorDetails} {...frontMatter} />

      <article>
        <header className="page pt-top">
          <div className="mx-auto max-w-wide text-center">
            <Link href="/blog" className="link-arrow text-ink-soft">
              <ArrowLeft size={14} /> All writing
            </Link>
            <p className="eyebrow mt-8 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1">
              {category && <span className="text-accent">{category}</span>}
              {category && <span aria-hidden="true">/</span>}
              <time dateTime={isoDay(date)}>{formatDate(date)}</time>
              {readingMinutes ? (
                <>
                  <span aria-hidden="true">/</span>
                  <span>{readingMinutes} min read</span>
                </>
              ) : null}
            </p>
            <h1 className="post-title mx-auto mt-6 max-w-[24ch]">{title}</h1>
            {dek && (
              <p className="mx-auto mt-6 max-w-2xl whitespace-pre-line font-article text-lg leading-relaxed text-ink-soft sm:text-xl">
                {dek}
              </p>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 text-sm text-ink-soft">
              <span className="inline-flex items-center gap-2.5">
                <img
                  src="/static/images/x/avatars/0xsero.webp"
                  width={96}
                  height={96}
                  alt=""
                  className="h-7 w-7 rounded-full bg-sunken object-cover"
                />
                <span>
                  By{' '}
                  <Link
                    href="/about"
                    className="text-ink underline decoration-accent/70 underline-offset-4 hover:text-accent"
                  >
                    {author.name === 'Sero' || !author.name ? siteMetadata.handle : author.name}
                  </Link>
                </span>
              </span>
              {xUrl && (
                <a
                  href={xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 rounded-full border border-ink/15 px-3.5 py-1.5 text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <XLogo size={13} />
                    <span>First published on X</span>
                  </span>
                  {hasXStats && (
                    <span className="hidden items-center gap-3 border-l border-ink/15 pl-3 text-ink-faint sm:inline-flex">
                      <XStat icon={Views} value={frontMatter.xViews} label="views" />
                      <XStat icon={Heart} value={frontMatter.xLikes} label="likes" />
                      <XStat icon={Repost} value={frontMatter.xReposts} label="reposts" />
                      <XStat icon={Reply} value={frontMatter.xReplies} label="replies" />
                    </span>
                  )}
                </a>
              )}
            </div>
          </div>

          {cover && (
            <div className="frame mx-auto mt-10 max-w-page rounded-lg sm:mt-14">
              <img
                src={cover}
                width={coverWidth}
                height={coverHeight}
                alt=""
                fetchpriority="high"
                decoding="async"
                className="h-auto w-full"
              />
            </div>
          )}
        </header>

        <div className="page mt-10 sm:mt-14">
          <div className="essay mx-auto max-w-essay">{children}</div>

          <footer className="mx-auto mt-20 max-w-essay border-t border-ink/10 pt-4">
            {tags && tags.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-2">
                <span className="eyebrow mr-1">Filed under</span>
                {tags.map((tag) => (
                  <Tag key={tag} text={tag} />
                ))}
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={shareUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                <XLogo size={14} /> Share
              </a>
              <CopyLink url={url} />
              {xUrl && (
                <a href={xUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                  Discuss on X <ArrowUpRight size={14} />
                </a>
              )}
            </div>

            <div className="mt-12 rounded-xl border border-ink/[0.14] bg-raised p-6 sm:p-8">
              <p className="eyebrow">Newsletter</p>
              <p className="mt-2 font-serif text-2xl leading-snug text-ink">
                Get the next essay in your inbox.
              </p>
              <div className="mt-5">
                <NewsletterForm compact />
              </div>
            </div>
          </footer>

          {(prev || next) && (
            <nav
              className="mx-auto mt-12 grid max-w-wide gap-4 sm:grid-cols-2"
              aria-label="More writing"
            >
              <Neighbor post={prev} direction="prev" />
              <Neighbor post={next} direction="next" />
            </nav>
          )}
        </div>
      </article>
    </>
  )
}
