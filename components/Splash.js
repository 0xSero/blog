import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'
import Link from 'next/link'
import catalog from '@/lib/emergence/catalog'
import quotes from '@/data/splashQuotes'
import siteMetadata from '@/data/siteMetadata'
import { ArrowRight, Sigil } from './icons'

// Where Enter leads: the rest of the site starts here.
export const HOME = '/home'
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

const readColors = () => {
  const style = getComputedStyle(document.documentElement)
  const triplet = (name) => style.getPropertyValue(name).trim().split(/\s+/).map(Number)
  return { bg: triplet('--bg'), accent: triplet('--accent'), ink: triplet('--ink') }
}

/**
 * The entry screen, which is the whole of the page at /. A full-window simulation,
 * a line from one of the posts and a single way in, to /home.
 *
 * It shows on every visit to /. Without JavaScript, Enter is a plain link.
 */
export default function Splash() {
  const router = useRouter()
  const [leaving, setLeaving] = useState(false)
  const [index, setIndex] = useState(0)
  const [quote, setQuote] = useState(0) // which line from the posts is shown
  const [picked, setPicked] = useState(false) // a simulation has been chosen for this visit
  const [shown, setShown] = useState(-1) // index of the simulation that has drawn a frame
  const canvasRef = useRef(null)
  const enterRef = useRef(null)

  // Choose a simulation (or the one named by ?sim=) and a line for this visit.
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get('sim')
    const found = catalog.findIndex((s) => s.key === asked)
    setIndex(found >= 0 ? found : Math.floor(Math.random() * catalog.length))
    setQuote(Math.floor(Math.random() * quotes.length))
    setPicked(true)
    router.prefetch(HOME)
  }, [router])

  // The screen fills the window and does not scroll; the keyboard starts on Enter.
  useEffect(() => {
    const root = document.documentElement
    root.classList.add('splash-open')
    if (enterRef.current) enterRef.current.focus({ preventScroll: true })
    return () => root.classList.remove('splash-open')
  }, [])

  // Run the chosen simulation.
  //
  // Once it is on screen it is never built again unless the window changes size:
  // building starts the pattern over, which a visitor sees as the screen restarting.
  // The detail a device can manage is settled before the first frame is shown (see
  // createSimulation). If frames then turn out slow, the canvas keeps its simulation
  // and is painted with fewer pixels.
  useEffect(() => {
    if (!picked) return undefined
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
  }, [picked, index])

  const enter = useCallback(
    (event) => {
      // Let a modified click open /home in a new tab or window as usual.
      if (event && (event.metaKey || event.ctrlKey || event.shiftKey || event.button > 0)) return
      if (event) event.preventDefault()
      if (leaving) return
      setLeaving(true)
      window.setTimeout(() => router.push(HOME), prefersReducedMotion() ? 0 : LEAVE_MS)
    },
    [leaving, router]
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

  useEffect(() => {
    if (leaving) return undefined
    const onKey = (event) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (event.key === 'Enter' && !event.target.closest('a, button')) enter(event)
      if (event.key === 'ArrowRight') choose((index + 1) % catalog.length)
      if (event.key === 'ArrowLeft') choose((index + catalog.length - 1) % catalog.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [leaving, enter, choose, index])

  const line = quotes[quote]

  return (
    <main
      className={`splash ${leaving ? 'splash--leaving' : ''}`}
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
        <a href={HOME} ref={enterRef} onClick={enter} className="splash__enter">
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
              <Link href={`/blog/${line.slug}`}>{line.title}</Link>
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
    </main>
  )
}
