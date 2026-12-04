// Uploads worker.js to Cloudflare as the Worker "sybil-site-proxy".
//
//   CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... node infra/cloudflare-proxy/deploy.mjs
//
// A Global API Key works too: set CLOUDFLARE_EMAIL and CLOUDFLARE_API_KEY instead
// of CLOUDFLARE_API_TOKEN. The route and the DNS record are set once, by hand; see
// the README.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const NAME = 'sybil-site-proxy'
const {
  CLOUDFLARE_ACCOUNT_ID: account,
  CLOUDFLARE_API_TOKEN: token,
  CLOUDFLARE_EMAIL: email,
  CLOUDFLARE_API_KEY: key,
} = process.env

if (!account || !(token || (email && key))) {
  console.error(
    'Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (or CLOUDFLARE_EMAIL and CLOUDFLARE_API_KEY).'
  )
  process.exit(1)
}

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'worker.js'), 'utf8')
const form = new FormData()
form.set(
  'metadata',
  new Blob([JSON.stringify({ main_module: 'worker.js', compatibility_date: '2025-09-01' })], {
    type: 'application/json',
  })
)
form.set('worker.js', new Blob([source], { type: 'application/javascript+module' }), 'worker.js')

const response = await fetch(
  `https://api.cloudflare.com/client/v4/accounts/${account}/workers/scripts/${NAME}`,
  {
    method: 'PUT',
    headers: token
      ? { Authorization: `Bearer ${token}` }
      : { 'X-Auth-Email': email, 'X-Auth-Key': key },
    body: form,
  }
)
const result = await response.json()
if (!result.success) {
  console.error(`Upload failed (${response.status}):`, JSON.stringify(result.errors))
  process.exit(1)
}
console.log(`Uploaded ${NAME} (${source.length} bytes).`)
