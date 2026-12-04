import physarum from './physarum'
import life from './life'
import boids from './boids'
import reaction from './reaction'
import rule110 from './rule110'
import cyclic from './cyclic'

// The simulations shown on the entry screen. Each one is a handful of local
// rules; the pattern on screen is not written anywhere in the code.
const factories = { physarum, life, boids, reaction, rule110, cyclic }

export function createSimulation(key, env) {
  const make = factories[key] || physarum
  const sim = make(env)
  // Run ahead off-screen so the first frame already shows structure.
  const warmup = env.reduced ? Math.max(sim.warm, 1) * 2 : sim.warm
  const advance = sim.step || (() => sim.frame(100))
  for (let i = 0; i < warmup; i++) advance()
  return sim
}
