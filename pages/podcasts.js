import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { ArrowRight, ArrowUpRight } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'

export default function Podcasts() {
  return (
    <>
      <PageSEO
        title={`Podcast | ${siteMetadata.title}`}
        description="The Ethers Club podcast: conversations with builders about technology, business and life."
      />

      <div className="page pt-top">
        <header className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="eyebrow">Podcast</p>
            <h1 className="title-1 mt-4">Ethers Club</h1>
            <p className="lede mt-5">
              Long conversations with builders about technology, business and life. Press play
              below, or follow the show in your podcast app.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a
              href="https://podcast.ethers.club"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Open the show <ArrowUpRight size={14} />
            </a>
            <Link href="/videos" className="btn-ghost">
              Watch the videos <ArrowRight size={15} />
            </Link>
          </div>
        </header>

        <div className="mt-10 overflow-hidden rounded-xl border border-ink/[0.14] bg-white sm:mt-14">
          <iframe
            src="https://www.buzzsprout.com/1988715?client_source=large_player&iframe=true"
            loading="lazy"
            width="100%"
            height="375"
            frameBorder="0"
            scrolling="no"
            title="Ethers Club podcast episodes"
            className="block w-full"
          />
        </div>
      </div>
    </>
  )
}
