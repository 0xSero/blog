import { useId, useRef, useState } from 'react'
import siteMetadata from '@/data/siteMetadata'
import { isEmail, sendMessage } from '@/lib/forms'
import { Alert, ArrowRight, Check } from './icons'

const EMPTY = { name: '', email: '', company: '', message: '', botcheck: '' }
const MAX_MESSAGE = 5000

const validate = (values) => {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Tell me your name.'
  if (!values.email.trim()) errors.email = 'Add an email address so I can reply.'
  else if (!isEmail(values.email)) errors.email = 'That email address does not look right.'
  if (!values.message.trim()) errors.message = 'Write a few words about what you need.'
  else if (values.message.trim().length < 10) errors.message = 'A little more detail, please.'
  return errors
}

const ContactForm = () => {
  const id = useId()
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | done | error
  const [failure, setFailure] = useState('')
  const refs = { name: useRef(null), email: useRef(null), message: useRef(null) }

  const set = (e) => {
    const { name, value } = e.target
    setValues((v) => ({ ...v, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const onBlur = (e) => {
    const { name } = e.target
    const found = validate(values)[name]
    if (found && values[name]) setErrors((prev) => ({ ...prev, [name]: found }))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (state === 'sending') return
    const found = validate(values)
    setErrors(found)
    const first = ['name', 'email', 'message'].find((k) => found[k])
    if (first) {
      refs[first].current && refs[first].current.focus()
      return
    }
    setState('sending')
    setFailure('')
    const result = await sendMessage({
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim() || 'Not provided',
      message: values.message.trim(),
      subject: `New message from ${values.name.trim()} - Sybil Solutions`,
      from_name: 'Sybil Solutions contact form',
      botcheck: values.botcheck,
    })
    if (result.ok) {
      setState('done')
      setValues(EMPTY)
    } else {
      setState('error')
      setFailure(result.message || '')
    }
  }

  if (state === 'done') {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-xl border border-positive/40 bg-positive/[0.07] p-6 sm:p-8"
      >
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-positive/15 text-positive">
          <Check size={20} />
        </span>
        <h2 className="title-3 mt-4">Message sent.</h2>
        <p className="mt-2 text-ink-soft">
          Thank you. It is in my inbox and I usually reply within a couple of days.
        </p>
        <button type="button" className="btn-ghost mt-6" onClick={() => setState('idle')}>
          Send another message
        </button>
      </div>
    )
  }

  const field = (name) => ({
    id: `${id}-${name}`,
    name,
    value: values[name],
    onChange: set,
    onBlur,
    disabled: state === 'sending',
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${id}-${name}-error` : undefined,
    className: 'input',
  })

  const error = (name) =>
    errors[name] ? (
      <p id={`${id}-${name}-error`} className="field-error">
        {errors[name]}
      </p>
    ) : null

  return (
    <form onSubmit={onSubmit} noValidate className="relative space-y-6">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`} className="field-label">
            Name
          </label>
          <input {...field('name')} ref={refs.name} type="text" autoComplete="name" required />
          {error('name')}
        </div>
        <div>
          <label htmlFor={`${id}-email`} className="field-label">
            Email
          </label>
          <input
            {...field('email')}
            ref={refs.email}
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            required
          />
          {error('email')}
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-company`} className="field-label">
          Company or project{' '}
          <span className="normal-case tracking-normal text-ink-faint">(optional)</span>
        </label>
        <input {...field('company')} type="text" autoComplete="organization" />
      </div>

      <div>
        <label htmlFor={`${id}-message`} className="field-label">
          Message
        </label>
        <textarea
          {...field('message')}
          ref={refs.message}
          rows={7}
          maxLength={MAX_MESSAGE}
          required
          className="input min-h-[10rem] resize-y leading-relaxed"
        />
        {error('message')}
      </div>

      {/* Honeypot: hidden from people, tempting for bots. */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        checked={Boolean(values.botcheck)}
        onChange={(e) => setValues((v) => ({ ...v, botcheck: e.target.checked ? '1' : '' }))}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />

      {state === 'error' && (
        <div
          role="alert"
          className="flex gap-3 rounded-lg border border-negative/40 bg-negative/[0.07] p-4 text-sm text-ink"
        >
          <Alert className="mt-0.5 shrink-0 text-negative" />
          <p>
            Your message was not sent. {failure} Please try again, or write to{' '}
            <a
              className="underline decoration-accent underline-offset-2"
              href={`mailto:${siteMetadata.email}`}
            >
              {siteMetadata.email}
            </a>
            . Nothing you typed has been lost.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <button type="submit" disabled={state === 'sending'} className="btn-primary">
          {state === 'sending' ? (
            'Sending…'
          ) : (
            <>
              Send message <ArrowRight size={15} />
            </>
          )}
        </button>
        <p className="text-sm text-ink-faint">Your details are only used to reply to you.</p>
      </div>
    </form>
  )
}

export default ContactForm
