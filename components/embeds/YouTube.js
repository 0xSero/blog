/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import { useEmbeds } from './EmbedContext'
import { Play, YouTubeLogo } from '../icons'

/**
 * Click-to-play video. Only the thumbnail loads with the page; the player
 * (from youtube-nocookie.com) is added when the visitor presses play.
 *
 * Inside an article it reads its title and thumbnail from the build-time
 * previews; elsewhere pass `title` and `poster` directly.
 */
export const VideoPlayer = ({ id, title, poster, className = '', eager = false }) => {
  const [playing, setPlaying] = useState(false)
  const imgRef = useRef(null)
  const label = title || 'YouTube video'

  // Not every video has an HD thumbnail. YouTube answers a missing one with an
  // error or a 120px placeholder; either way, switch to the size that always exists.
  const showFallbackPoster = () => {
    const img = imgRef.current
    const fallback = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
    if (img && !img.src.endsWith('/hqdefault.jpg')) img.src = fallback
  }
  const checkPoster = () => {
    const img = imgRef.current
    if (img && img.complete && img.naturalWidth <= 120) showFallbackPoster()
  }
  // The image may finish loading before the page becomes interactive.
  useEffect(checkPoster)

  return (
    <div className={`relative aspect-video overflow-hidden rounded-xl bg-black ${className}`}>
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&modestbranding=1`}
          title={label}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${label}`}
          className="group absolute inset-0 block h-full w-full"
        >
          <img
            src={poster || `https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
            alt=""
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            ref={imgRef}
            onLoad={checkPoster}
            onError={showFallbackPoster}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-soft group-hover:scale-[1.02]"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-black/20" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-black shadow-xl transition-transform duration-200 ease-out-soft group-hover:scale-110 sm:h-[4.5rem] sm:w-[4.5rem]">
              <Play size={26} className="translate-x-[2px]" />
            </span>
          </span>
        </button>
      )}
    </div>
  )
}

const YouTube = ({ id }) => {
  const { links } = useEmbeds()
  const data = (links && links[`yt:${id}`]) || {}
  const url = data.url || `https://www.youtube.com/watch?v=${id}`

  return (
    <figure className="embed embed--wide">
      <VideoPlayer id={id} title={data.title} poster={data.image && data.image.src} />
      <figcaption className="mt-3 flex items-start justify-between gap-4 font-sans text-sm">
        <span className="min-w-0">
          {data.title && <span className="block font-medium text-ink">{data.title}</span>}
          {data.author && <span className="block text-ink-faint">{data.author}</span>}
        </span>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 text-ink-soft transition-colors hover:text-accent"
        >
          <YouTubeLogo size={16} />
          <span>Watch on YouTube</span>
        </a>
      </figcaption>
    </figure>
  )
}

export default YouTube
