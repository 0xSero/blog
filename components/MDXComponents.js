/* eslint-disable react/display-name */
import { useMemo } from 'react'
import { getMDXComponent } from 'mdx-bundler/client'
import Image from './Image'
import CustomLink from './Link'
import TOCInline from './TOCInline'
import Pre from './Pre'
import { BlogNewsletterForm } from './NewsletterForm'
import { EmbedProvider } from './embeds/EmbedContext'
import XPost from './embeds/XPost'
import Figure from './embeds/Figure'
import LinkCard from './embeds/LinkCard'
import YouTube from './embeds/YouTube'

export const MDXComponents = {
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  BlogNewsletterForm,
  XPost,
  Figure,
  LinkCard,
  YouTube,
  wrapper: ({ components, layout, ...rest }) => {
    const Layout = require(`../layouts/${layout}`).default
    return <Layout {...rest} />
  },
}

export const MDXLayoutRenderer = ({ layout, mdxSource, embeds, ...rest }) => {
  const MDXLayout = useMemo(() => getMDXComponent(mdxSource), [mdxSource])

  return (
    <EmbedProvider value={embeds}>
      <MDXLayout layout={layout} components={MDXComponents} {...rest} />
    </EmbedProvider>
  )
}
