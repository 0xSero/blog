import { PageSEO } from '@/components/SEO'
import Splash from '@/components/Splash'
import siteMetadata from '@/data/siteMetadata'

// The front door. The page is the entry screen and nothing else; Enter leads to /home.
export default function Index() {
  return (
    <>
      <PageSEO
        title={`${siteMetadata.title} | Open source must win`}
        description={siteMetadata.description}
      />
      <Splash />
    </>
  )
}

// No header or footer: the entry screen fills the window.
Index.getLayout = (page) => page
