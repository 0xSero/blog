/* eslint-disable @next/next/no-img-element */
import Link from '@/components/Link'
import { PageSEO } from '@/components/SEO'
import { ArrowRight, GitHubLogo, LinkedInLogo, Mail, XLogo, YouTubeLogo } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'
import github from '@/data/github.json'
import huggingface from '@/data/huggingface.json'
import youtube from '@/data/youtube.json'
import { formatCount, formatNumber } from '@/lib/format'

export async function getStaticProps() {
  const stars = (repo) => (github.repos[repo] ? github.repos[repo].stars : null)
  return {
    props: {
      numbers: {
        repos: github.repoCount,
        stars: github.totalStars,
        models: huggingface.modelCount,
        videos: youtube.videos.length,
        subscribers: youtube.channel.subscribers,
        turboquant: stars('0xSero/turboquant'),
        localStudio: stars('sybil-solutions/local-studio'),
        parchi: stars('0xSero/parchi'),
        registry: stars('sybil-solutions/local-ai-registry'),
        moeCompress: stars('0xSero/moe-compress'),
        skill: stars('sybil-solutions/inference-optimisation-skill'),
      },
    },
  }
}

const A = ({ href, children }) => (
  <Link
    href={href}
    className="text-ink underline decoration-accent/70 underline-offset-4 transition-colors hover:text-accent"
  >
    {children}
  </Link>
)

const Social = ({ href, label, children }) => (
  <a
    href={href}
    target={href.startsWith('mailto:') ? undefined : '_blank'}
    rel="noopener noreferrer"
    aria-label={label}
    className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition-colors hover:border-accent hover:text-accent"
  >
    {children}
  </a>
)

export default function About({ numbers: n }) {
  const journey = [
    {
      era: 'The beginning',
      title: 'Content protection',
      body: 'I started out helping creators remove stolen content, fake accounts and doxxed information from the web. DMCA takedowns, GDPR requests, hunting down impersonators.',
      insight: 'The systems we build shape who has power.',
    },
    {
      era: 'The shift',
      title: 'Open source and AI',
      body: `Then came production tools for developers, built in public: ${
        n.repos
      } repositories and ${formatNumber(
        n.stars
      )} stars later, the best known are TurboQuant, Local Studio and Parchi.`,
      insight: 'The best tools give you control, not dependency.',
    },
    {
      era: 'Now',
      title: 'Local AI, for everyone',
      body: 'Today I compress frontier models until they fit on hardware people can buy, publish the recipes, and build the plumbing that makes them usable day to day.',
      insight: 'Infrastructure should be invisible.',
    },
  ]

  const work = [
    {
      title: 'AI infrastructure',
      body: (
        <>
          <A href="https://github.com/0xSero/turboquant">TurboQuant</A> (
          {formatNumber(n.turboquant)} stars) for KV cache quantization.{' '}
          <A href="https://localstudio.ai">Local Studio</A> ({formatNumber(n.localStudio)} stars), a
          control panel for local inference. The{' '}
          <A href="https://local.sybilsolutions.ai">Local AI Registry</A>, one validated recipe per
          machine. I run models at home because I do not trust corporations with my data.
        </>
      ),
    },
    {
      title: 'Models and research',
      body: (
        <>
          <A href={siteMetadata.huggingface}>{n.models} open models on Hugging Face</A>, most of
          them frontier mixture-of-experts models pruned with REAP and quantized to run on a few
          GPUs. <A href="https://github.com/0xSero/moe-compress">MoE Compress</A> automates the
          pipeline, and the write-ups live in the <A href="/blog">essays</A>.
        </>
      ),
    },
    {
      title: 'Developer tools',
      body: (
        <>
          <A href="https://parchi.ai">Parchi</A>, an AI friend in your browser. An{' '}
          <A href="https://github.com/sybil-solutions/inference-optimisation-skill">
            inference optimisation skill
          </A>{' '}
          ({formatNumber(n.skill)} stars) that teaches coding agents to tune local model serving.
          Bridges and shims so any agent can talk to any model.
        </>
      ),
    },
    {
      title: 'Video and conversation',
      body: (
        <>
          <A href="/videos">{n.videos} videos</A> for {formatCount(n.subscribers)} subscribers:
          talks, build logs and benchmarks. Before that, the{' '}
          <A href="/podcasts">Ethers Club podcast</A>, talking to builders about technology,
          business and life.
        </>
      ),
    },
  ]

  const beliefs = [
    { label: 'Build in public', body: `${n.repos} repositories, nearly all of them open source.` },
    { label: 'Local first', body: 'Run models locally. Own your data.' },
    {
      label: 'Boring reliability',
      body: 'The best infrastructure is the kind you never think about.',
    },
    { label: 'Say no', body: 'To projects that extract value without creating it.' },
  ]

  return (
    <>
      <PageSEO
        title={`About | ${siteMetadata.title}`}
        description="Father, builder, podcaster. 0xSero builds open-source tools that give people control over their own AI."
      />

      <div className="page pt-top">
        {/* ------------------------------------------------------ hero */}
        <header className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="eyebrow">About / Father, builder, podcaster</p>
            <h1 className="title-1 mt-4 max-w-[16ch]">
              I build tools that <em className="italic text-accent">give people control.</em>
            </h1>
            <p className="lede mt-6 max-w-2xl">
              I am 0xSero. I build production software and open-source tools, focused on AI
              infrastructure, local inference and developer tooling. Becoming a father changed how I
              see technology: my kids are going to inherit this internet.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <Social href={siteMetadata.twitter} label="0xSero on X">
                <XLogo size={16} />
              </Social>
              <Social href={siteMetadata.youtube} label="0xSero on YouTube">
                <YouTubeLogo size={18} />
              </Social>
              <Social href={siteMetadata.github} label="0xSero on GitHub">
                <GitHubLogo size={18} />
              </Social>
              <Social href={siteMetadata.linkedin} label="LinkedIn">
                <LinkedInLogo size={16} />
              </Social>
              <Social href={`mailto:${siteMetadata.email}`} label="Email">
                <Mail size={17} />
              </Social>
            </div>
          </div>
          <div className="lg:col-span-4">
            <div className="mx-auto w-56 overflow-hidden rounded-arch border border-ink/15 bg-sunken sm:w-64 lg:ml-auto lg:mr-0">
              <img
                src="/static/images/x/avatars/0xsero-lg.webp"
                width={400}
                height={400}
                alt="0xSero's profile picture: a painting of a figure in plate armor holding a white banner"
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
          </div>
        </header>

        {/* --------------------------------------------------- journey */}
        <section className="mt-section" aria-labelledby="about-journey">
          <h2 id="about-journey" className="eyebrow border-b border-ink/10 pb-4">
            <span className="tabular mr-3 text-accent">01</span>The journey
          </h2>
          <ol>
            {journey.map((item) => (
              <li
                key={item.era}
                className="grid gap-x-8 gap-y-2 border-b border-ink/10 py-8 md:grid-cols-12"
              >
                <p className="eyebrow md:col-span-3 md:pt-2">{item.era}</p>
                <div className="md:col-span-9">
                  <h3 className="title-2">{item.title}</h3>
                  <p className="mt-3 max-w-2xl text-ink-soft">{item.body}</p>
                  <p className="mt-3 font-serif text-lg italic text-ink">“{item.insight}”</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ------------------------------------------------------ work */}
        <section className="mt-section" aria-labelledby="about-work">
          <h2 id="about-work" className="eyebrow border-b border-ink/10 pb-4">
            <span className="tabular mr-3 text-accent">02</span>What I actually do
          </h2>
          <div className="grid md:grid-cols-2 md:gap-x-12">
            {work.map((item) => (
              <div key={item.title} className="border-b border-ink/10 py-8">
                <h3 className="title-3">{item.title}</h3>
                <p className="mt-3 leading-relaxed text-ink-soft">{item.body}</p>
              </div>
            ))}
          </div>
          <Link href="/work" className="link-arrow mt-6">
            See all the work <ArrowRight size={15} className="arrow" />
          </Link>
        </section>

        {/* --------------------------------------------------- beliefs */}
        <section className="mt-section" aria-labelledby="about-beliefs">
          <h2 id="about-beliefs" className="eyebrow border-b border-ink/10 pb-4">
            <span className="tabular mr-3 text-accent">03</span>What I believe
          </h2>
          <dl className="grid sm:grid-cols-2 lg:grid-cols-4">
            {beliefs.map((belief, i) => (
              <div
                key={belief.label}
                className={`border-b border-ink/10 py-8 lg:border-b-0 lg:px-6 ${
                  i === 0 ? 'lg:pl-0' : 'lg:border-l'
                }`}
              >
                <dt className="title-3">{belief.label}</dt>
                <dd className="mt-2 text-[0.9375rem] leading-relaxed text-ink-soft">
                  {belief.body}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-3xl font-serif text-2xl leading-snug text-ink sm:text-3xl">
            I do not believe in moving fast and breaking things when the things being broken are
            people's livelihoods, privacy or autonomy.
          </p>
        </section>

        {/* --------------------------------------------------- outside */}
        <section className="mt-section grid gap-8 lg:grid-cols-12" aria-labelledby="about-outside">
          <h2 id="about-outside" className="eyebrow lg:col-span-3 lg:pt-2">
            <span className="tabular mr-3 text-accent">04</span>Outside the terminal
          </h2>
          <div className="lg:col-span-9">
            <p className="lede max-w-2xl">
              I run local meetups for builders. I read a lot about systems thinking. I lift weights
              because desk work will kill you otherwise. Family comes first; everything else is
              noise.
            </p>
            <p className="eyebrow mt-5">US-based / Async preferred / Clear specs / Ship it</p>
          </div>
        </section>

        {/* ------------------------------------------------------- cta */}
        <section className="mt-section rounded-xl border border-ink/[0.14] bg-raised p-8 text-center sm:p-14">
          <h2 className="title-2">Let's work together.</h2>
          <p className="mx-auto mt-4 max-w-xl text-ink-soft">
            I take on a limited number of projects, usually infrastructure work that needs deep
            context and careful execution. If you are building developer tools, AI systems or
            production software that has to just work, let's talk.
          </p>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ink-faint">
            If you are building another extractive platform, I am not your guy.
          </p>
          <Link href="/contact" className="btn-primary mt-7">
            Start a conversation <ArrowRight size={15} />
          </Link>
        </section>
      </div>
    </>
  )
}
