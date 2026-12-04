import { useMemo, useState } from 'react'
import { FeaturePost, PostRow } from '@/components/PostCard'
import Pagination from '@/components/Pagination'
import { Search } from '@/components/icons'
import { yearOf } from '@/lib/format'

const matches = (post, query) => {
  if (!query) return true
  const haystack = [post.title, post.summary, post.category, ...(post.tags || [])]
    .join(' ')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word))
}

/**
 * The writing index: lead story, category filter, search, then posts by year.
 * `feature` shows the newest post large when nothing is being filtered.
 */
export default function ListLayout({
  posts,
  title,
  eyebrow = 'Writing',
  intro,
  feature = false,
  pagination,
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')

  const categories = useMemo(() => {
    const counts = {}
    for (const post of posts) {
      if (post.category) counts[post.category] = (counts[post.category] || 0) + 1
    }
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a])
  }, [posts])

  const filtered = useMemo(
    () =>
      posts.filter(
        (post) => (category === 'All' || post.category === category) && matches(post, query.trim())
      ),
    [posts, category, query]
  )

  const filtering = Boolean(query.trim()) || category !== 'All'
  const lead = feature && !filtering && filtered.length > 0 ? filtered[0] : null
  const rest = lead ? filtered.slice(1) : filtered

  const byYear = []
  for (const post of rest) {
    const year = yearOf(post.date) || 'Undated'
    const group = byYear[byYear.length - 1]
    if (group && group.year === year) group.posts.push(post)
    else byYear.push({ year, posts: [post] })
  }

  return (
    <div className="page pt-top">
      <header className="max-w-3xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="title-1 mt-5">{title}</h1>
        {intro && <p className="lede mt-6">{intro}</p>}
      </header>

      <div className="mt-14 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        {categories.length > 1 ? (
          <div className="no-scrollbar -mx-gutter flex gap-2 overflow-x-auto px-gutter md:mx-0 md:flex-wrap md:px-0">
            {['All', ...categories].map((name) => (
              <button
                key={name}
                type="button"
                className="chip shrink-0"
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
        ) : (
          <span />
        )}
        <div className="relative w-full md:w-72">
          <label htmlFor="post-search" className="sr-only">
            Search writing
          </label>
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint"
          />
          <input
            id="post-search"
            type="search"
            name="q"
            autoComplete="off"
            placeholder="Search writing"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="input py-2.5 pl-10 text-[0.9375rem]"
          />
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {filtering ? `${filtered.length} ${filtered.length === 1 ? 'result' : 'results'}` : ''}
      </p>

      {lead && (
        <div className="mt-14">
          <FeaturePost post={lead} eager />
        </div>
      )}

      {filtered.length === 0 && (
        <div className="py-20 text-center">
          <p className="font-serif text-2xl text-ink">Nothing matches that.</p>
          <p className="mt-2 text-ink-soft">Try a different word, or clear the filters.</p>
          <button
            type="button"
            className="btn-ghost mt-6"
            onClick={() => {
              setQuery('')
              setCategory('All')
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {byYear.map((group) => (
        <section key={group.year} className="mt-24" aria-label={`Published in ${group.year}`}>
          <div className="flex items-baseline gap-4 border-b border-ink/15 pb-5">
            <h2 className="tabular font-serif text-3xl leading-none text-ink">{group.year}</h2>
            <span className="eyebrow">
              {group.posts.length} {group.posts.length === 1 ? 'piece' : 'pieces'}
            </span>
          </div>
          {group.posts.map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </section>
      ))}

      {pagination && pagination.totalPages > 1 && !filtering && (
        <div className="mt-10">
          <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
        </div>
      )}
    </div>
  )
}
