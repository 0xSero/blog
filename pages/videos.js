import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import VideoCard from '@/components/VideoCard'
import { VideoPlayer } from '@/components/embeds/YouTube'
import { ArrowRight, ArrowUpRight, Search, YouTubeLogo } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import { bestThumbnail, getVideos, REVALIDATE_SECONDS } from '@/lib/youtube'
import { formatCount, formatDate, formatDuration, isoDay } from '@/lib/format'

const PAGE = 24

export async function getStaticProps() {
  const { channel, videos } = await getVideos()
  return {
    props: {
      channel,
      videos,
      latestPoster: videos[0] ? await bestThumbnail(videos[0].id) : null,
    },
    // Rebuilt in the background at most once an hour, so new uploads appear without a deploy.
    revalidate: REVALIDATE_SECONDS,
  }
}

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'long', label: 'Talks and deep dives', test: (v) => (v.duration || 0) >= 20 * 60 },
  { key: 'short', label: 'Under 20 minutes', test: (v) => v.duration > 0 && v.duration < 20 * 60 },
]

export default function Videos({ channel, videos, latestPoster }) {
  const router = useRouter()
  const playerRef = useRef(null)
  const [currentId, setCurrentId] = useState(videos[0] ? videos[0].id : null)
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('new')
  const [shown, setShown] = useState(PAGE)

  // /videos?v=<id> opens that video (used by the tiles on the home page).
  useEffect(() => {
    if (!router.isReady) return
    const id = typeof router.query.v === 'string' ? router.query.v : null
    if (id && videos.some((v) => v.id === id)) setCurrentId(id)
  }, [router.isReady, router.query.v, videos])

  const current = videos.find((v) => v.id === currentId) || videos[0]

  const list = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    const test = (FILTERS.find((f) => f.key === filter) || {}).test
    let out = videos.filter(
      (v) => (!test || test(v)) && words.every((w) => v.title.toLowerCase().includes(w))
    )
    if (sort === 'views') out = [...out].sort((a, b) => (b.views || 0) - (a.views || 0))
    return out
  }, [videos, query, filter, sort])

  const select = (video) => {
    setCurrentId(video.id)
    router.replace({ pathname: '/videos', query: { v: video.id } }, undefined, {
      shallow: true,
      scroll: false,
    })
    if (playerRef.current) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      playerRef.current.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
  }

  if (!current) {
    return (
      <div className="page py-24 text-center">
        <h1 className="title-1">Videos</h1>
        <p className="lede mt-4">
          The video list could not be loaded.{' '}
          <a className="underline" href={siteMetadata.youtube}>
            Watch on YouTube
          </a>
          .
        </p>
      </div>
    )
  }

  const visible = list.slice(0, shown)

  return (
    <>
      <PageSEO
        title={`Videos | ${siteMetadata.title}`}
        description={`Talks, build logs and benchmarks from the ${channel.title} YouTube channel: local AI, open models and the hardware to run them.`}
      />

      <div className="page pt-top">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow">Videos</p>
            <h1 className="title-1 mt-4">From the channel</h1>
            <p className="lede mt-5">
              Talks, build logs and benchmarks on running AI yourself. This page follows the YouTube
              channel, so new uploads show up here on their own.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-x-6 gap-y-3">
            <p className="eyebrow">
              <span className="tabular text-ink">{formatCount(channel.subscribers)}</span>{' '}
              subscribers <span aria-hidden="true">/</span>{' '}
              <span className="tabular text-ink">{videos.length}</span> videos
            </p>
            <a
              href={`${channel.url}?sub_confirmation=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              <YouTubeLogo size={17} /> Subscribe
            </a>
          </div>
        </header>

        {/* ---------------------------------------------------- player */}
        <section ref={playerRef} className="mt-10 scroll-mt-24 sm:mt-14" aria-label="Now playing">
          {/* The key remounts the player, so picking another video stops the last one. */}
          <VideoPlayer
            key={current.id}
            id={current.id}
            title={current.title}
            poster={
              current.id === videos[0].id && latestPoster
                ? latestPoster
                : `https://i.ytimg.com/vi/${current.id}/maxresdefault.jpg`
            }
            eager
          />
          <div className="mt-6 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow flex flex-wrap gap-x-2.5 gap-y-1">
                {current.id === videos[0].id && <span className="text-accent">Newest</span>}
                {current.published && (
                  <time dateTime={isoDay(current.published)}>
                    {formatDate(current.published, current.exact === false ? 'month' : 'long')}
                  </time>
                )}
                {current.duration ? <span>{formatDuration(current.duration)}</span> : null}
                {current.views ? <span>{formatCount(current.views)} views</span> : null}
              </p>
              <h2 className="title-2 mt-3">{current.title}</h2>
            </div>
            <a
              href={`https://www.youtube.com/watch?v=${current.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost shrink-0"
            >
              Open on YouTube <ArrowUpRight size={14} />
            </a>
          </div>
        </section>

        {/* --------------------------------------------------- archive */}
        <section className="mt-section" aria-labelledby="all-videos">
          <div className="flex flex-col gap-4 border-b border-ink/10 pb-5 lg:flex-row lg:items-end lg:justify-between">
            <h2 id="all-videos" className="title-2">
              All videos
            </h2>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="no-scrollbar -mx-gutter flex gap-2 overflow-x-auto px-gutter md:mx-0 md:px-0">
                {FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className="chip shrink-0"
                    aria-pressed={filter === f.key}
                    onClick={() => {
                      setFilter(f.key)
                      setShown(PAGE)
                    }}
                  >
                    {f.label}
                  </button>
                ))}
                <button
                  type="button"
                  className="chip shrink-0"
                  aria-pressed={sort === 'views'}
                  onClick={() => setSort(sort === 'views' ? 'new' : 'views')}
                >
                  Most watched
                </button>
              </div>
              <div className="relative w-full md:w-64">
                <label htmlFor="video-search" className="sr-only">
                  Search videos
                </label>
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
                />
                <input
                  id="video-search"
                  type="search"
                  name="q"
                  autoComplete="off"
                  placeholder="Search videos"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setShown(PAGE)
                  }}
                  className="input py-2.5 pl-10 text-[0.9375rem]"
                />
              </div>
            </div>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {list.length} {list.length === 1 ? 'video' : 'videos'}
          </p>

          {list.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif text-2xl text-ink">No videos match that.</p>
              <button
                type="button"
                className="btn-ghost mt-6"
                onClick={() => {
                  setQuery('')
                  setFilter('all')
                }}
              >
                Clear filters
              </button>
            </div>
          ) : (
            <ul className="mt-10 grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
              {visible.map((video) => (
                <li key={video.id}>
                  <VideoCard video={video} onSelect={select} active={video.id === current.id} />
                </li>
              ))}
            </ul>
          )}

          {shown < list.length && (
            <div className="mt-12 flex justify-center">
              <button type="button" className="btn-ghost" onClick={() => setShown(shown + PAGE)}>
                Show more{' '}
                <span className="tabular text-ink-faint">({list.length - shown} left)</span>
              </button>
            </div>
          )}
        </section>

        {/* --------------------------------------------------- podcast */}
        <section className="mt-section grid gap-6 rounded-xl border border-ink/[0.14] bg-raised p-6 sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <p className="eyebrow">Audio</p>
            <h2 className="title-2 mt-3">Prefer to listen?</h2>
            <p className="mt-3 max-w-xl text-ink-soft">
              The Ethers Club podcast: long conversations with builders about technology, business
              and life.
            </p>
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <Link href="/podcasts" className="btn-ghost">
              Go to the podcast <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
