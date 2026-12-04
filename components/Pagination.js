import Link from '@/components/Link'
import { ArrowLeft, ArrowRight } from './icons'

export default function Pagination({ totalPages, currentPage }) {
  const current = parseInt(currentPage, 10)
  const total = parseInt(totalPages, 10)
  const hasPrev = current > 1
  const hasNext = current < total
  const href = (n) => (n === 1 ? '/blog' : `/blog/page/${n}`)

  return (
    <nav
      className="flex items-center justify-between border-t border-ink/10 pt-6"
      aria-label="Pages"
    >
      {hasPrev ? (
        <Link href={href(current - 1)} rel="prev" className="link-arrow">
          <ArrowLeft size={15} /> Newer
        </Link>
      ) : (
        <span />
      )}
      <span className="eyebrow tabular">
        {current} / {total}
      </span>
      {hasNext ? (
        <Link href={href(current + 1)} rel="next" className="link-arrow">
          Older <ArrowRight size={15} className="arrow" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  )
}
