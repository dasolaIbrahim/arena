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
| Design skills (in the repo), which to load when, and local models | `.claude/skills/`, `docs/SKILL_MAP.md` |
| Studio assumptions log | `docs/DECISIONS.md` |
| Studio rituals and roles | `.claude/commands/`, `.claude/agents/` |
| Shots, critiques, usability, gate reviews | `studio/` |
| **Design as it stands** (the current UI, updated on every iteration) | `docs/brain/design.md` |
| **Phase status (22 Dec 2026, 19:05):** Phases 0 to 8 built and live (0 to 2 gated, 3 to 8 as the owner's batches); 9 Admin not built; 10's website page taken down at the owner's word; 11 polish and proof partly done. Table at the end of this file | gate docs in `studio/gates/` |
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
| **The website's help centre, privacy and terms** (30 guides for players and arena owners as picture cards, search, the draft legal pages) | `apps/web/app/website/help/`, `privacy/`, `terms/`; `apps/web/features/website/help/` and `legal/`; card pictures `apps/web/public/help-cards/`, made by `scripts/capture-help-cards.mjs` from `features/website/help/cards.ts`; copy `packages/copy/src/site.ts`; kit `apps/web/app/kitchen-sink/Help.tsx`; shots `studio/shots/website-help/` and `website-help-cards/`; design.md "The help centre"; decisions.md 07:29 |
| **The website: frame and home** (the root of the live link since 23 Dec 2026, 13:49, with `/players/`, `/owners/`, `/tournaments/`, `/about/`, `/help/`, `/privacy/` and `/terms/`; the hub moved to `/hub/`, and `/website/…` redirects: the header, the full-screen menu, the bank between pages, the footer's lockup, the first-visit loader, the 404; the home in nine sections, on the brand book's photos) | `apps/web/app/website/` (layout, page, not-found, `[...missing]`); `apps/web/features/site/shell/`, `features/site/home/`, `features/site/motion/`; photos `apps/web/public/website/photos/`, screens `public/website/screens/`; copy `packages/copy/src/site.ts`; kit `apps/web/app/kitchen-sink/Website.tsx`; hub shot `public/hub/website.jpg`; `docs/website/direction.md` §0.1 and §19; design.md "The website: frame and home" |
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
| 3 · Splash + walkthrough | Built 19 Dec 2026 (batch 1), iterated with the owner the same morning (Black stage, quieter streets); live |
| 4 · Player core loop P02–P12 | Built 19 Dec (batch 2), iterated through 22 Dec (Home's shelves and accordion, Explore, five tabs); live |
| 5 · Player after booking P13–P17, P23 | Built 19 Dec (batch 3); live |
| 6 · Player social and account P18–P22, P24–P27 | Built 19 Dec (batch 3), grown 22 Dec (tournaments, progress and the 3D awards, the player card, referrals, sharing, password sign-in); live |
| 7 · Merchant mobile M01–M10 | Built 19 Dec (batch 4); the owner start, Add arena, mini tournaments and referrals added 22 Dec; live |
| 8 · Merchant web W01–W16 | Built 22 Dec (batches 5a and 5b) with the owner start at /m/start; live at /m |
| 9 · Admin A01–A09 | Built 22 to 23 Dec (ac97fa9): team sign-in, Overview, Moderation, Disputes, Payments, People, Reports, keyboard-first; A03 and A04 dropped by the no-review rule. Live at /admin. Gate: studio/gates/phase-9.md |
| 10 · Public web PW1–PW3 + OG images | The website page was built, then taken down at the owner's word (22 Dec 13:42, "Only the website page"); the coming-soon page stays; every share link has its OG image. Open: the public site itself, when the owner wants it back |
| 11 · Polish and proof | Done 23 Dec: motion, copy, accessibility and performance audits and their fixes (ac97fa9), the push notification prototype at /push (c77d3bc), the hub three to a row, the handover PDF. The two final critiques were cut at the owner's word to save tokens. Gate: studio/gates/phase-11.md |

Phases 3 to 8 were not gated one by one: from 19 Dec 01:38 the owner directed the build in batches ("build the interfaces one batch after another", 07:45), each shown and deployed as it landed. Status written 22 Dec 2026, 19:05.

## How to resume
1. Read `TODO.md` and the latest `studio/gates/phase-N.md`.
2. If the gate has answers from the owner, log them in `decisions.md` with their words, then run the next phase's ritual (`/tiles`, `/screen`, `/gate`).
3. If not, ask for them; never start the next phase without the gate.
