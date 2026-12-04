/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'

const CustomLink = ({ href, ...rest }) => {
  const isInternalLink = href && href.startsWith('/')
  const isAnchorLink = href && href.startsWith('#')
  const isMail = href && /^(mailto|tel):/.test(href)

  if (isInternalLink) {
    return <Link href={href} {...rest} />
  }
  if (isAnchorLink || isMail) {
    return <a href={href} {...rest} />
  }
  return <a target="_blank" rel="noopener noreferrer" href={href} {...rest} />
}

export default CustomLink
