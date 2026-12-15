const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

// You might need to insert additional domains in script-src if you are using external services
const ContentSecurityPolicy = `
  default-src 'self';
  script-src 'self' 'unsafe-inline' giscus.app https://www.googletagmanager.com https://static.cloudflareinsights.com;
  style-src 'self' 'unsafe-inline';
  img-src 'self' data: blob: https://i.ytimg.com;
  media-src 'self';
  connect-src 'self' https://api.web3forms.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://cloudflareinsights.com https://giscus.app;
  font-src 'self' data:;
  frame-src giscus.app https://www.buzzsprout.com https://www.youtube-nocookie.com https://www.youtube.com;
  form-action 'self' https://api.web3forms.com;
  frame-ancestors 'none';
  base-uri 'self';
  object-src 'none'
`

const securityHeaders = [
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy.replace(/\n/g, ''),
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Referrer-Policy
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Frame-Options
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Content-Type-Options
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-DNS-Prefetch-Control
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Strict-Transport-Security
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  // https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Feature-Policy
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
]

module.exports = withBundleAnalyzer({
  reactStrictMode: true,
  pageExtensions: ['js', 'jsx', 'md', 'mdx'],
  eslint: {
    dirs: ['pages', 'components', 'lib', 'layouts', 'scripts'],
    ignoreDuringBuilds: true,
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
      {
        // Imported article media never changes once written, so let browsers keep it.
        source: '/static/:kind(images|videos)/x/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
    ]
  },
  async redirects() {
    return [
      { source: '/projects', destination: '/work', permanent: true },
      { source: '/case-studies', destination: '/work#case-studies', permanent: true },
      { source: '/blog/page/:page', destination: '/blog', permanent: true },
      { source: '/youtube', destination: '/videos', permanent: false },
      { source: '/supporters', destination: '/sponsors', permanent: false },
      // Older rewrites of two essays now point at the originals, which carry their images.
      {
        source: '/blog/mev-bots-and-dark-forests',
        destination: '/blog/exploring-the-dark-forest',
        permanent: true,
      },
      {
        source: '/blog/ai-assisted-coding-experience',
        destination: '/blog/ai-assisted-coding-my-experience',
        permanent: true,
      },
    ]
  },
  webpack: (config, { dev, isServer }) => {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'],
    })

    if (!dev && !isServer) {
      // Replace React with Preact only in client production build
      const path = require('path')
      const reactAliases = {
        react: 'preact/compat',
        'react-dom/test-utils': 'preact/test-utils',
        'react-dom': 'preact/compat',
        'react/jsx-runtime': path.resolve(__dirname, 'node_modules/preact/compat/jsx-runtime.js'),
        'react/jsx-dev-runtime': path.resolve(
          __dirname,
          'node_modules/preact/compat/jsx-dev-runtime.js'
        ),
      }
      config.resolve.alias = {
        ...config.resolve.alias,
        ...reactAliases,
      }
      // Disable exports field resolution for preact to avoid path matching issues
      config.resolve.exportsFields = []
    }

    return config
  },
})
