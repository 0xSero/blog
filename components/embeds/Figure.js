import { useState } from 'react'
import Lightbox from './Lightbox'

/**
 * An image from an article: lazy-loaded, sized up front so the page never jumps,
 * and opened full-screen on click. Wide screenshots break out of the text column.
 */
const Figure = ({ src, width, height, alt = '', caption }) => {
  const [open, setOpen] = useState(false)
  const ratio = width && height ? width / height : 1.5
  const wide = ratio >= 1.25 && width >= 1100
  const tall = ratio < 0.9

  return (
    <figure className={`embed figure ${wide ? 'embed--wide' : ''}`}>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={alt ? `Enlarge image: ${alt}` : 'Enlarge image'}
        className="group relative mx-auto block cursor-zoom-in overflow-hidden rounded-lg bg-sunken shadow-[inset_0_0_0_1px_rgb(var(--ink)/0.1)]"
        style={tall ? { maxWidth: `min(100%, ${Math.round(ratio * 46)}rem)` } : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          width={width}
          height={height}
          alt={alt}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full rounded-lg"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-lg ring-1 ring-inset ring-ink/10 transition group-hover:ring-accent/60"
        />
      </button>
      {caption && (
        <figcaption className="mx-auto mt-2 max-w-essay text-center text-[0.875em] leading-snug text-ink/60">
          {caption}
        </figcaption>
      )}
      {open && <Lightbox images={[{ src, width, height, alt }]} onClose={() => setOpen(false)} />}
    </figure>
  )
}

export default Figure
