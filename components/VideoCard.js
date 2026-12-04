/* eslint-disable @next/next/no-img-element */
import Link from 'next/link'
import { formatCount, formatDate, formatDuration, isoDay } from '@/lib/format'
import { Play } from './icons'

export const videoThumb = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

/**
 * A video tile. With `onSelect` it is a button that plays the video in the page's
 * player; without it, it links to the videos page with that video queued up.
 */
const VideoCard = ({ video, onSelect, active = false, heading = 'h3' }) => {
  // A heading is not allowed inside a button, so the selectable tile uses a span.
  const Heading = onSelect ? 'span' : heading
  const inner = (
    <>
      <span className={`frame block aspect-video ${active ? 'ring-2 ring-accent' : ''}`}>
        <img
          src={videoThumb(video.id)}
          alt=""
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/30">
          <span className="flex h-12 w-12 scale-90 items-center justify-center rounded-full bg-white/95 text-black opacity-0 shadow-lg transition duration-200 ease-out-soft group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            <Play size={18} className="translate-x-[1px]" />
          </span>
        </span>
        {video.duration ? (
          <span className="tabular absolute bottom-2 right-2 rounded bg-black/80 px-1.5 py-0.5 font-mono text-2xs text-white">
            {formatDuration(video.duration)}
          </span>
        ) : null}
        {active && (
          <span className="absolute left-2 top-2 rounded bg-accent px-1.5 py-0.5 font-mono text-2xs uppercase tracking-label text-bg">
            Playing
          </span>
        )}
      </span>
      <Heading className="mt-3 block line-clamp-2 text-left font-sans text-[0.9375rem] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
        {video.title}
      </Heading>
      <span className="eyebrow mt-1.5 flex flex-wrap gap-x-2.5 text-left">
        {video.published && (
          <time dateTime={isoDay(video.published)}>
            {formatDate(video.published, video.exact === false ? 'month' : 'short')}
          </time>
        )}
        {video.views ? <span>{formatCount(video.views)} views</span> : null}
      </span>
    </>
  )

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(video)}
        aria-label={`Play: ${video.title}`}
        aria-pressed={active}
        className="group block w-full text-left"
      >
        {inner}
      </button>
    )
  }
  return (
    <Link href={`/videos?v=${video.id}`} className="group block">
      {inner}
    </Link>
  )
}

export default VideoCard
