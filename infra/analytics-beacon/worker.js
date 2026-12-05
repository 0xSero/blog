/* global HTMLRewriter */
// analytics-beacon: sits in front of the Cloudflare-hosted sites whose code lives
// elsewhere and adds the Cloudflare Web Analytics beacon to their HTML pages.
//
// Every request goes to the site unchanged (through a service binding to its Worker,
// or to its Pages address); only successful HTML responses are touched, and only to
// add the beacon before </body> and, where the site sends a Content-Security-Policy,
// to allow the beacon in it. Undo for a host by pointing its route or custom domain
// back at the site's own Worker (see README.md).

// host -> where the site lives and its Web Analytics site token (public, sent to
// every visitor in the page).
const SITES = {
  'localstudio.ai': { binding: 'STUDIO', token: '57b0b3ced8e2424b8ccafb7b1e93b933' },
  'www.localstudio.ai': { binding: 'STUDIO', token: '57b0b3ced8e2424b8ccafb7b1e93b933' },
  'donate.sybilsolutions.ai': { binding: 'DONATE', token: '73a935db53d947f981c7c02034abc54d' },
  'usage.sybilsolutions.ai': { binding: 'USAGE', token: 'f01afc4c8b4d4cd9a372879808a9ee71' },
  'homeless.sybilsolutions.ai': { binding: 'ATLAS', token: '6822e80a4f944131a8b4080c6e07d55b' },
  'parchi.ai': {
    origin: 'https://parchi-website.pages.dev',
    token: 'bda338d003b84f7e96245080cd16364c',
  },
}

const BEACON_SCRIPT = 'https://static.cloudflareinsights.com'
const BEACON_REPORT = 'https://cloudflareinsights.com'

const snippet = (token) =>
  `<script defer src="${BEACON_SCRIPT}/beacon.min.js" data-cf-beacon='${JSON.stringify({
    token,
    spa: true,
  })}'></script>`

// Adds a source to one directive of a policy. A missing directive falls back to
// default-src, so it is created from default-src plus the source.
const allow = (policy, name, source) => {
  const parts = policy
    .split(';')
    .map((p) => p.trim())
    .filter(Boolean)
  const find = (n) => parts.findIndex((p) => p.split(/\s+/)[0].toLowerCase() === n)
  let i = find(name)
  if (i === -1) {
    const fallback = find('default-src')
    if (fallback === -1) return policy // nothing restricts it
    parts.push(`${name} ${parts[fallback].split(/\s+/).slice(1).join(' ')}`)
    i = parts.length - 1
  }
  if (/'none'/.test(parts[i])) parts[i] = name
  if (!parts[i].includes(source)) parts[i] += ` ${source}`
  return parts.join('; ')
}

const upstream = (site, request, env) => {
  if (site.binding) return env[site.binding].fetch(request)
  const url = new URL(request.url)
  const origin = new URL(site.origin)
  url.protocol = origin.protocol
  url.host = origin.host
  return fetch(new Request(url, request), { redirect: 'manual' })
}

// eslint-disable-next-line import/no-anonymous-default-export
export default {
  async fetch(request, env) {
    const host = new URL(request.url).hostname
    const site = SITES[host]
    if (!site) return fetch(request)

    const response = await upstream(site, request, env)
    const type = response.headers.get('content-type') || ''
    if (request.method !== 'GET' || response.status !== 200 || !type.includes('text/html')) {
      if (site.origin) {
        // Keep redirects on the public host.
        const location = response.headers.get('location')
        if (location && location.startsWith(site.origin)) {
          const out = new Response(response.body, response)
          out.headers.set('location', location.replace(site.origin, `https://${host}`))
          return out
        }
      }
      return response
    }

    const out = new Response(response.body, response)
    for (const header of ['content-security-policy', 'content-security-policy-report-only']) {
      const policy = out.headers.get(header)
      if (!policy) continue
      out.headers.set(
        header,
        allow(allow(policy, 'script-src', BEACON_SCRIPT), 'connect-src', BEACON_REPORT)
      )
    }

    let present = false
    return new HTMLRewriter()
      .on('script[src*="cloudflareinsights.com"]', {
        element() {
          present = true
        },
      })
      .on('body', {
        element(body) {
          body.onEndTag((end) => {
            if (!present) end.before(snippet(site.token), { html: true })
          })
        },
      })
      .transform(out)
  },
}
