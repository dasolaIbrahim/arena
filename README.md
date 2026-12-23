# ARENA

The front end of ARENA, the home of local sport in Lagos: a phone app for players and arena owners (Expo, React Native),
a web app (Next.js: owner dashboard, admin, public pages) and the design system they share. It runs end to end on a
built-in mock backend today; point it at the real API with one environment variable and nothing else changes.

Live at https://arena-design-system.netlify.app: the website at the root, the prototypes' hub at /hub, the phone app at /phone and the design system (Floodlight) at /design-system. The code: https://github.com/dasolaIbrahim/arena (private). To take the project on, start with the handover, `docs/handover/` (PDF: `docs/handover/ARENA-Handover.pdf`).

## Run it

Needs Node 22 or newer and pnpm 9 (`corepack enable` installs the pinned pnpm). Then:

```bash
pnpm install
pnpm --filter @arena/tokens build      # tokens.json → typed theme + CSS variables (also runs on every build)
pnpm dev:mobile                        # Expo: press w for the web build, i / a for a simulator, or scan the QR in Expo Go
pnpm dev:web                           # Next.js on http://localhost:3000
```

Useful URLs while developing:

| What | Where |
|---|---|
| The phone app on the web | http://localhost:8081 (first run shows the walkthrough) |
| Every phone component in every state | http://localhost:8081/kitchen-sink |
| The design system (Floodlight) | http://localhost:3000/design-system |
| Every web component in every state | http://localhost:3000/design-system/web |

Checks: `pnpm typecheck`, `pnpm test`, `pnpm lint`. The same three run in CI on every push (`.github/workflows/ci.yml`).

## Talk to the real backend

Copy `apps/mobile/.env.example` to `apps/mobile/.env` and `apps/web/.env.example` to `apps/web/.env.local`, then set the
API base URL (`EXPO_PUBLIC_API_URL`, `NEXT_PUBLIC_API_URL`). Leave it empty to stay on the mock. `HANDOFF.md` lists every
endpoint, the request and response shapes (zod schemas in `packages/api`), the realtime channels, and the places where
the prototype still reads fixtures because the contract has no endpoint yet.

## What is where

| Path | What |
|---|---|
| `apps/mobile` | The phone app. Routes in `src/app` (Expo Router), screens in `src/features/<area>`, app state in `src/lib/store.ts`, the API switch in `src/lib/api.ts` |
| `apps/web` | The web app. `/design-system` (Floodlight), `/kitchen-sink`, the owner dashboard (`/m`), admin (`/admin`), public pages |
| `packages/api` | The typed API contract: zod schemas, the `ApiClient` interface, the HTTP adapter |
| `packages/mocks` | The mock backend: Lagos fixtures, the scenario switcher (every state of every screen), fake realtime |
| `packages/tokens` | `tokens/tokens.json` built into theme objects and CSS variables; the only source of colours, type, spacing, motion |
| `packages/brand` | The Live Pin, badges, sport pins, the lockup, the app icon (code-drawn, no font needed) |
| `packages/icons` | One icon set for web and native, drawn by the brand rules |
| `packages/ui-native`, `packages/ui-web` | The component library, twice, same names and props |
| `packages/copy`, `packages/format` | Every UI string; money, time and distance formatting (`₦12,500`, `7 pm`, `2.1 km`) |
| `docs/` | The brief, strategy, design system, motion, screen specs, brand book, build plan; `docs/brain/` is the project's memory |
| `studio/` | Screenshots, critiques, gate reviews, briefs |
| `scripts/` | `build-design-site.mjs` (the one static site: hub, design system, phone app under `/phone`, web dashboard under `/m`), `app-shell.mjs` (the phone app's splash and preloads), `deploy-netlify.mjs`, screenshot and token helpers |

## Deploy

One static site on Netlify (https://arena-design-system.netlify.app), published by GitHub Actions on every merge to `main` (`.github/workflows/deploy.yml`; the token sits in the repository secret `NETLIFY_AUTH_TOKEN`), or from a machine that holds a Netlify token in an env file outside the repo. Its root is the hub, one card per audience: players at `/phone/home`, arena owners at `/phone/today` and `/m/`.

```bash
node scripts/build-design-site.mjs && node scripts/deploy-netlify.mjs --dir apps/web/out --name arena-design-system --env-file <path to .env>
```

## Rules of the house

`CLAUDE.md` holds the locked decisions and the non-negotiables (tokens only, every status is a symbol and words, copy from
`packages/copy`, money through `format.naira`, AA contrast, 44 pt targets). `docs/brain/design.md` is the design as it
stands. Read both before changing a screen.
