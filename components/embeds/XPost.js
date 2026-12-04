/* eslint-disable @next/next/no-img-element */
import { useState } from 'react'
import NextLink from 'next/link'
import { useEmbeds } from './EmbedContext'
import Lightbox from './Lightbox'
import { formatCount, formatDate, formatDuration, isoDay } from '@/lib/format'
import { ArrowUpRight, Heart, Play, Reply, Repost, Verified, Views, XLogo } from '../icons'

const external = { target: '_blank', rel: 'noopener noreferrer' }

/* ------------------------------------------------------------------ text */
const PostText = ({ segments, lang, className = '' }) => {
  if (!segments || !segments.length) return null
  return (
    <p
      lang={lang && lang !== 'zxx' && lang !== 'und' && lang !== 'qme' ? lang : undefined}
      dir="auto"
      className={`whitespace-pre-wrap break-words ${className}`}
    >
      {segments.map((seg, i) =>
        seg.t === 'text' ? (
          <span key={i}>{seg.v}</span>
        ) : (
          <a
            key={i}
            href={seg.href}
            {...external}
            className="text-accent underline-offset-2 hover:underline"
          >
            {seg.v}
          </a>
        )
      )}
    </p>
  )
}

/* ---------------------------------------------------------------- author */
const Avatar = ({ author, size }) => {
  const shape = author.business ? 'rounded-md' : 'rounded-full'
  const style = { width: size, height: size }
  if (!author.avatar) {
    return (
      <span
        aria-hidden="true"
        style={style}
        className={`flex shrink-0 items-center justify-center bg-sunken font-sans text-sm font-semibold text-ink-soft ${shape}`}
      >
        {(author.name || author.handle || '?').slice(0, 1).toUpperCase()}
      </span>
    )
  }
  return (
    <img
      src={author.avatar}
      width={96}
      height={96}
      alt=""
      loading="lazy"
      decoding="async"
      style={style}
      className={`shrink-0 bg-sunken object-cover ${shape}`}
    />
  )
}

const Badge = ({ author, size = 16 }) =>
  author.verified || author.business ? (
    <span
      className={author.business ? 'text-[#e2b719]' : 'text-[#1d9bf0]'}
      title="Verified account"
    >
      <Verified size={size} />
      <span className="sr-only">Verified account</span>
    </span>
  ) : null

/* ----------------------------------------------------------------- media */
const VideoPoster = ({ item, href, compact }) => (
  <a
    href={href}
    {...external}
    className="group relative block overflow-hidden bg-black"
    aria-label="Watch this video on X"
  >
    <img
      src={item.poster}
      width={item.width}
      height={item.height}
      alt={item.alt || ''}
      loading="lazy"
      decoding="async"
      className="block h-auto max-h-[32rem] w-full object-cover"
    />
    <span className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors group-hover:bg-black/40">
      <span
        className={`flex items-center justify-center rounded-full bg-white/95 text-black shadow-lg transition-transform duration-200 ease-out-soft group-hover:scale-105 ${
          compact ? 'h-11 w-11' : 'h-14 w-14'
        }`}
      >
        <Play size={compact ? 18 : 22} className="translate-x-[1px]" />
      </span>
    </span>
    <span className="absolute bottom-2 left-2 flex items-center gap-1.5 rounded bg-black/75 px-2 py-1 font-mono text-2xs text-white">
      {item.durationMs ? formatDuration(item.durationMs / 1000) : null}
      <span>Watch on X</span>
      <ArrowUpRight size={11} />
    </span>
  </a>
)

const Video = ({ item, href, compact }) => {
  if (!item.src) return <VideoPoster item={item} href={href} compact={compact} />
  const isGif = item.type === 'gif'
  return (
    <video
      className="block max-h-[36rem] w-full bg-black"
      style={{
        aspectRatio: item.width && item.height ? `${item.width} / ${item.height}` : undefined,
      }}
      poster={item.poster}
      preload={isGif ? 'metadata' : 'none'}
      controls={!isGif}
      autoPlay={isGif}
      loop={isGif}
      muted={isGif}
      playsInline
      aria-label={item.alt || (isGif ? 'Animated image from the post' : 'Video from the post')}
    >
      <source src={item.src} type="video/mp4" />
    </video>
  )
}

const Media = ({ media, href, compact }) => {
  const [zoom, setZoom] = useState(null)
  if (!media || !media.length) return null

  const photos = media.filter((m) => m.type === 'photo')
  const zoomable = photos.map((p) => ({ src: p.src, width: p.width, height: p.height, alt: p.alt }))
  const count = media.length

  const photoButton = (item, className, imgClassName, style) => (
    <button
      key={item.src}
      type="button"
      onClick={() => setZoom(photos.indexOf(item))}
      aria-label={item.alt ? `Enlarge image: ${item.alt}` : 'Enlarge image'}
      className={`relative block cursor-zoom-in overflow-hidden bg-sunken ${className}`}
      style={style}
    >
      <img
        src={item.src}
        width={item.width}
        height={item.height}
        alt={item.alt || ''}
        loading="lazy"
        decoding="async"
        className={imgClassName}
      />
    </button>
  )

  let body
  if (count === 1) {
    const item = media[0]
    if (item.type !== 'photo') {
      body = <Video item={item} href={href} compact={compact} />
    } else {
      // Show the whole image; only very tall ones are capped (and open full-size on click).
      const ratio = item.width / item.height
      const capped = ratio < 0.72
      body = photoButton(
        item,
        'w-full',
        capped ? 'absolute inset-0 h-full w-full object-cover object-top' : 'block h-auto w-full',
        capped ? { aspectRatio: compact ? '4 / 5' : '3 / 4' } : undefined
      )
    }
  } else {
    const cols = 'grid grid-cols-2 gap-0.5'
    const cell = 'absolute inset-0 h-full w-full object-cover'
    const tile = (item, extra = '', style) =>
      item.type === 'photo' ? (
        photoButton(item, `h-full w-full ${extra}`, cell, style)
      ) : (
        <div key={item.poster} className={`relative h-full w-full ${extra}`} style={style}>
          <Video item={item} href={href} compact />
        </div>
      )
    if (count === 2) {
      body = <div className={cols}>{media.map((m) => tile(m, '', { aspectRatio: '7 / 8' }))}</div>
    } else if (count === 3) {
      body = (
        <div className={cols} style={{ aspectRatio: '16 / 9' }}>
          {tile(media[0], 'row-span-2')}
          {tile(media[1])}
          {tile(media[2])}
        </div>
      )
    } else {
      body = (
        <div className={cols}>
          {media.slice(0, 4).map((m) => tile(m, '', { aspectRatio: '16 / 10' }))}
        </div>
      )
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-ink/10">
      {body}
      {zoom != null && zoom >= 0 && (
        <Lightbox images={zoomable} index={zoom} onClose={() => setZoom(null)} />
      )}
    </div>
  )
}

/* ----------------------------------------------------------- link + cards */
const SmartLink = ({ href, internal, className, children, ...rest }) =>
  internal ? (
    <NextLink href={href} className={className} {...rest}>
      {children}
    </NextLink>
  ) : (
    <a href={href} {...external} className={className} {...rest}>
      {children}
    </a>
  )

const LinkPreview = ({ card }) => {
  const image = card.image
  if (card.large && image) {
    return (
      <a
        href={card.href}
        {...external}
        className="group block overflow-hidden rounded-xl border border-ink/10 transition-colors hover:border-ink/30"
      >
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="block aspect-[1.91/1] w-full bg-sunken object-cover"
        />
        <span className="block border-t border-ink/10 px-3.5 py-3">
          <span className="block font-mono text-2xs uppercase tracking-label text-ink-faint">
            {card.domain}
          </span>
          <span className="mt-1 block text-[0.95rem] font-medium leading-snug text-ink group-hover:text-accent">
            {card.title}
          </span>
          {card.description && (
            <span className="mt-1 line-clamp-2 block text-sm leading-snug text-ink-soft">
              {card.description}
            </span>
          )}
        </span>
      </a>
    )
  }
  return (
    <a
      href={card.href}
      {...external}
      className="group flex overflow-hidden rounded-xl border border-ink/10 transition-colors hover:border-ink/30"
    >
      {image && (
        <img
          src={image.src}
          width={image.width}
          height={image.height}
          alt=""
          loading="lazy"
          decoding="async"
          className="block w-28 shrink-0 bg-sunken object-cover sm:w-36"
        />
      )}
      <span className="flex min-w-0 flex-col justify-center px-3.5 py-3">
        <span className="font-mono text-2xs uppercase tracking-label text-ink-faint">
          {card.domain}
        </span>
        <span className="mt-1 line-clamp-2 text-[0.95rem] font-medium leading-snug text-ink group-hover:text-accent">
          {card.title}
        </span>
        {card.description && (
          <span className="mt-1 line-clamp-2 text-sm leading-snug text-ink-soft">
            {card.description}
          </span>
        )}
      </span>
    </a>
  )
}

const ArticlePreview = ({ article }) => (
  <SmartLink
    href={article.href}
    internal={article.internal}
    className="group block overflow-hidden rounded-xl border border-ink/10 transition-colors hover:border-ink/30"
  >
    {article.cover && (
      <img
        src={article.cover.src}
        width={article.cover.width}
        height={article.cover.height}
        alt=""
        loading="lazy"
        decoding="async"
        className="block aspect-[5/2] w-full bg-sunken object-cover"
      />
    )}
    <span className="block border-t border-ink/10 px-3.5 py-3">
      <span className="block font-mono text-2xs uppercase tracking-label text-ink-faint">
        Article{article.internal ? ' · on this site' : ''}
      </span>
      <span className="mt-1 block text-[1.0625rem] font-semibold leading-snug text-ink group-hover:text-accent">
        {article.title}
      </span>
      {article.preview && (
        <span className="mt-1 line-clamp-2 block text-sm leading-snug text-ink-soft">
          {article.preview}
        </span>
      )}
    </span>
  </SmartLink>
)

/* ---------------------------------------------------------------- quoted */
const Quoted = ({ post }) => {
  if (post.unavailable) {
    return (
      <div className="rounded-xl border border-dashed border-ink/20 px-3.5 py-3 text-sm text-ink-faint">
        {post.reason || 'This post is unavailable.'}
      </div>
    )
  }
  return (
    <div className="overflow-hidden rounded-xl border border-ink/10">
      <div className="px-3.5 pb-3 pt-3">
        <a
          href={post.url}
          {...external}
          className="flex min-w-0 items-center gap-2 text-sm leading-tight"
          aria-label={`Quoted post by ${post.author.name} on X`}
        >
          <Avatar author={post.author} size={20} />
          <span className="truncate font-semibold text-ink">{post.author.name}</span>
          <Badge author={post.author} size={14} />
          <span className="truncate text-ink-faint">@{post.author.handle}</span>
          <span className="shrink-0 text-ink-faint" aria-hidden="true">
            ·
          </span>
          <time dateTime={isoDay(post.createdAt)} className="shrink-0 text-ink-faint">
            {formatDate(post.createdAt, 'short')}
          </time>
        </a>
        <PostText
          segments={post.text}
          lang={post.lang}
          className="mt-2 text-[0.9375rem] leading-normal text-ink"
        />
        {post.truncated && <ShowMore href={post.url} />}
      </div>
      {post.media && post.media.length > 0 && (
        <div className="px-3.5 pb-3.5">
          <Media media={post.media} href={post.url} compact />
        </div>
      )}
      {(post.card || post.article) && (
        <div className="px-3.5 pb-3.5">
          {post.article ? (
            <ArticlePreview article={post.article} />
          ) : (
            <LinkPreview card={post.card} />
          )}
        </div>
      )}
    </div>
  )
}

const ShowMore = ({ href }) => (
  <a
    href={href}
    {...external}
    className="mt-1 inline-flex items-center gap-1 text-[0.9375rem] text-accent hover:underline"
  >
    Show more on X <ArrowUpRight size={12} />
  </a>
)

/* ----------------------------------------------------------------- stats */
const Stat = ({ icon: Icon, value, label }) =>
  value == null ? null : (
    <span
      className="inline-flex items-center gap-1.5"
      title={`${value.toLocaleString('en-US')} ${label}`}
    >
      <Icon />
      <span className="tabular">{formatCount(value)}</span>
      <span className="sr-only">{label}</span>
    </span>
  )

/* ------------------------------------------------------------------ post */
const Unavailable = ({ post, id }) => (
  <figure className="embed">
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-ink/20 px-5 py-4 font-sans text-sm text-ink-faint">
      <span className="flex items-center gap-3">
        <XLogo size={16} />
        {(post && post.reason) || 'This post is no longer available.'}
      </span>
      <a
        href={(post && post.url) || `https://x.com/i/status/${id}`}
        {...external}
        className="inline-flex shrink-0 items-center gap-1 text-ink-soft hover:text-accent"
      >
        Open on X <ArrowUpRight size={12} />
      </a>
    </div>
  </figure>
)

const XPost = ({ id }) => {
  const { posts } = useEmbeds()
  const post = posts && posts[id]
  if (!post || post.unavailable) return <Unavailable post={post} id={id} />

  const { author, stats = {} } = post
  const hasStats = ['replies', 'reposts', 'likes', 'views'].some((k) => stats[k] != null)

  return (
    <figure className="embed xpost">
      <article
        className="mx-auto max-w-[36rem] rounded-2xl border border-ink/[0.14] bg-raised font-sans shadow-[0_1px_0_rgb(var(--shadow)/0.04),0_12px_32px_-18px_rgb(var(--shadow)/0.45)]"
        aria-label={`Post by ${author.name} on X`}
      >
        <header className="flex items-start gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
          <a href={`https://x.com/${author.handle}`} {...external} tabIndex={-1} aria-hidden="true">
            <Avatar author={author} size={44} />
          </a>
          <div className="min-w-0 flex-1 leading-tight">
            <a
              href={`https://x.com/${author.handle}`}
              {...external}
              className="group flex min-w-0 items-center gap-1"
            >
              <span className="truncate text-[0.9375rem] font-semibold text-ink group-hover:underline">
                {author.name}
              </span>
              <Badge author={author} />
            </a>
            <p className="mt-0.5 truncate text-sm text-ink-faint">@{author.handle}</p>
          </div>
          <a
            href={post.url}
            {...external}
            aria-label="View this post on X"
            className="-mr-1 -mt-1 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
          >
            <XLogo size={17} />
          </a>
        </header>

        <div className="space-y-3 px-4 pb-1 pt-3 sm:px-5">
          {post.text && post.text.length > 0 && (
            <div>
              <PostText
                segments={post.text}
                lang={post.lang}
                className="text-[1.0625rem] leading-[1.45] text-ink"
              />
              {post.truncated && <ShowMore href={post.url} />}
            </div>
          )}
          <Media media={post.media} href={post.url} />
          {post.article ? (
            <ArticlePreview article={post.article} />
          ) : post.card ? (
            <LinkPreview card={post.card} />
          ) : null}
          {post.quoted && <Quoted post={post.quoted} />}
        </div>

        <footer className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-ink/10 px-4 py-3 text-sm text-ink-faint sm:px-5">
          <a href={post.url} {...external} className="hover:text-ink hover:underline">
            <time dateTime={isoDay(post.createdAt)}>{formatDate(post.createdAt, 'short')}</time>
          </a>
          {hasStats && (
            <div className="flex items-center gap-4">
              <Stat icon={Reply} value={stats.replies} label="replies" />
              <Stat icon={Repost} value={stats.reposts} label="reposts" />
              <Stat icon={Heart} value={stats.likes} label="likes" />
              <Stat icon={Views} value={stats.views} label="views" />
            </div>
          )}
        </footer>
      </article>
    </figure>
  )
}

export default XPost
