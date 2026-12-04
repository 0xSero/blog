/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from 'react'
import { PageSEO } from '@/components/SEO'
import { VideoPlayer } from '@/components/embeds/YouTube'
import { ArrowUpRight, Play } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import music from '@/data/music'

// YouTube makes an unsaved playlist from a list of video ids.
const playAll = `https://www.youtube.com/watch_videos?video_ids=${music.map((s) => s.id).join(',')}`

export default function Music() {
  const playerRef = useRef(null)
  const [index, setIndex] = useState(0)
  // Once the visitor has pressed play, choosing another song starts it straight away.
  const [started, setStarted] = useState(false)
  const current = music[index]
  // The songs after the current one, so the player carries on down the list.
  const next = music
    .slice(index + 1)
    .map((s) => s.id)
    .join(',')

  const choose = (i) => {
    setIndex(i)
    setStarted(true)
    if (playerRef.current) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const top = playerRef.current.getBoundingClientRect().top
      if (top < 0 || top > window.innerHeight * 0.5) {
        playerRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
      }
    }
  }

  return (
    <>
      <PageSEO
        title={`Music | ${siteMetadata.title}`}
        description="The songs on repeat while the work gets done: Warpaint, Blonde Redhead, Jadu Heart, Radiohead and more."
      />

      <div className="page pt-top">
        <header className="max-w-3xl">
          <p className="eyebrow">Music</p>
          <h1 className="title-1 mt-4">What I listen to while I work.</h1>
          <p className="lede mt-5">
            The songs I keep coming back to, most played first. Press any of them to play it here;
            the player carries on down the list.
          </p>
        </header>

        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div ref={playerRef} className="min-w-0 scroll-mt-24 lg:col-span-7">
            <div className="lg:sticky lg:top-28">
              {started ? (
                <div className="relative aspect-video overflow-hidden rounded-xl bg-black">
                  <iframe
                    key={current.id}
                    className="absolute inset-0 h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${
                      current.id
                    }?autoplay=1&rel=0&modestbranding=1${next ? `&playlist=${next}` : ''}`}
                    title={`${current.artist}, ${current.title}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div onClickCapture={() => setStarted(true)}>
                  <VideoPlayer
                    id={current.id}
                    title={`${current.artist}, ${current.title}`}
                    poster={`https://i.ytimg.com/vi/${current.id}/hqdefault.jpg`}
                    eager
                  />
                </div>
              )}
              <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3">
                <p aria-live="polite">
                  <span className="title-3 block">{current.title}</span>
                  <span className="mt-1 block text-ink-soft">{current.artist}</span>
                </p>
                <a
                  href={playAll}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-ink-soft transition-colors hover:text-accent"
                >
                  Play all on YouTube <ArrowUpRight size={13} />
                </a>
              </div>
            </div>
          </div>

          <ol className="min-w-0 lg:col-span-5">
            {music.map((song, i) => {
              const active = i === index
              return (
                <li key={song.id} className="border-b border-ink/10 first:border-t">
                  <button
                    type="button"
                    onClick={() => choose(i)}
                    aria-current={active ? 'true' : undefined}
                    className="group flex w-full items-center gap-4 py-3 text-left"
                  >
                    <span
                      className={`tabular w-6 shrink-0 text-right font-mono text-xs ${
                        active ? 'text-accent' : 'text-ink-faint'
                      }`}
                    >
                      {active ? (
                        <Play size={12} className="ml-auto" />
                      ) : (
                        String(i + 1).padStart(2, '0')
                      )}
                    </span>
                    <img
                      src={`https://i.ytimg.com/vi/${song.id}/mqdefault.jpg`}
                      alt=""
                      width={64}
                      height={36}
                      loading="lazy"
                      decoding="async"
                      className="h-9 w-16 shrink-0 rounded object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block truncate font-medium transition-colors group-hover:text-accent ${
                          active ? 'text-accent' : 'text-ink'
                        }`}
                      >
                        {song.title}
                      </span>
                      <span className="block truncate text-sm text-ink-soft">{song.artist}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>
    </>
  )
}
