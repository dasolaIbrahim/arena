# ARENA · project brain

Read this before any work on ARENA. It says what exists and where. Owner decisions, with their words, are in `decisions.md`.

## What ARENA is
A sports-arena booking app for Lagos, dark mode only (owner, 18 Dec). Players find arenas, see who's playing now, book, check in, join tournaments. Owners run courts from a merchant mode and a web dashboard. ARENA staff run an admin portal. We (ARENA Studio) build the front-end prototype only, against a typed mock API. Brand by Prodoktiv: the final brand book arrived 18 Dec 2026 (Live Pin, Signal green primary, Archivo Expanded + Inter Tight); its asset package `07_Final_Assets` is still to come.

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
| **Phase status (18 Dec 2026, 20:55):** Phase 1 at its gate; owner picked tile C (Minimal, Apple-calm); Sora is the UI type; gate doc `studio/gates/phase-1.md`, critique `studio/critiques/tile-c-2026-12-18.md`, shots `studio/shots/phase1/r4-c*.png` | waiting on the 5 gate decisions |
| Studio pages: brand specimen and the Phase 1 tiles | `apps/web/app/studio/brand/`, `apps/web/app/studio/tiles/` (brief: `studio/tiles/brief.md`) |
| Screenshots of any studio page (Playwright) | `scripts/shoot.mjs` |
| Brand colour shares inside each phone frame (the Signal 3-5 % check) | `scripts/palette-share.mjs` |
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
| 1 · Direction (tiles) | In progress since 18 Dec 2026 |
| 2-11 | Not started |

## How to resume
1. Read `TODO.md` and the latest `studio/gates/phase-N.md`.
2. If the gate has answers from the owner, log them in `decisions.md` with their words, then run the next phase's ritual (`/tiles`, `/screen`, `/gate`).
3. If not, ask for them; never start the next phase without the gate.
