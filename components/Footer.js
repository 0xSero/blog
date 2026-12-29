import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import { Sigil } from './icons'

const elsewhere = [
  { href: siteMetadata.twitter, title: 'X' },
  { href: siteMetadata.youtube, title: 'YouTube' },
  { href: siteMetadata.github, title: 'GitHub' },
  { href: siteMetadata.huggingface, title: 'Hugging Face' },
  { href: siteMetadata.linkedin, title: 'LinkedIn' },
  { href: siteMetadata.community, title: 'Local AI community' },
]

const more = [
  { href: '/sponsors', title: 'Supporters' },
  { href: '/podcasts', title: 'Podcast' },
  { href: '/tags', title: 'Topics' },
  { href: 'https://local.sybilsolutions.ai', title: 'Local AI Registry' },
  { href: siteMetadata.donate, title: 'Donate' },
  { href: '/feed.xml', title: 'RSS' },
]

const Column = ({ title, links }) => (
  <div>
    <h2 className="eyebrow">{title}</h2>
    <ul className="mt-6 space-y-3.5">
      {links.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            className="text-[0.9375rem] text-ink-soft transition-colors hover:text-ink"
          >
            {link.title}
          </Link>
        </li>
      ))}
    </ul>
  </div>
)

export default function Footer() {
  return (
    <footer className="mt-section border-t border-ink/10">
      <div className="page pb-12 pt-20 sm:pt-28">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link href="/home" className="inline-flex items-center gap-3 text-ink">
              <Sigil size={26} className="text-accent" />
              <span className="font-serif text-2xl leading-none">{siteMetadata.title}</span>
            </Link>
            <p className="mt-6 max-w-xs leading-relaxed text-ink-soft">
              Local AI research and open source by 0xSero. Free to read, watch and fork.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-14 sm:grid-cols-3 lg:col-span-7">
            <Column title="Site" links={headerNavLinks} />
            <Column title="Elsewhere" links={elsewhere} />
            <Column title="More" links={more} />
          </div>
        </div>

        <div className="mt-24 flex flex-col gap-4 text-sm text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {siteMetadata.title}. Words and code by{' '}
            <Link href={siteMetadata.twitter} className="text-ink-soft hover:text-ink">
              @{siteMetadata.handle}
            </Link>
            .
          </p>
          <Link href="/" className="text-ink-soft transition-colors hover:text-ink">
            Back to the entry screen
          </Link>
        </div>
        <p className="mt-4 text-xs text-ink-faint">
          Canary last updated <time dateTime="2026-12-29">29 December 2026</time>. Expected to
          update every month.
        </p>
      </div>
    </footer>
  )
}
