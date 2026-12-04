import { PageSEO } from '@/components/SEO'
import ContactForm from '@/components/ContactForm'
import { ArrowUpRight, GitHubLogo, Mail, XLogo } from '@/components/icons'
import siteMetadata from '@/data/siteMetadata'

const Channel = ({ href, icon: Icon, label, value }) => (
  <a
    href={href}
    target={href.startsWith('mailto:') ? undefined : '_blank'}
    rel="noopener noreferrer"
    className="group flex items-center gap-4 border-b border-ink/10 py-4"
  >
    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink-soft transition-colors group-hover:border-accent group-hover:text-accent">
      <Icon size={16} />
    </span>
    <span className="min-w-0 flex-1">
      <span className="eyebrow block">{label}</span>
      <span className="mt-0.5 block truncate text-ink transition-colors group-hover:text-accent">
        {value}
      </span>
    </span>
    <ArrowUpRight size={15} className="shrink-0 text-ink-faint" />
  </a>
)

export default function Contact() {
  return (
    <>
      <PageSEO
        title={`Contact | ${siteMetadata.title}`}
        description="Get in touch with 0xSero at Sybil Solutions about local AI, open-source work, sponsorship or a project."
      />

      <div className="page pt-top">
        <div className="grid gap-x-16 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow">Contact</p>
            <h1 className="title-1 mt-4">Say hello.</h1>
            <p className="lede mt-5">
              Projects, sponsorship, a talk, a bug in something I shipped, or a model you want
              running on your hardware. I read everything and reply to most of it within a couple of
              days.
            </p>

            <div className="mt-10 border-t border-ink/10">
              <Channel
                href={`mailto:${siteMetadata.email}`}
                icon={Mail}
                label="Email"
                value={siteMetadata.email}
              />
              <Channel
                href={siteMetadata.twitter}
                icon={XLogo}
                label="Fastest for short questions"
                value={`@${siteMetadata.handle} on X`}
              />
              <Channel
                href={siteMetadata.github}
                icon={GitHubLogo}
                label="Bugs and patches"
                value="Open an issue on GitHub"
              />
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-xl border border-ink/[0.14] bg-raised p-6 sm:p-10">
              <h2 className="title-3">Send a message</h2>
              <p className="mt-2 text-sm text-ink-soft">
                Three fields are required: your name, your email and the message.
              </p>
              <div className="mt-8">
                <ContactForm />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
