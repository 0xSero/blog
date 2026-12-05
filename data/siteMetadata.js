const siteMetadata = {
  title: 'Sybil Solutions',
  author: 'Sybil Solutions',
  headerTitle: 'Sybil Solutions',
  description:
    'Local AI research, open-source tools and essays by 0xSero. Frontier models on hardware you own.',
  language: 'en-us',
  theme: 'dark', // dark (ink) or light (vellum); visitors can switch in the header
  siteUrl: 'https://www.sybilsolutions.ai',
  siteRepo: 'https://github.com/0xSero/blog',
  siteLogo: '/static/images/logo.png',
  image: '/static/images/og-image.png',
  socialBanner: '/static/images/og-image.png',
  email: 'sherif@sybilsolutions.ai',
  github: 'https://github.com/0xSero',
  twitter: 'https://x.com/0xSero',
  huggingface: 'https://huggingface.co/0xSero',
  youtube: 'https://www.youtube.com/@0xSero',
  linkedin: 'https://www.linkedin.com/in/sero-346b85202/',
  locale: 'en-US',
  handle: '0xSero',
  community: 'https://x.com/i/communities/1977290446129766441',
  donate: 'https://donate.sybilsolutions.ai/',
  // Public figures shown on the home page, checked by hand on 2026-12-04.
  // YouTube subscribers come from data/youtube.json and GitHub stars from data/github.json.
  stats: {
    xFollowers: 85900,
    communityMembers: 6500,
  },
  // Contact form delivery (https://web3forms.com). This is a public, client-side key.
  web3formsKey: '0a0ecb80-ba96-44f8-9efa-579664e6fe05',
  analytics: {
    // If you want to use an analytics provider you have to add it to the
    // content security policy in the `next.config.js` file.
    // supports plausible, simpleAnalytics, umami or googleAnalytics
    plausibleDataDomain: '', // e.g. tailwind-nextjs-starter-blog.vercel.app
    simpleAnalytics: false, // true or false
    umamiWebsiteId: '', // e.g. 123e4567-e89b-12d3-a456-426614174000
    googleAnalyticsId: 'G-0LRP2GK802', // e.g. UA-000000-2 or G-XXXXXXX
    posthogAnalyticsId: '', // posthog.init e.g. phc_5yXvArzvRdqtZIsHkEm3Fkkhm3d0bEYUXCaFISzqPSQ
    // Cloudflare Web Analytics: the public site token of the www.sybilsolutions.ai site
    // (Cloudflare dashboard > Analytics & Logs > Web Analytics). Cookieless.
    cloudflareAnalyticsToken: '18c2183431b74544b1765398a3e347ee',
  },
  newsletter: {
    // supports mailchimp, buttondown, convertkit, klaviyo, revue, emailoctopus
    // Please add your .env file and modify it according to your selection
    provider: 'mailchimp',
  },
  comment: {
    // If you want to use a commenting system other than giscus you have to add it to the
    // content security policy in the `next.config.js` file.
    // Select a provider and use the environment variables associated to it
    // https://vercel.com/docs/environment-variables
    provider: 'giscus', // supported providers: giscus, utterances, disqus
    giscusConfig: {
      // Visit the link below, and follow the steps in the 'configuration' section
      // https://giscus.app/
      repo: process.env.NEXT_PUBLIC_GISCUS_REPO,
      repositoryId: process.env.NEXT_PUBLIC_GISCUS_REPOSITORY_ID,
      category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY,
      categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID,
      mapping: 'pathname', // supported options: pathname, url, title
      reactions: '1', // Emoji reactions: 1 = enable / 0 = disable
      // Send discussion metadata periodically to the parent window: 1 = enable / 0 = disable
      metadata: '0',
      // theme example: light, dark, dark_dimmed, dark_high_contrast
      // transparent_dark, preferred_color_scheme, custom
      theme: 'light',
      // Place the comment box above the comments. options: bottom, top
      inputPosition: 'bottom',
      // Choose the language giscus will be displayed in. options: en, es, zh-CN, zh-TW, ko, ja etc
      lang: 'en',
      // theme when dark mode
      darkTheme: 'transparent_dark',
      // If the theme option above is set to 'custom`
      // please provide a link below to your custom theme css file.
      // example: https://giscus.app/themes/custom_example.css
      themeURL: '',
    },
    utterancesConfig: {
      // Visit the link below, and follow the steps in the 'configuration' section
      // https://utteranc.es/
      repo: process.env.NEXT_PUBLIC_UTTERANCES_REPO,
      issueTerm: '', // supported options: pathname, url, title
      label: '', // label (optional): Comment 💬
      // theme example: github-light, github-dark, preferred-color-scheme
      // github-dark-orange, icy-dark, dark-blue, photon-dark, boxy-light
      theme: '',
      // theme when dark mode
      darkTheme: '',
    },
    disqusConfig: {
      // https://help.disqus.com/en/articles/1717111-what-s-a-shortname
      shortname: process.env.NEXT_PUBLIC_DISQUS_SHORTNAME,
    },
  },
}

module.exports = siteMetadata
