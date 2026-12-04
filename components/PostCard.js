/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { formatDate, isoDay } from '@/lib/format'
import { ArrowRight } from './icons'

const Meta = ({ post, className = '' }) => (
  <p className={`eyebrow flex flex-wrap items-center gap-x-2.5 gap-y-1 ${className}`}>
    {post.category && <span className="text-accent">{post.category}</span>}
    {post.category && <span aria-hidden="true">/</span>}
    <time dateTime={isoDay(post.date)}>{formatDate(post.date, 'short')}</time>
    {post.readingMinutes ? (
      <>
        <span aria-hidden="true">/</span>
        <span>{post.readingMinutes} min</span>
      </>
    ) : null}
  </p>
)

const Cover = ({ post, sizes = 'thumb', eager = false, className = '' }) => {
  const src = sizes === 'full' ? post.cover : post.coverThumb || post.cover
  if (!src) return null
  return (
    <span className={`frame block aspect-[5/2] ${className}`}>
      <img
        src={src}
        width={post.coverWidth || 1800}
        height={post.coverHeight || 720}
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.025]"
      />
    </span>
  )
}

/** Large lead story: wide cover, big title, summary. */
export const FeaturePost = ({ post, eager = false, heading: Heading = 'h2' }) => (
  <article>
    <Link href={`/blog/${post.slug}`} className="group block">
      <Cover post={post} sizes="full" eager={eager} />
      <div className="mt-9 grid gap-x-12 gap-y-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Meta post={post} />
          <Heading className="title-1 mt-3 transition-colors group-hover:text-accent">
            {post.title}
          </Heading>
        </div>
        <div className="lg:col-span-5 lg:pt-8">
          <p className="lede line-clamp-4">{post.dek || post.summary}</p>
          <span className="link-arrow mt-4">
            Read the essay <ArrowRight size={15} className="arrow" />
          </span>
        </div>
      </div>
    </Link>
  </article>
)

/** Card with cover on top, for grids. */
export const PostCard = ({ post, heading: Heading = 'h3' }) => (
  <article className="h-full">
    <Link href={`/blog/${post.slug}`} className="group flex h-full flex-col">
      {post.cover ? (
        <Cover post={post} />
      ) : (
        <span className="frame flex aspect-[5/2] items-end p-4">
          <span className="font-serif text-5xl leading-none text-ink/15" aria-hidden="true">
            {(post.title || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 1) || '§'}
          </span>
        </span>
      )}
      <Meta post={post} className="mt-6" />
      <Heading className="title-3 mt-3 transition-colors group-hover:text-accent">
        {post.title}
      </Heading>
      <p className="mt-3 line-clamp-2 text-[0.9375rem] leading-relaxed text-ink-soft">
        {post.summary}
      </p>
    </Link>
  </article>
)

/** One line in an index: date, title, summary, small cover. */
export const PostRow = ({ post, heading: Heading = 'h3' }) => (
  <article>
    <Link
      href={`/blog/${post.slug}`}
      className="group grid gap-x-12 gap-y-4 border-b border-ink/10 py-10 sm:grid-cols-12 sm:items-start"
    >
      <div className="sm:col-span-8 lg:col-span-9">
        <Meta post={post} />
        <Heading className="title-3 mt-3 transition-colors group-hover:text-accent">
          {post.title}
        </Heading>
        <p className="mt-3 line-clamp-2 max-w-xl text-[0.9375rem] leading-relaxed text-ink-soft">
          {post.summary}
        </p>
      </div>
      {post.cover && (
        <div className="sm:col-span-4 lg:col-span-3">
          <Cover post={post} />
        </div>
      )}
    </Link>
  </article>
)

export default PostCard
