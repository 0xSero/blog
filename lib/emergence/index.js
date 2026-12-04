import physarum from './physarum'
import life from './life'
import boids from './boids'
import reaction from './reaction'
import rule110 from './rule110'
import cyclic from './cyclic'
import crystal from './crystal'
import fireflies from './fireflies'
import particles from './particles'
import ants from './ants'

// The simulations shown on the entry screen. Each one is a handful of local
// rules; the pattern on screen is not written anywhere in the code.
const factories = {
  physarum,
  life,
  boids,
  reaction,
  rule110,
  cyclic,
  crystal,
  fireflies,
  particles,
  ants,
}

// The most simulation work one frame may take, out of the 16.7 ms a frame lasts.
const FRAME_BUDGET_MS = 12
// The longest a full-detail warm-up may hold the page.
const WARM_BUDGET_MS = 1000
// Warm-up steps to run before timing a frame. By then the browser has optimised
// the code, and a device that cannot keep up has cost only this much of a wait.
const TRIAL_STEPS = 30

// What this device has shown it can run, remembered for the visit so that choosing
// a simulation again, or resizing the window, does not test it twice.
const proven = new Set()
const strained = new Set()

// The fastest of a few frames. The first ones run slow while the browser is still
// optimising the drawing code, so an average would overstate the cost.
function frameCost(sim, ctx) {
  let best = Infinity
  for (let i = 0; i < 3; i++) {
    const begin = performance.now()
    sim.frame(16.7)
    sim.draw(ctx)
    best = Math.min(best, performance.now() - begin)
  }
  return best
}

// Makes a simulation and runs it ahead off-screen, so the first frame already shows
// structure. With `trial` set it is also timed on the way, and nothing is returned
// if this device cannot animate it smoothly or cannot warm it up in time.
function make(key, env, trial) {
  const sim = (factories[key] || physarum)(env)
  const warmup = env.reduced ? Math.max(sim.warm, 1) * 2 : sim.warm
  const advance = sim.step || (() => sim.frame(100))
  // A still image (reduced motion) has no frames to keep up with.
  const tooSlow = () => !env.reduced && frameCost(sim, trial) > FRAME_BUDGET_MS
  const deadline = performance.now() + WARM_BUDGET_MS * (env.reduced ? 2 : 1)
  for (let i = 0; i < warmup; i++) {
    if (trial && i === TRIAL_STEPS && tooSlow()) return null
    advance()
    if (trial && performance.now() > deadline) return null
  }
  if (trial && warmup <= TRIAL_STEPS && tooSlow()) return null
  return sim
}

/**
 * Build a simulation at the detail this device can animate smoothly.
 *
 * The choice is made here, before anything is shown, by timing the real work on the
 * still-hidden canvas `ctx`. It must never be made later by watching the frame rate.
 * Browsers cap that at 30 a second to save power, so a slow frame rate does not mean
 * a slow device, and changing detail once the simulation is on screen would mean
 * starting it again in front of the visitor.
 */
export function createSimulation(key, env, ctx) {
  if (!env.lowPower && !strained.has(key)) {
    const sim = make(key, env, proven.has(key) ? null : ctx)
    if (sim) {
      // A still image was not timed, so it proves nothing.
      if (!env.reduced) proven.add(key)
      return sim
    }
    strained.add(key)
  }
  return make(key, { ...env, lowPower: true })
}
