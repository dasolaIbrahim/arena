# ARENA · project brain

Read this before any work on ARENA. It says what exists and where. Owner decisions, with their words, are in `decisions.md`.

## What ARENA is
A sports-arena booking app for Lagos, dark mode only (owner, 18 Dec). Players find arenas, see who's playing now, book, check in, join tournaments. Owners run courts from a merchant mode and a web dashboard. ARENA staff run an admin portal. We (ARENA Studio) build the front-end prototype only, against a typed mock API. Brand by Prodoktiv: the final brand book arrived 18 Dec 2026 (Live Pin, Signal green primary; type is Sora since 18 Dec 20:30, the book's second edition agrees); its asset package `07_Final_Assets` is still to come.

## Where things are
| What | Where |
|---|---|
| Mission and process | `MASTER_PROMPT.md`, `CLAUDE.md` |
| Request queue | `TODO.md` |
| Business rules, screens, system | `docs/00`–`docs/13`, `docs/screens/` |
| Source documents (BRD v1.1, Design PRD v1.0, **the final brand book `ARENA_Brand_Identity_Final.pdf`**, Logo Book R2, round 1 brand deck, 30 Nov call transcript and Meet summary) | `docs/source/` |
| The brand, folded in: every rule and every delta against the kit | `docs/15_brand_final.md` (canonical), `brand/LOGO.md` (short), `references/brand/` (the owner's Signal swatch, type pairing and the 16-poster gallery, catalogued in its `README.md`) |
| Brand code: Live Pin, badges, sport pins, app icon, lockups (48 grid) and the SVG generator | `packages/brand/`, `brand/svg/` |
| Tokens | `tokens/tokens.json` |
| 66 client references and the catalogue | `references/inbox/`, `references/CATALOG.md`, `references/SYNTHESIS.md` |
| Prior design round: 53 "floodlight-dark" screens (also in the client's Drive folder) | `references/prior-design/floodlight-dark/` |
| Research | `docs/research/` (onboarding, prior-work audit) |
| Skills and local models map | `docs/SKILL_MAP.md` |
| Studio assumptions log | `docs/DECISIONS.md` |
| Studio rituals and roles | `.claude/commands/`, `.claude/agents/` |
| Shots, critiques, usability, gate reviews | `studio/` |
| **Design as it stands** (the current UI, updated on every iteration) | `docs/brain/design.md` |
| **Phase status (19 Dec 2026):** Phases 0, 1 and 2 approved (Phase 2: "i approve them, you can add more components", 18 Dec 21:50); Phase 3 (splash + walkthrough) next | gate docs in `studio/gates/` |
| **The ARENA app on the web** (the phone app as a web build, served under /phone on the one site; its own site, arena-app-fae7, was deleted 22 Dec 2026 at the owner's word; Netlify adds its own "Powered by Netlify" badge on published sites) | built into the one site by `scripts/build-design-site.mjs` (splash and preloads: `scripts/app-shell.mjs`), from a clean checkout of HEAD; players at /phone/home, arena owners at /phone/today; the hub at the site root links to each |
| **Floodlight, the design-system site** (side menu: Overview · Foundations · Web components · Phone components · Brand; built as a light web app; live at https://arena-design-system.netlify.app, not indexed) | `apps/web/app/design-system/`; the brand book it shows: `apps/web/public/brand-book/`; build `scripts/build-design-site.mjs`, deploy `scripts/deploy-netlify.mjs`, site id `scripts/netlify-site.json` |
| Kitchen Sinks (every component, every state; the site shows them one group at a time) | web `apps/web/app/kitchen-sink/`, phone `apps/mobile/src/dev/KitchenSink.tsx` |
| The six explainer videos: contact sheets, transcripts, notes | `references/videos/` (the films themselves stay in Downloads) |
| Studio pages: brand specimen and the Phase 1 tiles | `apps/web/app/studio/brand/`, `apps/web/app/studio/tiles/` (brief: `studio/tiles/brief.md`) |
| Screenshots of any studio page (Playwright) | `scripts/shoot.mjs` |
| Brand colour shares inside each phone frame (the Signal 3-5 % check) | `scripts/palette-share.mjs` |
| The 3D awards: renderer, images, shots (rebuild: `pnpm --filter @arena/brand medals`) | `packages/brand/scripts/medals/`, `apps/mobile/assets/medals/`, `studio/shots/awards-2026-12-22/`; design.md "The awards in 3D" |
| Sharing: the cards, the sheet, the dialog, the pages behind links (rebuild the images: `node scripts/build-share-images.mjs`, run by the site build) | `packages/ui-native/src/share.tsx`, `apps/mobile/src/features/share/`, `packages/ui-web/src/share.tsx`, `apps/web/app/(public)/s/`, `studio/shots/share-2026-12-22/`; design.md "Sharing" |
| The player card, flat: two solid tones per tier, the player behind the panel, flip and tilt; the awards' month medals | `packages/ui-native/src/playercard.tsx`, `apps/mobile/src/features/playercard/`, `apps/mobile/src/dev/kit/PlayerCard.tsx`, `studio/shots/player-card-2026-12-22/` (flat-01 to flat-12, kit-playercard); design.md "The player card, redone and flat"; decisions.md 15:46 and 15:52 |
| Code (from Phase 0 scaffold) | `apps/mobile` (Expo), `apps/web` (Next.js), `packages/*` |

## Outside this folder
- Old Figma UI: file "Arena" (`x21kBzdgAQnY2OXTTwlzX1`), pages General Users Interface and Partners (Arena Owners) Interface. Audited in `docs/01_research.md` §3.
- Google Docs: "Arena BRD" (v1.0, May 2025) and "OLD UI" (no text, images only), owner's Drive.
- Drive folder `1mT5m2yiOZUSy6uzEYABCccg7p9ddxKlw`: the 53 floodlight-dark screens, uploaded 18 Dec 2026.
- Original kit copy: `~/Downloads/arena-studio-kit`.

## Phase status
| Phase | Status |
|---|---|
| 0 · Intake | Done, gate approved 18 Dec 2026 (`studio/gates/phase-0.md`) |
| 1 · Direction (tiles) | Done, tile C picked 18 Dec 2026 20:15; gate answers 21:15 (`studio/gates/phase-1.md`) |
| 2 · Foundations | Done, approved 18 Dec 2026 21:50 ("i approve them, you can add more components"); the design-system site Floodlight went live the same night |
| 3 · Splash + walkthrough | Next |
| 4-11 | Not started |

## How to resume
1. Read `TODO.md` and the latest `studio/gates/phase-N.md`.
2. If the gate has answers from the owner, log them in `decisions.md` with their words, then run the next phase's ritual (`/tiles`, `/screen`, `/gate`).
3. If not, ask for them; never start the next phase without the gate.
