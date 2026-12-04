import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowRight, Close } from '../icons'

/**
 * Full-screen image viewer.
 * `images` is [{ src, width, height, alt }]; `index` is the one to show first.
 */
const Lightbox = ({ images, index = 0, onClose }) => {
  const [current, setCurrent] = useState(index)
  const closeRef = useRef(null)
  const many = images.length > 1

  const step = useCallback(
    (delta) => setCurrent((c) => (c + delta + images.length) % images.length),
    [images.length]
  )

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const previousFocus = document.activeElement
    document.body.style.overflow = 'hidden'
    closeRef.current && closeRef.current.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      else if (many && e.key === 'ArrowRight') step(1)
      else if (many && e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'Tab') {
        // Keep focus inside the viewer.
        e.preventDefault()
        closeRef.current && closeRef.current.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKey)
      previousFocus && previousFocus.focus && previousFocus.focus()
    }
  }, [many, onClose, step])

  const image = images[current]
  if (!image || typeof document === 'undefined') return null

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={image.alt || 'Image viewer'}
      className="fixed inset-0 z-[70] flex animate-fade items-center justify-center bg-black/90 p-3 sm:p-8"
      onClick={onClose}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image.src}
        width={image.width}
        height={image.height}
        alt={image.alt || ''}
        className="max-h-full max-w-full cursor-zoom-out rounded object-contain"
        style={{ width: 'auto', height: 'auto' }}
      />

      <button
        ref={closeRef}
        type="button"
        aria-label="Close image"
        onClick={onClose}
        className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 sm:right-5 sm:top-5"
      >
        <Close />
      </button>

      {many && (
        <>
          <button
            type="button"
            aria-label="Previous image"
            onClick={(e) => {
              e.stopPropagation()
              step(-1)
            }}
            className="absolute left-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 sm:left-5"
          >
            <ArrowLeft size={18} />
          </button>
          <button
            type="button"
            aria-label="Next image"
            onClick={(e) => {
              e.stopPropagation()
              step(1)
            }}
            className="absolute right-3 top-1/2 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 sm:right-5"
          >
            <ArrowRight size={18} />
          </button>
          <p className="tabular absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 font-mono text-xs text-white">
            {current + 1} / {images.length}
          </p>
        </>
      )}
    </div>,
    document.body
  )
}

export default Lightbox
