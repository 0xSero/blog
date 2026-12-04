/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from 'react'
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { ArrowLeft, ArrowRight, Close } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import art from '@/data/art'

export default function Art() {
  const dialogRef = useRef(null)
  const [open, setOpen] = useState(null) // index of the piece shown large, or null
  const piece = open === null ? null : art[open]

  const show = (i) => {
    setOpen(i)
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
  }
  const step = (by) => setOpen((i) => (i + by + art.length) % art.length)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onClose = () => setOpen(null)
    const onKey = (e) => {
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    dialog.addEventListener('close', onClose)
    dialog.addEventListener('keydown', onKey)
    return () => {
      dialog.removeEventListener('close', onClose)
      dialog.removeEventListener('keydown', onKey)
    }
  }, [])

  return (
    <>
      <PageSEO
        title={`Art | ${siteMetadata.title}`}
        description="The paintings, engravings and drawings set in the essays: Doré, Blake, Rembrandt, Klimt, Friedrich, Escher and more."
      />

      <div className="page pt-top">
        <header className="max-w-3xl">
          <p className="eyebrow">Art</p>
          <h1 className="title-1 mt-4">The pictures that hold the words.</h1>
          <p className="lede mt-5">
            Every painting, engraving and drawing I have set in an essay, newest first. Open one to
            see it large and to find the essay it belongs to.
          </p>
        </header>

        <ul className="mt-12 gap-5 [column-fill:_balance] sm:columns-2 lg:columns-3 xl:columns-4">
          {art.map((a, i) => (
            <li key={a.src} className="mb-5 break-inside-avoid">
              <figure>
                <button
                  type="button"
                  onClick={() => show(i)}
                  aria-label={`View larger: ${a.caption || `from ${a.title}`}`}
                  className="group block w-full overflow-hidden rounded-lg bg-ink/5"
                >
                  <img
                    src={a.src}
                    alt={a.caption}
                    width={a.width}
                    height={a.height}
                    loading={i < 4 ? 'eager' : 'lazy'}
                    decoding="async"
                    className="h-auto w-full transition-transform duration-700 ease-out-soft group-hover:scale-[1.02]"
                  />
                </button>
                <figcaption className="mt-2.5 text-sm leading-snug">
                  {a.caption && <span className="block text-ink">{a.caption}</span>}
                  <Link
                    href={`/blog/${a.slug}`}
                    className="text-ink-faint transition-colors hover:text-accent"
                  >
                    {a.title}
                  </Link>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={piece ? piece.caption || piece.title : 'Artwork'}
        className="art-viewer"
        onClick={(e) => e.target === dialogRef.current && dialogRef.current.close()}
      >
        {piece && (
          <div className="flex h-full w-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
              <p className="tabular font-mono text-xs text-white/60">
                {String(open + 1).padStart(2, '0')} / {art.length}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current.close()}
                aria-label="Close"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10"
              >
                <Close size={20} />
              </button>
            </div>
            <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16">
              <img
                key={piece.src}
                src={piece.src}
                alt={piece.caption}
                width={piece.width}
                height={piece.height}
                className="max-h-full max-w-full object-contain"
              />
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous"
                className="absolute left-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 sm:inline-flex"
              >
                <ArrowLeft size={20} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next"
                className="absolute right-2 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition-colors hover:bg-white/10 sm:inline-flex"
              >
                <ArrowRight size={20} />
              </button>
            </div>
            <div className="flex items-end justify-between gap-4 px-4 pb-5 pt-4 sm:px-6">
              <p className="min-w-0 text-white">
                {piece.caption && <span className="block font-serif text-lg">{piece.caption}</span>}
                <Link
                  href={`/blog/${piece.slug}`}
                  className="text-sm text-white/60 underline-offset-4 transition-colors hover:text-white hover:underline"
                >
                  From “{piece.title}”
                </Link>
              </p>
              <div className="flex shrink-0 gap-1 sm:hidden">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label="Previous"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <ArrowLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label="Next"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10"
                >
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
