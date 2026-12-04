import { useId, useState } from 'react'
import { isEmail, sendMessage } from '@/lib/forms'
import { ArrowRight, Check } from './icons'

const subscribeByApi = async (email, website) => {
  try {
    const res = await fetch('/api/newsletter', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, website }),
    })
    const data = await res.json().catch(() => ({}))
    if (res.ok && data.ok) return { ok: true }
    return { ok: false, code: data.code || 'unavailable' }
  } catch (err) {
    return { ok: false, code: 'unavailable' }
  }
}

/**
 * Email signup. The address goes to the mailing list; if the list provider is
 * unreachable the signup is delivered by email instead, so it is never dropped.
 */
const NewsletterForm = ({ title, compact = false }) => {
  const id = useId()
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('')
  const [state, setState] = useState('idle') // idle | sending | done | error
  const [message, setMessage] = useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    const value = email.trim()
    if (!isEmail(value)) {
      setState('error')
      setMessage('Enter a valid email address, like name@example.com.')
      return
    }
    setState('sending')
    setMessage('')

    let result = await subscribeByApi(value, website)
    if (!result.ok && result.code === 'invalid') {
      setState('error')
      setMessage('That address was not accepted. Check it for typos and try again.')
      return
    }
    if (!result.ok) {
      result = await sendMessage({
        subject: 'Newsletter signup - Sybil Solutions',
        from_name: 'Sybil Solutions newsletter',
        email: value,
        message: `Please add ${value} to the newsletter.`,
        botcheck: website,
      })
    }
    if (result.ok) {
      setState('done')
      setMessage("You're on the list. Thank you.")
      setEmail('')
    } else {
      setState('error')
      setMessage('The signup could not be sent. Please try again in a moment.')
    }
  }

  const invalid = state === 'error'
  const done = state === 'done'

  return (
    <div className="w-full">
      {title && <p className="mb-3 font-serif text-xl text-ink">{title}</p>}
      <form onSubmit={onSubmit} noValidate className="relative">
        <label htmlFor={`${id}-email`} className={compact ? 'sr-only' : 'field-label'}>
          Email address
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id={`${id}-email`}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (state !== 'sending') setState('idle')
            }}
            disabled={state === 'sending'}
            aria-invalid={invalid || undefined}
            aria-describedby={message ? `${id}-status` : undefined}
            className="input min-w-0 flex-1"
          />
          {/* Honeypot: hidden from people, tempting for bots. */}
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            aria-hidden="true"
            className="absolute -left-[9999px] h-0 w-0 opacity-0"
          />
          <button type="submit" disabled={state === 'sending'} className="btn-primary shrink-0">
            {state === 'sending' ? (
              'Subscribing…'
            ) : (
              <>
                Subscribe <ArrowRight size={15} />
              </>
            )}
          </button>
        </div>
        <p
          id={`${id}-status`}
          role="status"
          aria-live="polite"
          className={`mt-2 flex min-h-[1.25rem] items-center gap-1.5 text-sm ${
            done ? 'text-positive' : invalid ? 'text-negative' : 'text-ink-faint'
          }`}
        >
          {done && <Check size={15} />}
          {message}
        </p>
      </form>
    </div>
  )
}

export default NewsletterForm

export const BlogNewsletterForm = ({ title }) => (
  <div className="embed my-8 rounded-xl border border-ink/[0.14] bg-raised p-5 sm:p-6">
    <NewsletterForm title={title} />
  </div>
)
