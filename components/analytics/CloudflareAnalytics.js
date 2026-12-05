import Script from 'next/script'
import siteMetadata from '@/data/siteMetadata'

// Cloudflare Web Analytics: cookieless page views, referrers, countries and Core Web
// Vitals. It follows client-side page changes on its own (spa: true).
const CloudflareAnalytics = () => (
  <Script
    strategy="afterInteractive"
    src="https://static.cloudflareinsights.com/beacon.min.js"
    data-cf-beacon={JSON.stringify({
      token: siteMetadata.analytics.cloudflareAnalyticsToken,
      spa: true,
    })}
  />
)

export default CloudflareAnalytics
