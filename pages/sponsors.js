import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import SupporterLogo from '@/components/SupporterLogo'
import { ArrowRight, ArrowUpRight } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import supporters from '@/data/supporters'

export default function Sponsors() {
  const premier = supporters.filter((s) => s.premier)
  const others = supporters.filter((s) => !s.premier)

  return (
    <>
      <PageSEO
        title={`Supporters | ${siteMetadata.title}`}
        description="The companies and foundations whose grants, compute and tools make the open-source work at Sybil Solutions possible."
      />

      <div className="page pt-top">
        <header className="max-w-3xl">
          <p className="eyebrow">Supporters</p>
          <h1 className="title-1 mt-4">The work is free because of them.</h1>
          <p className="lede mt-5">
            Compressing a frontier model can take a rack of GPUs for a day. These are the people and
            companies who paid for that, with grants, compute and tools, and asked for nothing
            closed in return.
          </p>
        </header>

        {premier.map((s) => (
          <a
            key={s.name}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-12 block rounded-xl border border-accent/50 bg-raised p-8 transition-colors hover:border-accent sm:p-12"
          >
            <p className="eyebrow text-accent">Premier sponsor</p>
            <h2 className="title-1 mt-4 flex flex-wrap items-center gap-x-4 transition-colors group-hover:text-accent">
              {s.name}
              <ArrowUpRight
                size={26}
                className="text-ink-faint transition-colors group-hover:text-accent"
              />
            </h2>
            {s.description && <p className="lede mt-4 max-w-2xl">{s.description}.</p>}
          </a>
        ))}

        <ul className="mt-6 grid sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-3">
          {others.map((s) => (
            <li key={s.name} className="border-b border-ink/10">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group block py-7"
              >
                <span className="flex h-12 items-center text-ink transition-colors group-hover:text-accent">
                  <SupporterLogo supporter={s} size={44} />
                </span>
                <h2 className="title-3 mt-4 flex items-center gap-2 transition-colors group-hover:text-accent">
                  {s.name}
                  <ArrowUpRight
                    size={15}
                    className="text-ink-faint transition-colors group-hover:text-accent"
                  />
                </h2>
                {s.description && (
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
                    {s.description}
                  </p>
                )}
              </a>
            </li>
          ))}
        </ul>

        <section className="mt-section grid gap-8 rounded-xl border border-ink/[0.14] bg-raised p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-8">
            <h2 className="title-2">Back the next release.</h2>
            <p className="mt-3 max-w-xl text-ink-soft">
              Compute, hardware and funding all turn directly into open models and tools. If you
              want to help as a company, write to me. If you want to help as a person, the donate
              page is open.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
            <Link href="/contact" className="btn-primary">
              Become a supporter <ArrowRight size={15} />
            </Link>
            <Link href={siteMetadata.donate} className="btn-ghost">
              Donate <ArrowUpRight size={14} />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}
