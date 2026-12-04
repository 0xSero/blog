// Names and one-line rules for the entry-screen simulations. Kept apart from the
// simulation code so the page can show the labels before that code has loaded.
const catalog = [
  {
    key: 'physarum',
    name: 'Slime mould',
    rule: 'Each agent follows the strongest trail and leaves its own.',
  },
  {
    key: 'life',
    name: 'Game of Life',
    rule: 'A cell survives with two or three neighbours, and is born with exactly three.',
  },
  {
    key: 'boids',
    name: 'Flocking',
    rule: 'Each bird keeps its distance, matches its neighbours, and stays close.',
  },
  {
    key: 'reaction',
    name: 'Reaction and diffusion',
    rule: 'Two chemicals spread at different speeds while one feeds on the other.',
  },
  {
    key: 'rule110',
    name: 'Rule 110',
    rule: 'Each cell reads itself and two neighbours. That is enough to compute anything.',
  },
  {
    key: 'cyclic',
    name: 'Spiral waves',
    rule: 'Each cell is taken over by the next state in a ring. Noise becomes spirals.',
  },
]

export default catalog
