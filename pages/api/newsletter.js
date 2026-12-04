import mailchimp from '@mailchimp/mailchimp_marketing'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const configured = () =>
  Boolean(
    process.env.MAILCHIMP_API_KEY &&
      process.env.MAILCHIMP_API_SERVER &&
      process.env.MAILCHIMP_AUDIENCE_ID
  )

/**
 * POST { email } -> subscribes the address to the Mailchimp audience.
 *
 * 200 { ok: true }                       subscribed, or already on the list
 * 400 { ok: false, code: 'invalid' }     not an email address
 * 503 { ok: false, code: 'unavailable' } Mailchimp is not configured or refused the key;
 *                                        the form then delivers the signup by email instead
 */
// eslint-disable-next-line import/no-anonymous-default-export
export default async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ ok: false, code: 'method' })
  }

  const email = String((req.body && req.body.email) || '')
    .trim()
    .toLowerCase()
  // A filled honeypot means a bot; answer as if it worked.
  if (req.body && req.body.website) return res.status(200).json({ ok: true })
  if (!EMAIL.test(email) || email.length > 254) {
    return res.status(400).json({ ok: false, code: 'invalid' })
  }
  if (!configured()) return res.status(503).json({ ok: false, code: 'unavailable' })

  mailchimp.setConfig({
    apiKey: process.env.MAILCHIMP_API_KEY,
    server: process.env.MAILCHIMP_API_SERVER, // for example us1
  })

  try {
    await mailchimp.lists.addListMember(process.env.MAILCHIMP_AUDIENCE_ID, {
      email_address: email,
      status: 'subscribed',
    })
    return res.status(200).json({ ok: true })
  } catch (error) {
    const body = (error && error.response && error.response.body) || {}
    const status = (error && error.status) || (error && error.response && error.response.status)
    if (body.title === 'Member Exists') return res.status(200).json({ ok: true, existing: true })
    if (
      status === 400 &&
      /looks fake or invalid|invalid resource/i.test(`${body.detail} ${body.title}`)
    ) {
      return res.status(400).json({ ok: false, code: 'invalid' })
    }
    // Bad key, wrong data center, missing audience, or Mailchimp is down.
    console.error('newsletter: Mailchimp refused the signup', status, body.title || error.message)
    return res.status(503).json({ ok: false, code: 'unavailable' })
  }
}
