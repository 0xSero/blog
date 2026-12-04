import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useRouter } from 'next/router'
import Link from './Link'
import headerNavLinks from '@/data/headerNavLinks'
import siteMetadata from '@/data/siteMetadata'
import { Close, Menu } from './icons'

const MobileNav = () => {
  const [open, setOpen] = useState(false)
  const router = useRouter()
  const panelRef = useRef(null)
  const buttonRef = useRef(null)

  // Close on navigation and on Escape; lock page scroll while open.
  useEffect(() => {
    const close = () => setOpen(false)
    router.events.on('routeChangeStart', close)
    return () => router.events.off('routeChangeStart', close)
  }, [router.events])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current && buttonRef.current.focus()
      }
      if (e.key === 'Tab' && panelRef.current) {
        const items = panelRef.current.querySelectorAll('a[href], button')
        if (!items.length) return
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    const first = panelRef.current && panelRef.current.querySelector('button')
    first && first.focus()
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(true)}
      >
        <Menu />
      </button>

      {/* The header blurs what is behind it, which would trap a fixed panel inside it,
          so the menu is rendered at the end of <body> instead. */}
      {open &&
        createPortal(
          <div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-bg"
          >
            <div className="page flex h-16 shrink-0 items-center justify-between">
              <span className="eyebrow">Menu</span>
              <button
                type="button"
                className="-mr-2 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5"
                aria-label="Close menu"
                onClick={() => {
                  setOpen(false)
                  buttonRef.current && buttonRef.current.focus()
                }}
              >
                <Close />
              </button>
            </div>
            <nav className="page flex-1 pb-10 pt-6" aria-label="Mobile">
              <ul className="stagger">
                {[{ href: '/home', title: 'Home' }, ...headerNavLinks].map((link, i) => (
                  <li key={link.href} className="border-b border-ink/10">
                    <Link
                      href={link.href}
                      className="flex items-baseline justify-between py-4 font-serif text-[2rem] leading-tight text-ink"
                      onClick={() => setOpen(false)}
                    >
                      {link.title}
                      <span className="eyebrow tabular">{String(i).padStart(2, '0')}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-ink-soft">
                <Link href={siteMetadata.twitter}>X</Link>
                <Link href={siteMetadata.youtube}>YouTube</Link>
                <Link href={siteMetadata.github}>GitHub</Link>
                <Link href={siteMetadata.huggingface}>Hugging Face</Link>
                <Link href="/feed.xml">RSS</Link>
              </div>
            </nav>
          </div>,
          document.body
        )}
    </div>
  )
}

export default MobileNav
