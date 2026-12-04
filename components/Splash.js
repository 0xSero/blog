import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import catalog from '@/lib/emergence/catalog'
import quotes from '@/data/splashQuotes'
import siteMetadata from '@/data/siteMetadata'
import { ArrowRight, Sigil } from './icons'

// Set once the visitor has entered, so the screen is shown once per browser session.
// pages/_document.js reads the same key before the page paints.
export const ENTERED_KEY = 'sybil_entered'

const LEAVE_MS = 900
// When the frame rate stays under SLOW_FPS, the canvas is painted with fewer pixels.
// 26 sits below the 30 a second that browsers cap animation at to save power.
const SLOW_FPS = 26
const WATCH_MS = 1500 // how long frames are counted before judging
const SETTLE_MS = 1000 // the page is still loading for the first moments
const STALL_MS = 500 // a gap this long is a hidden tab or a busy page, not a slow frame
const MIN_SCALE = 0.5 // canvas pixels per CSS pixel, at the least
// The scale each simulation settled at, so choosing it again starts from there.
const settled = new Map()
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
  const [quote, setQuote] = useState(0) // which line from the posts is shown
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
    setQuote(Math.floor(Math.random() * quotes.length))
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
  //
  // Once it is on screen it is never built again unless the window changes size:
  // building starts the pattern over, which a visitor sees as the screen restarting.
  // The detail a device can manage is settled before the first frame is shown (see
  // createSimulation). If frames then turn out slow, the canvas keeps its simulation
  // and is painted with fewer pixels.
  useEffect(() => {
    if (!open || !picked) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d', { alpha: false })
    const reduced = prefersReducedMotion()
    const key = catalog[index].key
    let alive = true
    let frame = 0
    let sim = null
    let last = 0
    let pointer = null
    let resizeTimer = 0
    let width = 0
    let height = 0
    let scale = 1 // canvas pixels per CSS pixel
    let background = ''
    let watchFrom = 0 // when the current count of frames began
    let counted = 0

    const size = () => {
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      // A resized canvas is blank, and not every simulation repaints all of it each frame.
      ctx.fillStyle = background
      ctx.fillRect(0, 0, width, height)
    }

    const tick = (now) => {
      if (!alive || !sim) return
      const gap = now - last
      last = now
      // Count the frames in each stretch of WATCH_MS. Too few, and the canvas drops
      // to half its resolution, which is what costs time on a device that draws slowly.
      if (gap > STALL_MS) {
        watchFrom = now
        counted = 0
      } else if (scale > MIN_SCALE && now >= watchFrom) {
        counted += 1
        if (now - watchFrom >= WATCH_MS) {
          if (counted < (SLOW_FPS * WATCH_MS) / 1000) {
            scale = Math.max(MIN_SCALE, scale / 2)
            settled.set(key, scale)
            size()
          }
          watchFrom = now
          counted = 0
        }
      }
      if (pointer) {
        sim.poke(pointer.x, pointer.y)
        pointer = null
      }
      sim.frame(Math.min(64, gap))
      sim.draw(ctx)
      frame = requestAnimationFrame(tick)
    }

    const build = async () => {
      const { createSimulation } = await import('@/lib/emergence')
      if (!alive) return
      cancelAnimationFrame(frame)
      const colors = readColors()
      width = window.innerWidth
      height = window.innerHeight
      background = `rgb(${colors.bg.join(',')})`
      scale = Math.min(window.devicePixelRatio || 1, 2, settled.get(key) || 2)
      size()
      sim = createSimulation(key, { width, height, colors, lowPower: width < 700, reduced }, ctx)
      sim.draw(ctx)
      setShown(index)
      if (reduced) return
      last = performance.now()
      watchFrom = last + SETTLE_MS
      counted = 0
      frame = requestAnimationFrame(tick)
    }

    const onPointer = (event) => {
      pointer = { x: event.clientX, y: event.clientY }
    }
    const onResize = () => {
      // Phone browsers resize the window as their toolbars slide; ignore those.
      const dw = Math.abs(window.innerWidth - width)
      const dh = Math.abs(window.innerHeight - height)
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

  // Each new simulation comes with the next line.
  const choose = useCallback(
    (to) => {
      if (to === index) return
      setIndex(to)
      setQuote((q) => (q + 1) % quotes.length)
    },
    [index]
  )

  // Following a line to its post counts as coming in.
  const leaveForPost = () => {
    try {
      window.sessionStorage.setItem(ENTERED_KEY, '1')
    } catch (error) {
      // Storage can be blocked; the screen simply shows again next time.
    }
    document.documentElement.classList.add('entered')
  }

  useEffect(() => {
    if (phase !== 'gate') return undefined
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Enter' && !event.target.closest('a, button')) enter(event)
      if (event.key === 'ArrowRight') choose((index + 1) % catalog.length)
      if (event.key === 'ArrowLeft') choose((index + catalog.length - 1) % catalog.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [phase, enter, choose, index])

  if (!open) return null
  const line = quotes[quote]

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
        <div className="splash__said" aria-live="polite">
          <figure key={quote} className="splash__quote">
            <blockquote cite={`/blog/${line.slug}`}>
              <p>“{line.text.replace(/'/g, '’')}”</p>
            </blockquote>
            <figcaption className="eyebrow">
              <span className="text-accent" aria-hidden="true">
                —{' '}
              </span>
              <Link href={`/blog/${line.slug}`} onClick={leaveForPost}>
                {line.title}
              </Link>
            </figcaption>
          </figure>
        </div>
        <div className="splash__picker" role="group" aria-label="Choose a simulation">
          {catalog.map((item, i) => (
            <button
              key={item.key}
              type="button"
              onClick={() => choose(i)}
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
