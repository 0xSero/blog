import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import SectionHeading from '@/components/SectionHeading'
import { ArrowRight, ArrowUpRight, GitHubLogo, Star } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import { collaborators, projects, testimonials } from '@/data/work'
import github from '@/data/github.json'
import huggingface from '@/data/huggingface.json'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import { formatCount, formatDate, formatNumber } from '@/lib/format'

export async function getStaticProps() {
  const studies = (await getAllFilesFrontMatter('case-studies')).map((s) => ({
    slug: s.slug,
    title: s.title,
    client: s.client || '',
    summary: s.summary || '',
    date: s.date,
    tags: s.tags || [],
  }))

  const list = projects.map((p) => {
    const repo = github.repos[p.repo] || {}
    return {
      ...p,
      stars: repo.stars || null,
      language: repo.language || '',
      href: p.homepage || repo.homepage || `https://github.com/${p.repo}`,
      source: `https://github.com/${p.repo}`,
    }
  })

  return {
    props: {
      projects: list,
      studies,
      github: { stars: github.totalStars, repos: github.repoCount, updated: github.updated },
      models: {
        count: huggingface.modelCount,
        likes: huggingface.totalLikes,
        url: huggingface.url,
        top: huggingface.top.slice(0, 8),
      },
    },
  }
}

export default function Work({ projects, studies, github, models }) {
  return (
    <>
      <PageSEO
        title={`Work | ${siteMetadata.title}`}
        description="Open-source tools, compressed models and client work from Sybil Solutions: local AI infrastructure built in the open."
      />

      <div className="page pt-top">
        <header className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow">Work</p>
            <h1 className="title-1 mt-4">Tools, models and the occasional client.</h1>
            <p className="lede mt-5 max-w-2xl">
              Almost everything I make is open source. The aim is always the same: put capable AI on
              machines people own, and make it easy enough that they actually use it.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-6 border-t border-ink/10 pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <div>
              <dd className="tabular font-serif text-3xl text-ink">{formatNumber(github.stars)}</dd>
              <dt className="eyebrow mt-1">GitHub stars</dt>
            </div>
            <div>
              <dd className="tabular font-serif text-3xl text-ink">{github.repos}</dd>
              <dt className="eyebrow mt-1">Public repos</dt>
            </div>
            <div>
              <dd className="tabular font-serif text-3xl text-ink">{models.count}</dd>
              <dt className="eyebrow mt-1">Open models</dt>
            </div>
          </dl>
        </header>

        {/* ------------------------------------------------- projects */}
        <section className="mt-section" aria-labelledby="work-projects">
          <SectionHeading
            index="01"
            label="Open source"
            title={<span id="work-projects">Projects</span>}
            href={siteMetadata.github}
            linkLabel="Everything on GitHub"
          >
            Star counts are read from GitHub, last on {formatDate(github.updated, 'short')}.
          </SectionHeading>

          <ul className="grid md:grid-cols-2 md:gap-x-12">
            {projects.map((project) => (
              <li key={project.repo} className="flex flex-col border-b border-ink/10 py-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow">
                      {project.kind}
                      {project.language ? ` / ${project.language}` : ''}
                    </p>
                    <h3 className="title-3 mt-1.5">
                      <a
                        href={project.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 transition-colors hover:text-accent"
                      >
                        {project.name}
                        <ArrowUpRight size={15} className="shrink-0 text-ink-faint" />
                      </a>
                    </h3>
                  </div>
                  {project.stars ? (
                    <p
                      className="tabular flex shrink-0 items-center gap-1.5 pt-1 font-mono text-sm text-ink-soft"
                      title={`${formatNumber(project.stars)} stars on GitHub`}
                    >
                      <Star className="text-accent" />
                      {formatNumber(project.stars)}
                      <span className="sr-only">stars on GitHub</span>
                    </p>
                  ) : null}
                </div>
                <p className="mt-2.5 flex-1 text-[0.9375rem] leading-relaxed text-ink-soft">
                  {project.blurb}
                </p>
                <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  <a
                    href={project.source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-ink-soft transition-colors hover:text-accent"
                  >
                    <GitHubLogo size={14} /> {project.repo}
                  </a>
                  {project.href !== project.source && (
                    <a
                      href={project.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ink-soft transition-colors hover:text-accent"
                    >
                      {project.href.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    </a>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* --------------------------------------------------- models */}
        <section className="mt-section" aria-labelledby="work-models">
          <SectionHeading
            index="02"
            label="Models"
            title={<span id="work-models">Compressed, quantized, runnable</span>}
            href={models.url}
            linkLabel={`All ${models.count} on Hugging Face`}
          >
            Frontier open-weight models pruned and quantized to fit real hardware.{' '}
            {formatNumber(models.likes)} likes across the collection.
          </SectionHeading>

          <ul className="mt-2 grid sm:grid-cols-2 sm:gap-x-12">
            {models.top.map((model) => (
              <li key={model.id} className="border-b border-ink/10">
                <a
                  href={`https://huggingface.co/${model.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 py-4"
                >
                  <span className="min-w-0 truncate font-mono text-sm text-ink transition-colors group-hover:text-accent">
                    {model.name}
                  </span>
                  <span className="tabular flex shrink-0 gap-4 font-mono text-xs text-ink-faint">
                    <span title="Likes on Hugging Face">♥ {formatCount(model.likes)}</span>
                    <span title="Downloads in the last 30 days">
                      ↓ {formatCount(model.downloads)}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* --------------------------------------------- case studies */}
        {studies.length > 0 && (
          <section
            className="mt-section scroll-mt-24"
            id="case-studies"
            aria-labelledby="work-studies"
          >
            <SectionHeading
              index="03"
              label="Case studies"
              title={<span id="work-studies">Selected work, written up</span>}
            >
              Client projects and open-source builds, with what was done and what came of it.
            </SectionHeading>

            <ul>
              {studies.map((study) => (
                <li key={study.slug}>
                  <Link
                    href={`/case-studies/${study.slug}`}
                    className="group grid gap-x-8 gap-y-2 border-b border-ink/10 py-7 md:grid-cols-12"
                  >
                    <p className="eyebrow md:col-span-3 md:pt-1.5">
                      {study.client}
                      <span className="mt-1 block text-ink-faint/80">
                        {formatDate(study.date, 'month')}
                      </span>
                    </p>
                    <div className="md:col-span-8">
                      <h3 className="title-3 transition-colors group-hover:text-accent">
                        {study.title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-[0.9375rem] leading-relaxed text-ink-soft">
                        {study.summary}
                      </p>
                    </div>
                    <span className="hidden items-start justify-end pt-2 text-ink-faint transition-colors group-hover:text-accent md:col-span-1 md:flex">
                      <ArrowRight size={18} className="arrow" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* --------------------------------------------- collaborators */}
        <section className="mt-section" aria-labelledby="work-with">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3">
                <span className="tabular text-accent">04</span> Worked with
              </p>
              <h2 id="work-with" className="title-2 mt-3">
                Teams and projects along the way
              </h2>
              <p className="mt-3 text-ink-soft">
                Clients, grant-givers and open-source projects I have built for or contributed to.
              </p>
            </div>
            <ul className="flex flex-wrap content-start gap-2.5 lg:col-span-8">
              {collaborators.map((c) => (
                <li key={c.name}>
                  <a
                    href={c.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex rounded-full border border-ink/15 px-4 py-2 text-sm text-ink-soft transition-colors hover:border-ink/40 hover:text-ink"
                  >
                    {c.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ---------------------------------------------- testimonials */}
        <section className="mt-section" aria-labelledby="work-words">
          <p className="eyebrow flex items-center gap-3">
            <span className="tabular text-accent">05</span>
            <span id="work-words">In their words</span>
          </p>
          <div className="mt-8 grid gap-x-12 gap-y-10 md:grid-cols-2">
            {testimonials.map((t) => (
              <figure key={t.author} className="border-l-2 border-accent/70 pl-6">
                <blockquote className="font-serif text-xl leading-relaxed text-ink">
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-4 text-sm text-ink-soft">
                  <span className="font-medium text-ink">{t.author}</span>
                  {t.role ? `, ${t.role}` : ''}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        {/* ------------------------------------------------------- cta */}
        <section className="mt-section rounded-xl border border-ink/[0.14] bg-raised p-8 text-center sm:p-14">
          <h2 className="title-2 mx-auto max-w-[20ch]">
            Building something that gives people control?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-soft">
            I take on a small number of projects, usually infrastructure that needs deep context and
            careful execution.
          </p>
          <Link href="/contact" className="btn-primary mt-7">
            Start a conversation <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </>
  )
}
