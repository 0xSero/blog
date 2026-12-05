# analytics-beacon

A Cloudflare Worker that adds the Cloudflare Web Analytics beacon to the sites whose
code lives elsewhere. Each request is passed to the site unchanged; only successful
HTML pages are touched, to add the beacon before `</body>` and, where the site sends a
Content-Security-Policy, to allow the beacon's script and report URL in it.

| Host                                   | Route (zone)                               | Passes to                        |
| -------------------------------------- | ------------------------------------------ | -------------------------------- |
| `localstudio.ai`, `www.localstudio.ai` | `localstudio.ai/*`, `www.localstudio.ai/*` | Worker `local-studio-site`       |
| `donate.sybilsolutions.ai`             | `donate.sybilsolutions.ai/*`               | Worker `sybil-donate`            |
| `usage.sybilsolutions.ai`              | `usage.sybilsolutions.ai/*`                | Worker `local-ai-usage`          |
| `homeless.sybilsolutions.ai`           | `homeless.sybilsolutions.ai/*`             | Worker `homeless-atlas`          |
| `parchi.ai`                            | `parchi.ai/*`                              | Pages `parchi-website.pages.dev` |

A zone route takes priority over a Worker's custom domain, so the custom domains were
left where they were. `www.sybilsolutions.ai` loads the beacon from the Next.js app
itself, and `local.sybilsolutions.ai` has it in its own build.

Each host reports to its own Web Analytics site (Cloudflare dashboard → Analytics &
Logs → Web Analytics). The tokens in `worker.js` are public; they are sent to every
visitor.

## Deploy

    CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_EMAIL=... CLOUDFLARE_API_KEY=... \
      node infra/analytics-beacon/deploy.mjs

## Adding a site

Create a Web Analytics site for the exact host (the zone-wide "automatic" sites reject
a beacon added by hand), add the host to `SITES` in `worker.js` with its token and a
service binding (add it to `BINDINGS` in `deploy.mjs`) or an `origin`, deploy, then add
a route `host/*` → `analytics-beacon` in the host's zone.

## Undo

Delete the host's route. `homeless.sybilsolutions.ai/*` was already a route; point it
back at `homeless-atlas` instead of deleting it.
