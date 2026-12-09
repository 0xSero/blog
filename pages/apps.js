import Link from '@/components/Link'
import AppMark from '@/components/AppMark'
import { PageSEO } from '@/components/SEO'
import SectionHeading from '@/components/SectionHeading'
import { ArrowRight, ArrowUpRight, GitHubLogo } from '@/components/icons'
import { apps, featured, shelf } from '@/data/apps'
import siteMetadata from '@/data/siteMetadata'

const Rings = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 800 800"
    className="pointer-events-none absolute -right-64 -top-40 h-[46rem] w-[46rem] text-accent opacity-[0.11] sm:-right-48"
    fill="none"
  >
    {[392, 340, 286, 230, 172, 112, 52].map((r, i) => (
      <circle
        key={r}
        cx="400"
        cy="400"
        r={r}
        stroke="currentColor"
        strokeWidth={i === 6 ? 1.4 : 0.8}
        strokeDasharray={i % 2 ? '2 7' : undefined}
        opacity={0.35 + i * 0.09}
      />
    ))}
    <circle cx="400" cy="400" r="7" fill="currentColor" />
  </svg>
)

const Chips = ({ tags }) => (
  <ul className="flex flex-wrap gap-2">
    {tags.map((tag) => (
      <li key={tag} className="chip">
        {tag}
      </li>
    ))}
  </ul>
)

const Facts = ({ facts }) => (
  <dl className="mt-9 grid grid-cols-3 gap-5 border-t border-ink/10 pt-6">
    {facts.map((fact) => (
      <div key={fact.label}>
        <dt className="eyebrow">{fact.label}</dt>
        <dd className="mt-1.5 font-mono text-[0.8125rem] text-ink">{fact.value}</dd>
      </div>
    ))}
  </dl>
)

const BiblePlate = () => (
  <div className="relative flex min-h-[21rem] items-center justify-center overflow-hidden rounded-lg border border-ink/10 bg-sunken px-5 py-10 sm:min-h-[26rem]">
    <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_75%_10%,rgb(235_64_52_/_0.13),transparent_60%)]" />
    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(10_9_8_/_0.55),transparent)]" />
    <div className="relative w-full max-w-[25rem] rotate-[-1.4deg] rounded-sm border border-[#d9d0bd] bg-[#f6f0e2] p-6 shadow-[0_30px_60px_-20px_rgb(0_0_0_/_0.85)] sm:p-8">
      <p className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-[#857b68]">
        Old Testament · Law
      </p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h4 className="font-serif text-[1.55rem] leading-none text-[#211d17]">Genesis</h4>
        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-[#857b68]">
          KJV
        </span>
      </div>
      <div className="mt-2 h-px w-10 bg-[#b2221c]" />
      <p className="mt-5 font-serif text-[0.98rem] leading-[1.55] text-[#3a3329]">
        <span className="float-left mr-2 mt-1 font-serif text-[3.1rem] leading-[0.72] text-[#b2221c]">
          1
        </span>
        In the beginning God created the heaven and the earth. And the earth was without form, and
        void; and darkness was upon the face of the deep.
      </p>
      <div className="mt-6 flex items-center justify-between border-t border-[#ded5c2] pt-3 font-mono text-[0.5625rem] uppercase tracking-[0.16em] text-[#857b68]">
        <span>1 / 4</span>
        <span>Page</span>
      </div>
    </div>
  </div>
)

const modelRows = [
  { name: 'Qwen4-35B-A3B', meta: 'EXL3 · 3.0 bpw', speed: '31.4 tok/s', load: 0.82 },
  { name: 'GLM-5.3-Flash', meta: 'EXL3 · 2.8 bpw', speed: '24.8 tok/s', load: 0.61 },
  { name: 'Llama-4-Scout', meta: 'GGUF · Q4_K_M', speed: '18.2 tok/s', load: 0.38 },
]

const LocalPlate = () => (
  <div className="relative flex min-h-[21rem] items-center justify-center overflow-hidden rounded-lg border border-ink/10 bg-sunken px-5 py-10 sm:min-h-[26rem]">
    <div className="absolute inset-0 bg-[radial-gradient(110%_90%_at_20%_0%,rgb(235_64_52_/_0.09),transparent_55%)]" />
    <div className="relative w-full max-w-[27rem] rotate-[0.8deg] overflow-hidden rounded-md border border-ink/15 bg-[#14120f] shadow-[0_30px_60px_-20px_rgb(0_0_0_/_0.85)]">
      <div className="flex items-center justify-between border-b border-ink/10 px-4 py-3">
        <span className="font-mono text-[0.5625rem] uppercase tracking-[0.18em] text-ink-faint">
          Local AI
        </span>
        <span className="flex items-center gap-2 font-mono text-[0.5625rem] uppercase tracking-[0.14em] text-positive">
          <span className="h-1.5 w-1.5 rounded-full bg-positive" />
          Running
        </span>
      </div>

      <ul className="divide-y divide-ink/5">
        {modelRows.map((row, i) => (
          <li key={row.name} className="px-4 py-3.5">
            <div className="flex items-baseline justify-between gap-4">
              <p className="font-serif text-[0.98rem] leading-none text-ink">{row.name}</p>
              <p className="font-mono text-[0.625rem] tabular-nums text-ink-soft">{row.speed}</p>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <p className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                {row.meta}
              </p>
              <div className="h-px flex-1 bg-ink/10">
                <div
                  className="h-px bg-accent/70"
                  style={{ width: `${Math.round(row.load * 100)}%` }}
                />
              </div>
              <span className="font-mono text-[0.5625rem] uppercase tracking-[0.12em] text-ink-faint">
                {i === 0 ? 'in use' : 'ready'}
              </span>
            </div>
          </li>
        ))}
      </ul>

      <div className="border-t border-ink/10 px-4 py-3 font-mono text-[0.625rem] text-ink-soft">
        <span className="text-accent">$</span> local-ai start qwen4-35b
        <span className="ml-2 inline-block h-3 w-[0.45rem] translate-y-[2px] bg-ink/70" />
      </div>
    </div>
  </div>
)

const Feature = ({ app, index, plate, flip = false }) => (
  <article className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
    <div className={`lg:col-span-5 ${flip ? 'lg:order-2 lg:col-start-8' : ''}`}>
      <p className="eyebrow flex items-center gap-3">
        <span className="tabular text-accent">{index}</span>
        <span>{app.kind}</span>
      </p>
      <h3 className="title-2 mt-4">{app.name}</h3>
      <p className="mt-4 font-serif text-xl leading-snug text-ink-soft">{app.tagline}</p>
      <p className="mt-4 max-w-md leading-relaxed text-ink-soft">{app.blurb}</p>
      <div className="mt-6">
        <Chips tags={app.tags} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link href={app.href} className="btn-primary">
          {app.action} <ArrowUpRight size={15} />
        </Link>
        {app.source && (
          <Link href={app.source} className="btn-ghost">
            Source <GitHubLogo size={15} />
          </Link>
        )}
      </div>
      {app.facts && <Facts facts={app.facts} />}
    </div>

    <div className={`lg:col-span-6 ${flip ? 'lg:order-1 lg:col-start-1' : 'lg:col-start-7'}`}>
      {plate}
    </div>
  </article>
)

const ShelfCard = ({ app, number }) => (
  <li className="group flex flex-col justify-between bg-bg p-6 transition-colors duration-200 ease-out-soft hover:bg-raised sm:p-7">
    <div className="flex items-start justify-between gap-6">
      <p className="eyebrow flex items-center gap-2">
        <span className="tabular text-accent">{number}</span>
        <span className="text-ink-faint">/</span>
        <span>{app.kind}</span>
      </p>
      <AppMark
        mark={app.mark}
        size={26}
        className="shrink-0 text-ink-faint transition-colors duration-200 group-hover:text-accent"
      />
    </div>

    <div className="mt-10">
      <h3 className="title-3">{app.name}</h3>
      <p className="mt-2.5 font-serif text-[1.05rem] leading-snug text-ink-soft">{app.tagline}</p>
      <p className="mt-3 text-[0.9rem] leading-relaxed text-ink-soft">{app.blurb}</p>
      <div className="mt-5">
        <Chips tags={app.tags} />
      </div>
    </div>

    <div className="mt-8 flex items-center justify-between gap-4 border-t border-ink/10 pt-4">
      <Link href={app.href} className="link-arrow">
        {app.action}
        <ArrowUpRight size={14} className="arrow" />
      </Link>
      <div className="flex items-center gap-4">
        {app.source && (
          <Link
            href={app.source}
            className="font-mono text-2xs uppercase tracking-label text-ink-faint transition-colors hover:text-ink"
          >
            Source
          </Link>
        )}
      </div>
    </div>
  </li>
)

export default function Apps() {
  return (
    <>
      <PageSEO
        title={`Apps | ${siteMetadata.title}`}
        description="The tools 0xSero builds and uses every day: the Bible for Omarchy, Local AI, Local Studio, the registry, Canvi, Sitegeist, Parchi and Litter."
      />

      <div className="page pt-top">
        <header className="relative">
          <div className="relative grid gap-14 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-7">
              <p className="eyebrow flex items-center gap-3">
                <span className="tabular text-accent">Apps</span>
                <span className="text-ink-faint">/ 08</span>
              </p>
              <h1 className="title-1 mt-6 max-w-2xl">
                The tools I <em className="font-normal italic text-accent">use</em> every day.
              </h1>
              <p className="lede mt-6 max-w-xl">
                Most of these started as something I needed for my own desk. They are open source,
                they run on hardware you own, and they are still here because other people now use
                them too.
              </p>
              <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
                <a href="#shelf" className="btn-primary">
                  Browse the shelf <ArrowRight size={15} />
                </a>
                <Link href={siteMetadata.github} className="link-arrow">
                  Everything on GitHub <ArrowUpRight size={15} className="arrow" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <ol className="border-t border-ink/10">
                {apps.map((app, i) => (
                  <li key={app.id}>
                    <Link
                      href={app.href}
                      className="group flex items-baseline gap-4 border-b border-ink/10 py-3 transition-colors hover:text-accent"
                    >
                      <span className="tabular w-5 shrink-0 font-mono text-2xs text-ink-faint">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="flex-1 font-serif text-[1.1rem] leading-tight text-ink transition-colors group-hover:text-accent">
                        {app.name}
                      </span>
                      <span className="hidden font-mono text-2xs uppercase tracking-label text-ink-faint sm:inline">
                        {app.kind}
                      </span>
                      <span
                        title={app.status}
                        className="ml-1 h-1 w-1 shrink-0 rounded-full bg-accent/70"
                      />
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </header>

        <section className="mt-section" aria-labelledby="apps-daily">
          <SectionHeading
            index="01"
            label="In daily use"
            title={<span id="apps-daily">Two that run the desk.</span>}
          >
            These get opened before anything else: one for the text I read every morning, one for
            the machine that runs the models.
          </SectionHeading>

          <div className="mt-14 space-y-20 sm:space-y-24">
            <Feature
              app={{
                ...featured[0],
                facts: [
                  { label: 'Canon', value: '97 books' },
                  { label: 'Translations', value: '10' },
                  { label: 'Runs on', value: 'Omarchy' },
                ],
              }}
              index="01"
              plate={<BiblePlate />}
            />
            <Feature
              app={{
                ...featured[1],
                facts: [
                  { label: 'Machines', value: 'Mac · Linux' },
                  { label: 'Engines', value: 'vLLM · EXL3 · CPU' },
                  { label: 'Interface', value: 'OpenAI API' },
                ],
              }}
              index="02"
              plate={<LocalPlate />}
              flip
            />
          </div>
        </section>

        <section className="mt-section" id="shelf" aria-labelledby="apps-shelf">
          <SectionHeading
            index="02"
            label="The shelf"
            title={<span id="apps-shelf">Everything else in the workshop.</span>}
            href={siteMetadata.github}
            linkLabel="More on GitHub"
          >
            Smaller tools, extensions and experiments, each one doing a single job properly.
          </SectionHeading>

          <ul className="mt-12 grid gap-px overflow-hidden rounded-lg border border-ink/10 bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
            {shelf.map((app, i) => (
              <ShelfCard key={app.id} app={app} number={String(i + 3).padStart(2, '0')} />
            ))}
          </ul>
        </section>

        <section className="mt-section" aria-labelledby="apps-open">
          <div className="relative overflow-hidden rounded-lg border border-ink/10 bg-raised px-7 py-12 sm:px-14 sm:py-16">
            <Rings />
            <div className="relative max-w-2xl">
              <p className="eyebrow">Open source, by default</p>
              <h2 id="apps-open" className="title-2 mt-4">
                Fork it, run it, tell me what breaks.
              </h2>
              <p className="mt-5 max-w-lg leading-relaxed text-ink-soft">
                Almost everything here is MIT or Apache-2.0. The point is not to keep the tools; it
                is to make the hardware you already own useful.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={siteMetadata.github} className="btn-primary">
                  GitHub <ArrowUpRight size={15} />
                </Link>
                <Link href="/work" className="btn-ghost">
                  The work behind them <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <div className="pb-section" />
      </div>
    </>
  )
}
