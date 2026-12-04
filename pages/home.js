/* eslint-disable @next/next/no-img-element */
import Link from '@/components/Link'
import SupporterLogo from '@/components/SupporterLogo'
import { PageSEO } from '@/components/SEO'
import SectionHeading from '@/components/SectionHeading'
import { FeaturePost, PostCard } from '@/components/PostCard'
import VideoCard from '@/components/VideoCard'
import { VideoPlayer } from '@/components/embeds/YouTube'
import NewsletterForm from '@/components/NewsletterForm'
import { ArrowRight, ArrowUpRight, Heart, Star } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import supporters from '@/data/supporters'
import { projects } from '@/data/work'
import github from '@/data/github.json'
import huggingface from '@/data/huggingface.json'
import { getAllFilesFrontMatter } from '@/lib/mdx'
import { forLists } from '@/lib/posts'
import { bestThumbnail, getVideos, REVALIDATE_SECONDS } from '@/lib/youtube'
import { formatCount, formatDate, formatNumber, isoDay } from '@/lib/format'

export async function getStaticProps() {
  const posts = await getAllFilesFrontMatter('blog')
  const { channel, videos } = await getVideos()

  // Lead with the newest piece that has cover art.
  const leadIndex = Math.max(
    0,
    posts.findIndex((p) => p.cover)
  )
  const lead = posts[leadIndex]
  const rest = posts.filter((_, i) => i !== leadIndex).slice(0, 3)

  const featuredProjects = projects.slice(0, 4).map((p) => {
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
      lead: forLists([lead])[0],
      posts: forLists(rest),
      postCount: posts.length,
      videos: videos.slice(0, 4),
      latestPoster: videos[0] ? await bestThumbnail(videos[0].id) : null,
      videoCount: videos.length,
      projects: featuredProjects,
      models: { count: huggingface.modelCount, top: huggingface.top.slice(0, 6) },
      stats: {
        xFollowers: siteMetadata.stats.xFollowers,
        subscribers: channel.subscribers,
        stars: github.totalStars,
        repos: github.repoCount,
        models: huggingface.modelCount,
        community: siteMetadata.stats.communityMembers,
      },
    },
    revalidate: REVALIDATE_SECONDS,
  }
}

const Rings = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 800 800"
    className="pointer-events-none absolute -right-[24rem] -top-48 h-[60rem] w-[60rem] text-accent opacity-[0.14] sm:-right-72 lg:-right-48"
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

const Stat = ({ value, label, href }) => (
  <div>
    <dt className="eyebrow">{label}</dt>
    <dd className="mt-2">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="tabular font-serif text-3xl leading-none text-ink transition-colors hover:text-accent"
      >
        {value}
      </a>
    </dd>
  </div>
)

export default function Home({
  lead,
  posts,
  postCount,
  videos,
  latestPoster,
  videoCount,
  projects,
  models,
  stats,
}) {
  const [latestVideo, ...moreVideos] = videos

  return (
    <>
      <PageSEO title={`Home | ${siteMetadata.title}`} description={siteMetadata.description} />

      {/* ------------------------------------------------------------ hero */}
      <section className="relative overflow-hidden">
        <Rings />
        <div className="page relative pb-section pt-top">
          <div className="stagger max-w-3xl">
            <p className="eyebrow">Local AI research and open source, by 0xSero</p>
            <h1 className="display mt-10">
              Open source <em className="font-normal italic text-accent">must</em> win.
            </h1>
            <p className="lede mt-10 max-w-xl">
              I shrink frontier models until they run on hardware you can own, build the tools to
              serve them, and write about what this technology is doing to us.
            </p>
            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href="/blog/open-source-must-win" className="btn-primary">
                Read the mission <ArrowRight size={15} />
              </Link>
              <Link href="/videos" className="link-arrow">
                Watch the videos <ArrowRight size={15} className="arrow" />
              </Link>
            </div>
          </div>

          <dl className="mt-section grid grid-cols-2 gap-x-10 gap-y-10 sm:flex sm:flex-wrap sm:gap-x-20">
            <Stat
              value={formatCount(stats.xFollowers)}
              label="Followers on X"
              href={siteMetadata.twitter}
            />
            <Stat
              value={formatCount(stats.subscribers)}
              label="YouTube subscribers"
              href={siteMetadata.youtube}
            />
            <Stat
              value={formatNumber(stats.stars)}
              label="GitHub stars"
              href={siteMetadata.github}
            />
            <Stat
              value={formatNumber(stats.models)}
              label="Open models"
              href={siteMetadata.huggingface}
            />
          </dl>
        </div>
      </section>

      {/* ------------------------------------------------------------ work */}
      <section className="page" aria-labelledby="home-work">
        <SectionHeading
          index="01"
          label="Open source"
          title={<span id="home-work">Tools for running AI yourself</span>}
          href="/work"
          linkLabel="All projects"
        />

        <ul className="mt-10 grid lg:grid-cols-2 lg:gap-x-20">
          {projects.map((project) => (
            <li key={project.repo} className="border-b border-ink/10">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full gap-6 py-10"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="title-3 flex items-center gap-2 transition-colors group-hover:text-accent">
                    {project.name}
                    <ArrowUpRight
                      size={15}
                      className="shrink-0 text-ink-faint transition-colors group-hover:text-accent"
                    />
                  </h3>
                  <p className="mt-3 max-w-md text-[0.9375rem] leading-relaxed text-ink-soft">
                    {project.blurb}
                  </p>
                </div>
                {project.stars ? (
                  <p
                    className="tabular flex h-fit shrink-0 items-center gap-1.5 pt-1.5 font-mono text-sm text-ink-soft"
                    title={`${formatNumber(project.stars)} stars on GitHub`}
                  >
                    <Star className="text-accent" />
                    {formatNumber(project.stars)}
                    <span className="sr-only">stars on GitHub</span>
                  </p>
                ) : null}
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* --------------------------------------------------------- writing */}
      <section className="page mt-section" aria-labelledby="home-writing">
        <SectionHeading
          index="02"
          label="Writing"
          title={<span id="home-writing">Essays and field notes</span>}
          href="/blog"
          linkLabel={`All ${postCount} pieces`}
        />

        <div className="mt-16">
          <FeaturePost post={lead} eager />
        </div>

        <div className="mt-24 grid gap-x-12 gap-y-20 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------- videos */}
      {latestVideo && (
        <section className="page mt-section" aria-labelledby="home-videos">
          <SectionHeading
            index="03"
            label="Videos"
            title={<span id="home-videos">Latest from the channel</span>}
            href="/videos"
            linkLabel={`All ${videoCount} videos`}
          />

          <div className="mt-16">
            <VideoPlayer id={latestVideo.id} title={latestVideo.title} poster={latestPoster} />
            <p className="eyebrow mt-8">
              <span className="text-accent">Newest</span>
              {latestVideo.published && (
                <>
                  <span aria-hidden="true"> / </span>
                  <time dateTime={isoDay(latestVideo.published)}>
                    {formatDate(latestVideo.published, 'short')}
                  </time>
                </>
              )}
            </p>
            <h3 className="title-2 mt-3 max-w-3xl">{latestVideo.title}</h3>
          </div>

          <div className="mt-24 grid gap-x-12 gap-y-16 sm:grid-cols-3">
            {moreVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        </section>
      )}

      {/* ---------------------------------------------------------- models */}
      <section className="page mt-section" aria-labelledby="home-models">
        <SectionHeading
          index="04"
          label="Hugging Face"
          title={<span id="home-models">Open models you can run</span>}
          href={siteMetadata.huggingface}
          linkLabel={`All ${models.count} models`}
        />

        <ul className="mt-10 grid lg:grid-cols-2 lg:gap-x-20">
          {models.top.map((model) => (
            <li key={model.id} className="border-b border-ink/10">
              <a
                href={`https://huggingface.co/${model.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-full items-baseline gap-6 py-8"
              >
                <h3 className="title-3 flex min-w-0 flex-1 items-center gap-2 transition-colors group-hover:text-accent">
                  <span className="truncate">{model.name}</span>
                  <ArrowUpRight
                    size={15}
                    className="shrink-0 text-ink-faint transition-colors group-hover:text-accent"
                  />
                </h3>
                <p className="tabular flex shrink-0 items-center gap-1.5 font-mono text-sm text-ink-soft">
                  <Heart className="text-accent" />
                  {formatNumber(model.likes)}
                  <span className="sr-only">likes on Hugging Face</span>
                </p>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* ------------------------------------------------------ supporters */}
      <section className="page mt-section text-center" aria-labelledby="home-supporters">
        <p className="eyebrow">
          <span className="tabular text-accent">05</span>
          <span className="ml-3">Supporters</span>
        </p>
        <h2 id="home-supporters" className="title-2 mx-auto mt-4 max-w-xl">
          This work is free because these people backed it.
        </h2>
        <ul className="mx-auto mt-14 flex max-w-4xl flex-wrap items-center justify-center gap-x-12 gap-y-10 sm:gap-x-16">
          {supporters.map((s) => (
            <li key={s.name}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                title={s.description ? `${s.name}: ${s.description}` : s.name}
                className="flex items-center text-ink transition-colors hover:text-accent"
              >
                <SupporterLogo supporter={s} />
              </a>
            </li>
          ))}
        </ul>
        <Link href="/sponsors" className="link-arrow mt-14">
          Meet the supporters <ArrowRight size={15} className="arrow" />
        </Link>
      </section>

      {/* ------------------------------------------------------ newsletter */}
      <section className="page mt-section" aria-labelledby="home-newsletter">
        <div className="mx-auto max-w-xl text-center">
          <p className="eyebrow">
            <span className="tabular text-accent">06</span>
            <span className="ml-3">Stay close</span>
          </p>
          <h2 id="home-newsletter" className="title-1 mt-5">
            The next essay, in your inbox.
          </h2>
          <p className="mt-6 text-ink-soft">
            No schedule and no filler. Or come and build with{' '}
            <a
              href={siteMetadata.community}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ink underline decoration-accent/70 underline-offset-4 hover:text-accent"
            >
              {formatCount(stats.community)} people in the Local AI community
            </a>
            .
          </p>
          <div className="mt-10 text-left">
            <NewsletterForm />
          </div>
        </div>
      </section>
    </>
  )
}
