import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Link from './Link'
import Footer from './Footer'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import { Sigil } from './icons'

const isActive = (pathname, href) => {
  if (href === '/blog') return pathname.startsWith('/blog') || pathname.startsWith('/tags')
  if (href === '/work') return pathname.startsWith('/work') || pathname.startsWith('/case-studies')
  return pathname === href || pathname.startsWith(`${href}/`)
}

const LayoutWrapper = ({ children }) => {
  const { pathname } = useRouter()
  const [scrolled, setScrolled] = useState(false)

  // The header is bare at the top of a page and gains a backdrop once content scrolls under it.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div id="site" className="flex min-h-screen flex-col bg-bg">
      <a
        href="#content"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-sm font-medium text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header
        className={`sticky top-0 z-40 border-b transition-colors duration-300 ${
          scrolled ? 'border-ink/10 bg-bg/85 backdrop-blur-md' : 'border-transparent'
        }`}
      >
        <div className="page flex h-20 items-center justify-between">
          <Link
            href="/home"
            aria-label={`${siteMetadata.headerTitle}, home`}
            className="group -ml-1 flex items-center gap-2.5 rounded-full px-1 py-1 text-ink"
          >
            <Sigil
              size={24}
              className="text-accent transition-transform duration-700 ease-out-soft group-hover:rotate-90"
            />
            <span className="whitespace-nowrap font-serif text-[1.3rem] leading-none tracking-[-0.01em]">
              {siteMetadata.headerTitle}
            </span>
          </Link>

          <div className="flex items-center gap-1">
            <nav className="hidden md:block" aria-label="Main">
              <ul className="flex items-center">
                {headerNavLinks.map((link) => {
                  const active = isActive(pathname, link.href)
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        aria-current={active ? 'page' : undefined}
                        className={`relative block px-4 py-2 text-sm transition-colors ${
                          active ? 'text-ink' : 'text-ink-soft hover:text-ink'
                        }`}
                      >
                        {link.title}
                        {active && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-4 bottom-0 h-px bg-accent"
                          />
                        )}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
            <ThemeSwitch />
            <MobileNav />
          </div>
        </div>
      </header>

      <main id="content" tabIndex={-1} className="flex-1 focus:outline-none">
        {children}
      </main>

      <Footer />
    </div>
  )
}

export default LayoutWrapper
