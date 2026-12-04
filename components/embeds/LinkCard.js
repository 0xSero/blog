/* eslint-disable @next/next/no-img-element */
import { useEmbeds } from './EmbedContext'
import { ArrowUpRight } from '../icons'

const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch (err) {
    return url
  }
}

/** A link shown as a preview card: site, title, description and image. */
const LinkCard = ({ url }) => {
  const { links } = useEmbeds()
  const data = (links && links[url]) || {}
  const domain = data.site || data.domain || hostOf(url)
  const title = data.title || url
  const image = data.image

  return (
    <figure className="embed">
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="group mx-auto flex max-w-[36rem] items-stretch overflow-hidden rounded-xl border border-ink/[0.14] bg-raised font-sans transition-colors hover:border-ink/35"
      >
        <span className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3.5 sm:px-5">
          <span className="flex items-center gap-1.5 font-mono text-2xs uppercase tracking-label text-ink-faint">
            <span className="truncate">{domain}</span>
            <ArrowUpRight size={11} className="shrink-0" />
          </span>
          <span className="mt-1.5 line-clamp-2 text-[0.975rem] font-medium leading-snug text-ink transition-colors group-hover:text-accent">
            {title}
          </span>
          {data.description && (
            <span className="mt-1 line-clamp-2 text-sm leading-snug text-ink-soft">
              {data.description}
            </span>
          )}
        </span>
        {image && (
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt=""
            loading="lazy"
            decoding="async"
            className="block w-[34%] max-w-[13rem] shrink-0 border-l border-ink/10 bg-sunken object-cover"
          />
        )}
      </a>
    </figure>
  )
}

export default LinkCard
