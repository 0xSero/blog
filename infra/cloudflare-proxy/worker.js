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

// The web version of the Bible app (github.com/sybil-solutions/omarchy-bible,
// built from web/ there) lives on its own Pages project.
const BIBLE_ORIGIN = 'sybil-bible.pages.dev'
const BIBLE_PATH = '/bible'

async function bible(request, url) {
  url.hostname = BIBLE_ORIGIN
  url.pathname = url.pathname.slice(BIBLE_PATH.length)
  let response
  try {
    response = await fetch(new Request(url, request), { redirect: 'manual' })
  } catch (error) {
    return unreachable()
  }
  const headers = new Headers(response.headers)
  headers.delete('x-robots-tag')
  // Pages redirects /x.html to /x; keep such redirects under /bible.
  const location = headers.get('location')
  if (location && location.startsWith('/')) headers.set('location', BIBLE_PATH + location)
  if (location && location.startsWith(`https://${BIBLE_ORIGIN}/`)) {
    headers.set(
      'location',
      `https://www.${APEX}${BIBLE_PATH}${location.slice(`https://${BIBLE_ORIGIN}`.length)}`
    )
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}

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

    // The Bible reader is a static site on Cloudflare Pages, served under /bible/.
    if (url.pathname === BIBLE_PATH) {
      url.pathname = `${BIBLE_PATH}/`
      return Response.redirect(url.href, 308)
    }
    if (url.pathname.startsWith(`${BIBLE_PATH}/`)) return bible(request, url)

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
