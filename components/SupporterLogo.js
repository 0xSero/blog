// A supporter's logo, drawn in the current text colour through a CSS mask, so it is
// white on the dark theme and dark on the light one and takes the hover colour too.
// Logos are sized to cover about the same area whatever their shape, so a long
// wordmark and a near-square mark look equally heavy. Without a logo, the name shows.
export default function SupporterLogo({ supporter, size = 48, className = '' }) {
  const { name, logo, aspect } = supporter
  if (!logo) return <span className={`font-serif text-2xl ${className}`}>{name}</span>
  const height = size / Math.sqrt(aspect)
  const url = `url(${logo})`
  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-block bg-current align-middle ${className}`}
      style={{
        width: `${(height * aspect).toFixed(1)}px`,
        height: `${height.toFixed(1)}px`,
        WebkitMaskImage: url,
        maskImage: url,
        WebkitMaskSize: 'contain',
        maskSize: 'contain',
        WebkitMaskRepeat: 'no-repeat',
        maskRepeat: 'no-repeat',
        WebkitMaskPosition: 'center',
        maskPosition: 'center',
      }}
    />
  )
}
