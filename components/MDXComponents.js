import { createElement, Fragment } from 'react'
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
  Fragment,
  Image,
  TOCInline,
  a: CustomLink,
  pre: Pre,
  BlogNewsletterForm,
  XPost,
  Figure,
  LinkCard,
  YouTube,
}

function renderNode(node, key) {
  if (!Array.isArray(node)) return node
  const [tag, props, ...children] = node
  const Component = Object.hasOwn(MDXComponents, tag) ? MDXComponents[tag] : tag
  return createElement(Component, { ...props, key }, ...children.map(renderNode))
}

export function MDXContent({ post }) {
  return (
    <EmbedProvider key={post.frontMatter.slug} value={post.embeds}>
      {renderNode(post.content)}
    </EmbedProvider>
  )
}
