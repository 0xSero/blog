import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { ArrowRight, Sigil } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'

export default function FourZeroFour() {
  return (
    <>
      <PageSEO
        title={`Page not found | ${siteMetadata.title}`}
        description="This page does not exist."
      />
      <div className="page flex min-h-[60vh] flex-col items-center justify-center py-24 text-center">
        <Sigil size={56} className="text-accent" />
        <p className="eyebrow mt-8">Error 404</p>
        <h1 className="title-1 mt-4">Nothing is written here.</h1>
        <p className="lede mt-4 max-w-md">
          The page may have moved, or the link was mistyped. The writing and the videos are still
          where they belong.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/home" className="btn-primary">
            Go to the home page <ArrowRight size={15} />
          </Link>
          <Link href="/blog" className="btn-ghost">
            Read the writing
          </Link>
        </div>
      </div>
    </>
  )
}
