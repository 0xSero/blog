export default function SectionContainer({ children, className = '' }) {
  return <div className={`page ${className}`}>{children}</div>
}
