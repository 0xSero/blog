// Content for the Work page and the home page.
// Star counts are not written here: they come from data/github.json
// (refresh with `npm run github:sync`).

export const projects = [
  {
    repo: 'sybil-solutions/local-ai-registry',
    name: 'Local AI Registry',
    blurb:
      'One validated recipe per machine, with the evidence attached. Find the model that runs on your hardware and the exact way to serve it.',
    kind: 'Registry',
  },
  {
    repo: 'sybil-solutions/local-studio',
    name: 'Local Studio',
    blurb:
      'A control panel for vLLM, SGLang, llama.cpp and ExLlamaV3. Launch, watch and tune local models from one place.',
    kind: 'App',
  },
  {
    repo: 'sybil-solutions/inference-optimisation-skill',
    name: 'Inference Optimisation Skill',
    blurb:
      'An agent skill for hill-climbing local LLM serving speed: decode, speculative decoding, prefill, KV cache, startup and time to first token, on any hardware and quantization.',
    kind: 'Agent skill',
  },
  {
    repo: '0xSero/litter',
    name: 'Litter',
    blurb: 'A native iOS and Android client for Codex and Local Studio.',
    kind: 'Mobile app',
    homepage: 'https://kittylitter.app',
  },
  {
    repo: '0xSero/turboquant',
    name: 'TurboQuant',
    blurb:
      'Near-optimal KV cache quantization for LLM inference (3-bit keys, 2-bit values), with Triton kernels and vLLM integration.',
    kind: 'Research',
  },
  {
    repo: 'sybil-solutions/ai-data-extraction',
    name: 'AI Data Extraction',
    blurb:
      'Take back your own history: extract every conversation you have had with Cursor, Codex, Claude Code, Windsurf and Trae.',
    kind: 'Toolkit',
  },
  {
    repo: 'sybil-solutions/skill-distill',
    name: 'Skill Distill',
    blurb:
      'Distill a good Claude Code or Codex session into a skill an open-weight model can follow to reproduce the task.',
    kind: 'Agent skill',
  },
  {
    repo: 'sybil-solutions/codex-shim',
    name: 'Codex Shim',
    blurb: 'A local Responses-API shim that exposes bring-your-own-key models to Codex Desktop.',
    kind: 'Bridge',
  },
  {
    repo: '0xSero/parchi',
    name: 'Parchi',
    blurb: 'Your AI friend, right in your browser.',
    kind: 'Browser extension',
  },
  {
    repo: 'sybil-solutions/glm-flash-lite',
    name: 'GLM Flash Lite',
    blurb:
      'GLM-5.3-Flash in EXL3 on a single 24 GB RTX 3090 and DDR4, with an elastic GPU expert cache, an AVX2 CPU tier and an OpenAI-compatible API.',
    kind: 'Recipe',
  },
  {
    repo: '0xSero/omarchy-local-ai',
    name: 'Local AI for Omarchy',
    blurb:
      'The model validated for your GPU, one button on the bar. Start serves it, and any coding agent opens on it.',
    kind: 'Plugin',
  },
  {
    repo: '0xSero/moe-compress',
    name: 'MoE Compress',
    blurb:
      'Model-agnostic compression automation for mixture-of-experts models: calibration, REAP pruning, quantization, benchmarks and auditable reports.',
    kind: 'Research',
  },
]

// Teams and projects worked with or contributed to.
export const collaborators = [
  { name: 'Ethereum Foundation', href: 'https://ethereum.foundation/' },
  { name: 'ZKSync', href: 'https://zksync.io/' },
  { name: 'Gitcoin', href: 'https://gitcoin.co/' },
  { name: 'Superfluid', href: 'https://superfluid.finance/' },
  { name: 'MakerDAO', href: 'https://makerdao.com/' },
  { name: 'Gnosis', href: 'https://gnosis.io/' },
  { name: 'Lens Protocol', href: 'https://lens.xyz/' },
  { name: 'POKT Network', href: 'https://pokt.network/' },
  { name: 'Tellor', href: 'https://tellor.io/' },
  { name: 'Liquity', href: 'https://liquity.org/' },
  { name: 'Saga', href: 'https://saga.xyz/' },
  { name: 'ElizaOS', href: 'https://elizaos.ai/' },
  { name: 'MiniMax AI', href: 'https://minimax.io/' },
  { name: 'Hey', href: 'https://hey.xyz/' },
  { name: 'Synpress', href: 'https://synpress.io/' },
  { name: 'Cerebras', href: 'https://cerebras.ai/' },
  { name: 'GGML', href: 'https://github.com/ggml-ai/ggml' },
  { name: 'Raid Guild', href: 'https://raidguild.org/' },
  { name: 'Metagame', href: 'https://metagame.wtf/' },
  { name: 'ScopeLift', href: 'https://scopelift.co/' },
  { name: 'Alluo', href: 'https://alluo.finance/' },
  { name: 'DebtDAO', href: 'https://debtdao.finance/' },
  { name: 'Mustang Protocol', href: 'https://mustang.finance/' },
  { name: 'Pangea', href: 'https://pangea.io/' },
  { name: 'NextMeta', href: 'https://nextmeta.io/' },
]

export const testimonials = [
  {
    quote:
      "Sybil Solutions brings a powerful blend of talent, integrity, and genuine curiosity. When they take on a task you can relax, knowing that they'll see it through to completion to the highest standards. I recommend them without a heartbeat's hesitation.",
    author: 'Adrienne',
    role: 'CMO, Gnosis',
  },
  {
    quote:
      'Sybil Solutions are the kind of builders that constantly think multiple steps ahead, identifying issues before they become issues. They take ownership, require no handholding and are a pleasure to work with.',
    author: 'Peter',
    role: 'CEO, NextMeta',
  },
  {
    quote:
      "Working with Sybil Solutions was a pleasure. They delivered a website that met and exceeded our expectations. What impressed me most was their collaborative mindset and ability to work out detailed solutions for complex problems we couldn't solve. Great quality work with very talented and thorough professionals.",
    author: 'Jarrod Frankel',
    role: 'Founder, Pangea',
  },
  {
    quote:
      "Sybil Solutions' unwavering passion is nothing short of contagious. They approach every project with an intensity that inspires everyone around them. Their remarkable ability to transform vision into reality, coupled with their get-it-done attitude, makes them an unstoppable force who consistently deliver exceptional results.",
    author: 'Sayo',
    role: 'Lead Software Developer',
  },
]
