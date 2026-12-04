# sybilsolutions.ai

The source for [sybilsolutions.ai](https://www.sybilsolutions.ai): essays, videos and open-source work by 0xSero.

Next.js 14 (Pages Router), Tailwind CSS and MDX, deployed on Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build, then writes the sitemap
npm run serve      # serve the production build
```

Node 20 or newer.

## Where things live

| Path                                          | What it holds                                                |
| --------------------------------------------- | ------------------------------------------------------------ |
| `data/blog/*.mdx`                             | Every post                                                   |
| `data/case-studies/*.mdx`                     | Case studies shown on `/work`                                |
| `data/work.js`                                | Projects, collaborators and testimonials on `/work`          |
| `data/supporters.js`                          | Sponsors shown on the home page and `/sponsors`              |
| `data/siteMetadata.js`                        | Site name, social links, form key, analytics, comments       |
| `data/headerNavLinks.js`                      | Top navigation                                               |
| `data/youtube.json`                           | Archive of every channel video (see "Videos")                |
| `data/github.json`, `huggingface.json`        | Star and model counts (see "Numbers")                        |
| `data/x-posts/`, `link-previews.json`         | Build-time data for embedded posts and link cards            |
| `styles/tokens.css`, `index.css`, `essay.css` | Colour and type tokens, shared classes, long-form typography |
| `components/embeds/`                          | `XPost`, `Figure`, `LinkCard`, `YouTube`, the image viewer   |

## Design

Colours are two sets of tokens in `styles/tokens.css` (dark "ink" by default, light
"vellum"). There is one accent colour, `--accent`, used through the `accent`
Tailwind colour (`text-accent`, `border-accent`). Change it in that one file.

Spacing comes from three tokens in `tailwind.config.js`: `gutter` (page margins),
`top` (space under the header) and `section` (space between sections).

Articles are set in the article face (`font-article`), which follows X's article
reader: the same sizes, weights and spacing, measured on x.com. X's own typeface
is proprietary and is not bundled; the stack names it first and falls back to Inter.

## The entry screen

The page at `/` is the entry screen and nothing else: a full-window simulation with a
single Enter button (`components/Splash.js`, used by `pages/index.js`). It shows on
every visit to `/`. Enter leads to `/home`, where the site starts; the header logo
and every other "home" link point there too. `/?sim=life` picks a simulation.
Without JavaScript, Enter is a plain link to `/home`.

Under the simulation is a one-sentence line from one of the posts, linked to it.
A visit starts on a random line and each new simulation brings the next one. The
lines are in `data/splashQuotes.js`; copy them word for word, then run
`node scripts/check-splash-quotes.mjs`, which fails if a line is not in its post.

The simulations live in `lib/emergence/`, one file each: slime mould, Game of Life,
flocking, reaction and diffusion, Rule 110, spiral waves, crystal growth, fireflies,
particle life and Langton's ants. They frame the screen rather than fill it: the
canvas is masked off the middle and the floor (`.splash__canvas` in
`styles/index.css`), and patterns that would cover everything are drawn in a faint
grey with red only at their newest or strongest points (`quietRamp` in
`lib/emergence/field.js`). To add one, write
a module that returns `{ warm, frame(dt), draw(ctx), poke(x, y) }`, register it in
`lib/emergence/index.js` and give it a name in `catalog.js`.

## Writing a post

Add a file to `data/blog/`. The filename is the URL.

```yaml
---
title: 'Post title'
date: '2026-12-02'
category: 'Essays' # Essays, Local AI, Engineering or Web3 & Security
tags: ['AI', 'Faith']
summary: 'One or two sentences for cards, search and social previews.'
dek: 'Optional line shown in italics under the title.'
cover: '/static/images/my-post/cover.webp' # optional
coverThumb: '/static/images/my-post/cover-sm.webp' # optional, about 880px wide
draft: false
---
```

These components work inside any post:

```mdx
<XPost id="2128803551199556006" />
<Figure
  src="/static/images/my-post/chart.webp"
  width={1600}
  height={900}
  alt="What the chart shows"
  caption="Optional caption"
/>
<LinkCard url="https://example.com/article" />
<YouTube id="sOVf6s3HSjQ" />
```

`XPost`, `LinkCard` and `YouTube` render from data saved in the repo, so a page never
calls X or YouTube while it loads. A YouTube player is only fetched when a visitor presses play.

## Importing articles from X

Articles are captured from X, then converted to MDX with every image, video and
embedded post saved locally.

```bash
# 1. Capture. Needs the Sitegeist browser bridge with a browser signed in to X.
node scripts/x-import/browser/scrape.mjs list          # every article on the profile
node scripts/x-import/browser/scrape.mjs articles      # full content of each one

# 2. Fetch the posts the articles embed or link to.
node scripts/x-import/fetch-posts.mjs

# 3. Build the MDX, media and preview data.
npm run x:import                                       # all articles
node scripts/x-import/build.mjs <post id>              # just one
```

A new article needs an entry in `scripts/x-import/articles.config.mjs` (slug,
category, tags). The build prints `No config for: …` for any it skipped.

Output: `data/blog/<slug>.mdx`, `data/x-posts/<id>.json`, `data/link-previews.json`,
`public/static/images/x/` and `public/static/videos/x/`. Re-running overwrites the
generated posts, so edit the article on X or the config rather than the MDX.

## Videos

`/videos` and the home page merge two sources (`lib/youtube.js`):

- the channel's RSS feed, read at build time and refreshed hourly, which carries the 15 newest uploads
- `data/youtube.json`, the archive of everything older

New uploads appear without a deploy. To refresh the archive (durations, view
counts, older videos), install `yt-dlp` and run `npm run youtube:sync`.

## Numbers

```bash
npm run sync   # youtube:sync + github:sync + huggingface:sync
```

Set `GITHUB_TOKEN` to avoid GitHub rate limits. Follower and community counts
that have no public API are set by hand in `data/siteMetadata.js`.

## Forms

- **Contact** (`components/ContactForm.js`) posts from the browser to
  [Web3Forms](https://web3forms.com) using the public key in `data/siteMetadata.js`.
  The free plan refuses requests from a server, so it must stay client-side.
- **Newsletter** (`components/NewsletterForm.js`) posts to `/api/newsletter`, which
  adds the address to Mailchimp. If Mailchimp is not configured or refuses the
  request, the signup is sent to the site inbox through Web3Forms instead, so no
  signup is lost.

Mailchimp needs these variables in Vercel (and in `.env.local` for local work):

```
MAILCHIMP_API_KEY=
MAILCHIMP_API_SERVER=    # the suffix of the key, for example us21
MAILCHIMP_AUDIENCE_ID=
```

## Deploy

Pushing to `master` deploys to Vercel. The content security policy, redirects
and cache headers are in `next.config.js`; add a domain there before embedding
anything from a new third party.

www.sybilsolutions.ai reaches that deployment through a small Cloudflare Worker
(`infra/cloudflare-proxy/worker.js`), because the domain is attached to a different
Vercel project from the one that builds this repo. In Cloudflare, the `www` DNS record
is proxied and the route `www.sybilsolutions.ai/*` points at the Worker
`sybil-site-proxy`. The Worker passes every request through unchanged, so nothing
else is needed after a push.

- To change the Worker, edit the file and run `node infra/cloudflare-proxy/deploy.mjs`
  (the credentials it needs are listed at the top of that script).
- While it is in front, the Cloudflare zone's settings apply to the site, including
  its rules for AI crawlers and the block it adds to the top of `robots.txt`.
- To retire it, attach the domain to the Vercel project that builds this repo, set
  the `www` record back to "DNS only" and delete the route.

## Credits

Started from [tailwind-nextjs-starter-blog](https://github.com/timlrx/tailwind-nextjs-starter-blog)
by Timothy Lin. [MIT](./LICENSE).
