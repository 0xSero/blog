import Link from 'next/link'
import kebabCase from '@/lib/utils/kebabCase'

const Tag = ({ text }) => (
  <Link href={`/tags/${kebabCase(text)}`} className="chip">
    {text}
  </Link>
)

const TagList = ({ tags, limit = 3 }) => {
  const shown = (tags || []).slice(0, limit)
  const remaining = (tags || []).length - shown.length
  return (
    <div className="flex flex-wrap items-center gap-2">
      {shown.map((tag) => (
        <Tag key={tag} text={tag} />
      ))}
      {remaining > 0 && <span className="eyebrow">+{remaining}</span>}
    </div>
  )
}

export default Tag
export { TagList }
