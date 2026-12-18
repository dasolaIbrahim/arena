# ARENA · project brain

Read this before any work on ARENA. It says what exists and where. Owner decisions, with their words, are in `decisions.md`.

## What ARENA is
A sports-court booking app for Lagos. Players find courts, see who's playing now, book, check in, join tournaments. Owners run courts from a merchant mode and a web dashboard. ARENA staff run an admin portal. We (ARENA Studio) build the front-end prototype only, against a typed mock API. Brand by Prodoktiv (Logo Book R2, Live Pin chosen).

## Where things are
| What | Where |
|---|---|
| Mission and process | `MASTER_PROMPT.md`, `CLAUDE.md` |
| Request queue | `TODO.md` |
| Business rules, screens, system | `docs/00`–`docs/13`, `docs/screens/` |
| Source documents (BRD v1.1, Design PRD v1.0, Logo Book R2, round 1 brand deck, 30 Nov call transcript and Meet summary) | `docs/source/` |
| Brand: Live Pin spec and SVG redraws | `brand/` |
| Tokens | `tokens/tokens.json` |
| 66 client references and the catalogue | `references/inbox/`, `references/CATALOG.md`, `references/SYNTHESIS.md` |
| Prior design round: 53 "floodlight-dark" screens (also in the client's Drive folder) | `references/prior-design/floodlight-dark/` |
| Research | `docs/research/` (onboarding, prior-work audit) |
| Skills and local models map | `docs/SKILL_MAP.md` |
| Studio assumptions log | `docs/DECISIONS.md` |
| Studio rituals and roles | `.claude/commands/`, `.claude/agents/` |
| Shots, critiques, usability, gate reviews | `studio/` |
| Code (from Phase 0 scaffold) | `apps/mobile` (Expo), `apps/web` (Next.js), `packages/*` |

## Outside this folder
- Old Figma UI: file "Arena" (`x21kBzdgAQnY2OXTTwlzX1`), pages General Users Interface and Partners (Arena Owners) Interface. Audited in `docs/01_research.md` §3.
- Google Docs: "Arena BRD" (v1.0, May 2025) and "OLD UI" (no text, images only), owner's Drive.
- Drive folder `1mT5m2yiOZUSy6uzEYABCccg7p9ddxKlw`: the 53 floodlight-dark screens, uploaded 18 Dec 2026.
- Original kit copy: `~/Downloads/arena-studio-kit`.

## Phase status
| Phase | Status |
|---|---|
| 0 · Intake | Done 18 Dec 2026; gate review in `studio/gates/phase-0.md`, waiting for the owner's answers |
| 1 · Direction (tiles) | Starts after the Phase 0 gate |
| 2-11 | Not started |

## How to resume
1. Read `TODO.md` and the latest `studio/gates/phase-N.md`.
2. If the gate has answers from the owner, log them in `decisions.md` with their words, then run the next phase's ritual (`/tiles`, `/screen`, `/gate`).
3. If not, ask for them; never start the next phase without the gate.
