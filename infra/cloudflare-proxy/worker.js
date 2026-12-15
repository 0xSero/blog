// Serves www.sybilsolutions.ai from the site's Vercel deployment.
//
// Why this exists: the domain is attached to a Vercel project that can no longer
// deploy, and the project that does deploy (ORIGIN below) cannot claim the domain
// until that is sorted out in Vercel. Cloudflare routes www.sybilsolutions.ai/* to
// this Worker, which passes every request through unchanged, so a push to master is
// live on the domain as soon as Vercel has built it. The bare domain (proxied A
// record, route sybilsolutions.ai/*) also reaches this Worker and is sent to www.
//
// To retire it: attach the domain to the working Vercel project, then in Cloudflare
// set the www DNS record back to "DNS only" and delete this Worker's route.

const ORIGIN = 'blog-seros-projects-0f2ba97a.vercel.app'
const APEX = 'sybilsolutions.ai'

// The Bible web app (github.com/sybil-solutions/omarchy-bible, built from web/
// there) has its own domain. It was first served under /bible/, so those links
// are sent there; the browser keeps the #/book/chapter part across the redirect.
const BIBLE_HOST = 'bible.sybilsolutions.ai'
const BIBLE_PATH = '/bible'
const RETIRE_WORKER = `self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) await caches.delete(key)
  await self.registration.unregister()
  for (const client of await self.clients.matchAll({ type: 'window' })) {
    const hash = new URL(client.url).hash
    client.navigate('https://${BIBLE_HOST}/' + hash)
  }
})()))
`

const unreachable = () =>
  new Response('The site is temporarily unreachable. Please try again in a moment.', {
    status: 502,
    headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
  })

const worker = {
  async fetch(request) {
    const url = new URL(request.url)
    // The bare domain is a Worker custom domain on this Worker; www is canonical.
    if (url.hostname === APEX) {
      url.hostname = `www.${APEX}`
      url.protocol = 'https:'
      return Response.redirect(url.href, 301)
    }
    if (url.protocol === 'http:') {
      url.protocol = 'https:'
      return Response.redirect(url.href, 308)
    }

    // Browsers that installed the app's service worker here keep serving the old copy
    // and never see the redirect; their next update check gets a worker that removes
    // itself and sends any open page to the new domain.
    if (url.pathname === `${BIBLE_PATH}/sw.js`) {
      return new Response(RETIRE_WORKER, {
        headers: { 'content-type': 'application/javascript', 'cache-control': 'no-store' },
      })
    }
    if (url.pathname === BIBLE_PATH || url.pathname.startsWith(`${BIBLE_PATH}/`)) {
      const target = new URL(url.pathname.slice(BIBLE_PATH.length) || '/', `https://${BIBLE_HOST}`)
      target.search = url.search
      return Response.redirect(target.href, 301)
    }

    const publicOrigin = url.origin
    url.hostname = ORIGIN

    // Hashed build assets never change, so Cloudflare may cache them. Everything
    // else is fetched fresh, so a new deploy shows at once. Vercel caches it anyway.
    const immutable = url.pathname.startsWith('/_next/static/')

    let response
    try {
      response = await fetch(new Request(url, request), {
        redirect: 'manual',
        ...(immutable ? {} : { cache: 'no-store' }),
        // Keep Cloudflare from rewriting the HTML (email obfuscation and the like):
        // the page must match what the browser's JavaScript expects.
        cf: { scrapeShield: false, apps: false, mirage: false },
      })
    } catch (error) {
      return unreachable()
    }

    const headers = new Headers(response.headers)
    // Enforce one-year HSTS including subdomains at the edge too.
    headers.set('strict-transport-security', 'max-age=31536000; includeSubDomains')
    // Vercel marks its own vercel.app addresses noindex. This is the public address.
    if (headers.get('x-robots-tag') === 'noindex') headers.delete('x-robots-tag')
    // Redirects that name the Vercel address should name the public one.
    const location = headers.get('location')
    const upstreamOrigin = `https://${ORIGIN}`
    if (location && location.startsWith(upstreamOrigin)) {
      headers.set('location', publicOrigin + location.slice(upstreamOrigin.length))
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    })
  },
}

export default worker
