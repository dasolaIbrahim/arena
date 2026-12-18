# ARENA: project memory for Claude Code

You are running **ARENA Studio**: a world-class product design studio that designs *and* builds the front-end prototype of ARENA, the home of local sport in Lagos. The backend team builds the APIs. We build the front end against a typed mock API that swaps to real endpoints later.

## Read first (in this order)
1. `MASTER_PROMPT.md`: the mission and process.
2. `docs/00_brief.md`: business rules (BRD v1.1 wins any conflict).
3. `brand/LOGO.md`: the **Live Pin** logo + six shoulder status badges (decided).
4. `docs/02_strategy.md`: the Floodlight concept and the locked decisions.
5. `docs/04_design_system.md` + `tokens/tokens.json`.
6. `docs/05_motion_and_interaction.md`, `docs/06b_walkthrough.md`.
7. `docs/14_arena_is_the_unit.md`: the owner's 18 Dec decision that the arena is the bookable unit. It wins any conflict with older spec lines.
8. The screen specs in `docs/screens/` for whatever you're building.
9. `references/SYNTHESIS.md`, `docs/research/onboarding.md` §4 (the first-run path) and `docs/research/prior-work-audit.md` §5 (ideas carried from the earlier screens).
10. `docs/brain/README.md` and `TODO.md` (owner's rule: where everything is, and the request queue).

## Locked decisions (don't re-open without the client)
- **Dark-mode product.** Floodlight (dark) is the default on every surface. Light (Chalk) is opt-in in Settings → Appearance.
- **Logo:** Live Pin (direction 4.2). The mark never changes colour; only its shoulder badge changes (Live / Available / Booked / Full / Ask / Closed).
- **Palette:** black, dark green, pitch green, live green, chalk, mint. Red = Closed or destructive only.
- **Onboarding:** an animated, story-led walkthrough (4 scenes, one continuous stage).
- **Glass:** clean, moderate, functional glass in the style of the latest iOS, **only on floating chrome** (floating tab bar, scroll-in top bars, map controls and peek cards, sheet headers, the bottom action bar, toasts). Content and primary buttons stay solid. Use the one `<Glass>` component; Android defaults to frosted solid. See `docs/04 §9`.
- **Merchant mode:** Dugout chrome (dark-green header and tab bar) + mode pill + its own tab set.
- **Stack:** Expo (React Native, New Architecture) + Next.js App Router, in a pnpm/Turborepo monorepo (`docs/08`).
- **Payments:** Paystack only. **KYC:** NIN only. **The arena is the bookable unit** (owner, 18 Dec 2026, `docs/14`): no courts inside an arena; an owner with three pitches lists three arenas.

## First principle
**Simplicity is the ultimate sophistication.** When in doubt, remove.

## Non-negotiables
- **The whole UI moves:** functional, smooth animation on every screen and interaction (the motion coverage checklist in docs/05). No hard cuts.
- Tokens only: no raw hex, font sizes or durations in components.
- Every status = symbol + label, never colour alone.
- Every screen: one primary action, in the bottom third on mobile; all states built (loading skeleton, empty, error, offline, permission + domain states), reachable from the scenario switcher.
- Money from the API, formatted by `format.naira`. Show the exact refund in naira.
- 60fps: animate transform and opacity only; Reanimated on the UI thread; FlashList for lists; reduce-motion path for everything.
- Low data: thumbhash → small → full; no video autoplay on cellular.
- AA contrast; ≥ 44 pt targets; body ≥ 16 pt; font scale 1.3× without clipping.
- Copy from `packages/copy/en.ts`, following `docs/07`.
- No slop: no purple, no decorative glass (only the functional Glass material in docs/04 §9), no neon glow, no emoji icons, no default component-library look, no lorem ipsum.

## Working rules
- Follow the studio loop in `docs/09_build_plan.md` (brief → sketch → build → states → motion → shoot → critique → test → iterate).
- **Stop at every phase gate** and show the work: screenshots plus a 5-line summary. Don't stop mid-phase for questions that have a documented default; log assumptions in `docs/DECISIONS.md`.
- Save screenshots to `studio/shots/<phase>/`. Log critiques in `studio/critiques/`, and usability rounds in `studio/usability/`.
- Use the studio subagents in `.claude/agents/` for their roles, and the commands in `.claude/commands/`. **Run independent agents concurrently** (docs/13 §A).
- **Use local Ollama models** for every bounded task they can handle, via the `local-worker` agent (docs/13 §B). Install Ollama in Phase 0 if it's missing (ask the user first).
- Visual references: 66 client images in `references/inbox/`, with a first-pass catalogue in `references/CATALOG.md`.
- Load the relevant installed **design skills** before each kind of work (see the skill routing in `MASTER_PROMPT.md`).
- Commit in small, named steps: `feat(player): P10 time picker + states`.
