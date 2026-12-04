import { useRef, useState } from 'react'
import { Check, Copy } from './icons'

const Pre = (props) => {
  const ref = useRef(null)
  const [copied, setCopied] = useState(false)

  const onCopy = async () => {
    const text = ref.current ? ref.current.textContent : ''
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      setCopied(false)
    }
  }

  return (
    <div className="group relative">
      <button
        type="button"
        onClick={onCopy}
        aria-label={copied ? 'Copied' : 'Copy code'}
        className={`absolute right-2 top-2 z-10 inline-flex h-8 items-center gap-1.5 rounded-md border bg-raised px-2 font-mono text-2xs uppercase tracking-label opacity-0 transition focus:opacity-100 group-hover:opacity-100 ${
          copied ? 'border-positive/60 text-positive' : 'border-ink/15 text-ink-soft hover:text-ink'
        }`}
      >
        {copied ? <Check size={13} /> : <Copy size={13} />}
        <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
      </button>
      <pre ref={ref}>{props.children}</pre>
    </div>
  )
}

export default Pre
