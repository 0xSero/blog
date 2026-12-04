import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import catalog from '@/lib/emergence/catalog'
import siteMetadata from '@/data/siteMetadata'
import { ArrowRight, Sigil } from './icons'

// Set once the visitor has entered, so the screen is shown once per browser session.
// pages/_document.js reads the same key before the page paints.
export const ENTERED_KEY = 'sybil_entered'

const LEAVE_MS = 900
const number = (i) => String(i + 1).padStart(2, '0')
const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const wantsReplay = () => window.location.search.indexOf('intro') > -1

const readColors = () => {
  const style = getComputedStyle(document.documentElement)
  const triplet = (name) => style.getPropertyValue(name).trim().split(/\s+/).map(Number)
  return { bg: triplet('--bg'), accent: triplet('--accent'), ink: triplet('--ink') }
}

/**
 * The entry screen: a full-window simulation and a single way in.
 *
 * It is part of the server-rendered home page, so nothing flashes before it. For
 * visitors who have already entered, a class set on <html> before first paint
 * hides it, and it unmounts as soon as the page is interactive.
 */
export default function Splash() {
  const router = useRouter()
  const [phase, setPhase] = useState('gate') // gate -> leaving -> gone
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState(false) // a simulation has been chosen for this visit
  const [shown, setShown] = useState(-1) // index of the simulation that has drawn a frame
  const canvasRef = useRef(null)
  const enterRef = useRef(null)
  const open = phase !== 'gone'

  // Decide whether the screen applies to this visit.
  useEffect(() => {
    const root = document.documentElement
    if (wantsReplay()) {
      root.classList.remove('entered')
      setPhase('gate')
    } else if (root.classList.contains('entered')) {
      setPhase('gone')
      return
    }
    const asked = new URLSearchParams(window.location.search).get('sim')
    const found = catalog.findIndex((s) => s.key === asked)
    setIndex(found >= 0 ? found : Math.floor(Math.random() * catalog.length))
    setPicked(true)
  }, [router.asPath])

  // While it is up, the page behind it cannot be scrolled, clicked or tabbed into.
  useEffect(() => {
    if (!open) return undefined
    const root = document.documentElement
    const site = document.getElementById('site')
    root.classList.add('splash-open')
    if (site) site.inert = true
    if (enterRef.current) enterRef.current.focus({ preventScroll: true })
    return () => {
      root.classList.remove('splash-open')
      if (site) site.inert = false
      // Hand the keyboard to the page that has just been revealed.
      const main = document.getElementById('content')
      if (main && root.classList.contains('entered')) main.focus({ preventScroll: true })
    }
  }, [open])

  // Run the chosen simulation.
  useEffect(() => {
    if (!open || !picked) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: false })
    const reduced = prefersReducedMotion()
    let alive = true
    let frame = 0
    let sim = null
    let last = 0
    let pointer = null
    let resizeTimer = 0
    let builtWidth = 0
    let builtHeight = 0
    let economy = false // set when the device cannot keep up at full detail
    let measured = 0
    let elapsed = 0

    const tick = (now) => {
      if (!alive || !sim) return
      const dt = Math.min(64, now - last)
      last = now
      // Time the first second. If frames are slow, start again at lower detail.
      if (!economy && measured < 60) {
        measured += 1
        if (measured > 12) elapsed += dt
        if (measured === 60 && elapsed / 48 > 26) {
          economy = true
          build()
          return
        }
      }
      if (pointer) {
        sim.poke(pointer.x, pointer.y)
        pointer = null
      }
      sim.frame(dt)
      sim.draw(ctx)
      frame = requestAnimationFrame(tick)
    }

    const build = async () => {
      const { createSimulation } = await import('@/lib/emergence')
      if (!alive) return
      cancelAnimationFrame(frame)
      const width = window.innerWidth
      const height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      builtWidth = width
      builtHeight = height
      measured = 0
      elapsed = 0
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      sim = createSimulation(catalog[index].key, {
        width,
        height,
        colors: readColors(),
        lowPower: economy || width < 700 || (navigator.hardwareConcurrency || 8) <= 4,
        reduced,
      })
      sim.draw(ctx)
      setShown(index)
      if (reduced) return
      last = performance.now()
      frame = requestAnimationFrame(tick)
    }

    const onPointer = (event) => {
      pointer = { x: event.clientX, y: event.clientY }
    }
    const onResize = () => {
      // Phone browsers resize the window as their toolbars slide; ignore those.
      const dw = Math.abs(window.innerWidth - builtWidth)
      const dh = Math.abs(window.innerHeight - builtHeight)
      if (dw < 2 && dh < 140) return
      clearTimeout(resizeTimer)
      resizeTimer = setTimeout(build, 200)
    }

    build()
    window.addEventListener('pointermove', onPointer, { passive: true })
    window.addEventListener('pointerdown', onPointer, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      cancelAnimationFrame(frame)
      clearTimeout(resizeTimer)
      window.removeEventListener('pointermove', onPointer)
      window.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', onResize)
    }
  }, [open, picked, index])

  const enter = useCallback(
    (event) => {
      if (event) event.preventDefault()
      if (phase !== 'gate') return
      const root = document.documentElement
      try {
        window.sessionStorage.setItem(ENTERED_KEY, '1')
      } catch (error) {
        // Storage can be blocked; the screen simply shows again next time.
      }
      root.classList.add('entering')
      setPhase('leaving')
      window.setTimeout(
        () => {
          root.classList.add('entered')
          root.classList.remove('entering')
          setPhase('gone')
          if (wantsReplay()) router.replace('/', undefined, { shallow: true })
        },
        prefersReducedMotion() ? 0 : LEAVE_MS
      )
    },
    [phase, router]
  )

  useEffect(() => {
    if (phase !== 'gate') return undefined
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Enter' && !event.target.closest('a, button')) enter(event)
      if (event.key === 'ArrowRight') setIndex((i) => (i + 1) % catalog.length)
      if (event.key === 'ArrowLeft') setIndex((i) => (i + catalog.length - 1) % catalog.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, enter])

  if (!open) return null
  const current = catalog[index]

  return (
    <div
      className={`splash ${phase === 'leaving' ? 'splash--leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`Welcome to ${siteMetadata.title}`}
    >
      <canvas
        key={index}
        ref={canvasRef}
        aria-hidden="true"
        className={`splash__canvas ${shown === index ? 'is-on' : ''}`}
      />
      <div className="splash__veil" aria-hidden="true" />

      <div className="splash__center">
        <Sigil size={40} className="splash__sigil text-accent" />
        <p className="splash__title">{siteMetadata.title}</p>
        <p className="eyebrow mt-5">Local AI research and open source</p>
        <a href="#content" ref={enterRef} onClick={enter} className="splash__enter">
          Enter <ArrowRight size={16} />
        </a>
      </div>

      <div className={`splash__foot ${picked ? 'is-on' : ''}`}>
        <p className="splash__caption" aria-live="polite">
          <span className="eyebrow">
            <span className="text-accent">{number(index)}</span>
            <span aria-hidden="true"> / </span>
            {current.name}
          </span>
          <span className="splash__rule">{current.rule}</span>
        </p>
        <div className="splash__picker" role="group" aria-label="Choose a simulation">
          {catalog.map((item, i) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={item.name}
              title={item.name}
            >
              {number(i)}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
