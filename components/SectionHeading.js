import Link from './Link'
import { ArrowRight } from './icons'

/** Numbered section header with an optional "see all" link. */
const SectionHeading = ({ index, label, title, href, linkLabel, as: Tag = 'h2', children }) => (
  <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
    <div className="max-w-2xl">
      <p className="eyebrow flex items-center gap-3">
        {index && <span className="tabular text-accent">{index}</span>}
        <span>{label}</span>
      </p>
      <Tag className="title-2 mt-4">{title}</Tag>
      {children && <p className="mt-4 text-ink-soft">{children}</p>}
    </div>
    {href && (
      <Link href={href} className="link-arrow shrink-0">
        {linkLabel} <ArrowRight size={15} className="arrow" />
      </Link>
    )}
  </div>
)

export default SectionHeading
