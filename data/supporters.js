// People and companies who have backed the work with grants, compute or tools.
// `logo` is a one-colour SVG in public/static/images/supporters, drawn in the text colour
// so it is white in dark mode and dark in light mode; `aspect` is its width over height.
// Entries without a logo show their name. `description` is optional.
const LOGO = '/static/images/supporters'

const supporters = [
  { name: 'Exo Labs', href: 'https://exolabs.net', logo: `${LOGO}/exo-labs.svg`, aspect: 4 },
  {
    name: 'Omacom Foundation',
    description: 'Premier sponsor of the local AI work, and the grant behind Local AI for Omarchy',
    href: 'https://omarchy.org/news/2026/09/omacom-foundation-to-be-premier-sponsor-of-0xsero/',
    premier: true,
  },
  {
    name: 'Anthropic',
    description: 'Claude Code Warsaw',
    href: 'https://anthropic.com',
    logo: `${LOGO}/anthropic.svg`,
    aspect: 8.781,
  },
  {
    name: 'Factory AI',
    description: 'Droid CLI support',
    href: 'https://factory.ai',
    logo: `${LOGO}/factory-ai.svg`,
    aspect: 6.796,
  },
  {
    name: 'Nvidia',
    description: 'Compute for LLM compressions: Nemotron, Qwen',
    href: 'https://nvidia.com',
    logo: `${LOGO}/nvidia.svg`,
    aspect: 5.382,
  },
  {
    name: 'TNG Technology',
    description: 'Compute for research on LLM compression',
    href: 'https://tngtech.com',
    logo: `${LOGO}/tng-technology.svg`,
    aspect: 6.76,
  },
  {
    name: 'Lambda AI',
    description: 'Compute for GLM-5.1-REAP',
    href: 'https://lambdalabs.com',
    logo: `${LOGO}/lambda.svg`,
    aspect: 4.561,
  },
  {
    name: 'Prime Intellect',
    description: 'Compute for GLM-4.7-REAP',
    href: 'https://primeintellect.ai',
    logo: `${LOGO}/prime-intellect.svg`,
    aspect: 7.641,
  },
  {
    name: 'Hot Aisle',
    description: 'Compute for AMD support in Local Studio',
    href: 'https://hotaisle.com',
    logo: `${LOGO}/hot-aisle.svg`,
    aspect: 3.692,
  },
  {
    name: 'Daft Code',
    href: 'https://daftcode.pl',
    logo: `${LOGO}/daft-code.svg`,
    aspect: 4.115,
  },
  {
    name: 'Aikido Security',
    href: 'https://www.aikido.dev',
    logo: `${LOGO}/aikido.svg`,
    aspect: 4.495,
  },
]

export default supporters
