// Browser-side form delivery.
//
// Messages go to Web3Forms straight from the visitor's browser. Its free plan
// rejects server-side submissions, which is what broke the old /api/contact
// route, and the access key is a public, client-side key by design.
import siteMetadata from '@/data/siteMetadata'

const ENDPOINT = 'https://api.web3forms.com/submit'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const isEmail = (value) => EMAIL_PATTERN.test(String(value || '').trim())

/**
 * Send one message. Resolves to `{ ok: true }` or `{ ok: false, message }`;
 * it never throws, so callers only have to render the result.
 */
export async function sendMessage(fields) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null
  const timer = controller ? setTimeout(() => controller.abort(), 15000) : null
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: siteMetadata.web3formsKey, ...fields }),
      signal: controller ? controller.signal : undefined,
    })
    const data = await res.json().catch(() => null)
    // Web3Forms answers 200 with `success: false` for some failures, so check both.
    if (res.ok && data && data.success) return { ok: true }
    return {
      ok: false,
      message: (data && data.message) || `The mail service answered ${res.status}.`,
    }
  } catch (err) {
    return {
      ok: false,
      message:
        err && err.name === 'AbortError'
          ? 'The request timed out.'
          : 'The mail service could not be reached.',
    }
  } finally {
    if (timer) clearTimeout(timer)
  }
}
