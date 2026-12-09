// The apps page. Everything here is a tool 0xSero uses; the links are the public
// place to open or install each one. `mark` picks a drawing from components/AppMark.

export const apps = [
  {
    id: 'bible',
    name: 'Bible',
    kind: 'Web app · Omarchy plugin',
    status: 'Shipping',
    tagline: 'The whole canon, set as a book.',
    blurb:
      'A typeset reader on the web and in the Omarchy bar: 97 books, from Genesis through the deuterocanon to the Gnostic Gospels, in twelve languages. A library across traditions, a verse of the day, highlights and notes kept on your device. Installs to a phone or a Mac from the browser. No account.',
    tags: ['Web · PWA', 'Qt / QML', '12 languages'],
    href: 'https://www.sybilsolutions.ai/bible/',
    action: 'Read online',
    source: 'https://github.com/sybil-solutions/omarchy-bible',
    meta: 'Web · Linux · Omarchy',
    mark: 'bible',
  },
  {
    id: 'local-ai',
    name: 'Local AI',
    kind: 'Desktop app',
    status: 'Shipping',
    tagline: 'The model your machine can actually run, one click away.',
    blurb:
      'The registry, the server and the app in one window. It finds a recipe for the hardware you have, starts the engine, and hands your coding agent an OpenAI-compatible endpoint on your own machine.',
    tags: ['macOS · Linux', 'NVIDIA · Apple silicon', 'OpenAI API'],
    href: 'https://local.sybilsolutions.ai/download/',
    action: 'Download',
    source: 'https://github.com/sybil-solutions/local-ai-app',
    meta: 'Desktop',
    mark: 'localai',
  },
  {
    id: 'registry',
    name: 'Local AI Registry',
    kind: 'Registry',
    status: 'Live',
    tagline: 'One validated recipe per machine, evidence attached.',
    blurb:
      'Which models fit your GPU, how fast they go, and the exact command that starts them. Every recipe is measured on the card it names, so the number you read is the number you get.',
    tags: ['Recipes', 'Benchmarks', 'Open data'],
    href: 'https://local.sybilsolutions.ai',
    action: 'Open registry',
    source: 'https://github.com/sybil-solutions/local-ai-registry',
    mark: 'registry',
  },
  {
    id: 'studio',
    name: 'Local Studio',
    kind: 'Desktop app',
    status: 'Live',
    tagline: 'A control panel for the engines underneath.',
    blurb:
      'Launch, watch and tune vLLM, SGLang, llama.cpp and ExLlamaV3 from one place. The knobs that matter, in front of you, instead of buried in a shell history.',
    tags: ['vLLM', 'SGLang', 'llama.cpp'],
    href: 'https://localstudio.ai',
    action: 'Open',
    source: 'https://github.com/sybil-solutions/local-studio',
    mark: 'studio',
  },
  {
    id: 'canvi',
    name: 'Canvi',
    kind: 'Tailnet canvas',
    status: 'New',
    tagline: 'A canvas agents can publish to, and people can edit.',
    blurb:
      'Agents publish pages, reports, decks, docs, sheets and whiteboards with one command. People open the link, comment, and edit by hand. One Go binary, no accounts: your tailnet is the login.',
    tags: ['Go', 'Tailscale', 'Agents'],
    href: 'https://github.com/sybil-solutions/canvi',
    action: 'Source',
    mark: 'canvi',
  },
  {
    id: 'sitegeist',
    name: 'Sitegeist',
    kind: 'Browser extension',
    status: 'Live',
    tagline: 'An AI assistant that lives in the browser.',
    blurb:
      'You guide, it executes. Automate the repetitive web work, pull data out of any page, and turn it into the thing you actually needed. Built for collaboration, not autonomy theatre.',
    tags: ['Chrome', 'Agents', 'Automation'],
    href: 'https://sitegeist.ai',
    action: 'Open',
    source: 'https://github.com/0xSero/sitegeist',
    mark: 'sitegeist',
  },
  {
    id: 'parchi',
    name: 'Parchi',
    kind: 'Browser extension',
    status: 'Live',
    tagline: 'A copilot in the side panel.',
    blurb:
      'Chat-driven browser automation in Chrome and Firefox: navigate, read, click, type, extract and summarise without leaving the page you are on.',
    tags: ['Chrome · Firefox', 'Side panel', 'Automation'],
    href: 'https://parchi.ai',
    action: 'Open',
    source: 'https://github.com/0xSero/parchi',
    mark: 'parchi',
  },
  {
    id: 'litter',
    name: 'Litter',
    kind: 'Mobile app',
    status: 'Live',
    tagline: 'The model on your desk, from the phone in your hand.',
    blurb:
      'A native iOS and Android client for Codex and Local Studio. Start a run on the machine that has the GPU, watch it, and keep the thread with you when you leave the room.',
    tags: ['iOS · Android', 'Codex', 'Remote'],
    href: 'https://kittylitter.app',
    action: 'Open',
    source: 'https://github.com/0xSero/litter',
    mark: 'litter',
  },
]

export const featured = apps.slice(0, 2)
export const shelf = apps.slice(2)
