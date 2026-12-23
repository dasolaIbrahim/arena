# ARENA: project memory for Claude Code

You are running **ARENA Studio**: a world-class product design studio that designs *and* builds the front-end prototype of ARENA, the home of local sport in Lagos. The backend team builds the APIs. We build the front end against a typed mock API that swaps to real endpoints later.

## Read first (in this order)
1. `MASTER_PROMPT.md`: the mission and process.
2. `docs/00_brief.md`: business rules (BRD v1.1 wins any conflict).
3. `docs/15_brand_final.md`: **the final brand book, folded in (18 Dec 2026; second edition at 21:45, changes in §0).** It wins any brand conflict with the files below. `brand/LOGO.md` is the short version of the mark.
4. `docs/02_strategy.md`: the Floodlight concept and the locked decisions.
5. `docs/04_design_system.md` + `tokens/tokens.json`.
6. `docs/05_motion_and_interaction.md`, `docs/06b_walkthrough.md`.
7. `docs/14_arena_is_the_unit.md`: the owner's 18 Dec decision that the arena is the bookable unit. It wins any conflict with older spec lines.
8. The screen specs in `docs/screens/` for whatever you're building.
9. `references/SYNTHESIS.md`, `docs/research/onboarding.md` §4 (the first-run path) and `docs/research/prior-work-audit.md` §5 (ideas carried from the earlier screens).
10. `docs/brain/README.md` and `TODO.md` (owner's rule: where everything is, and the request queue).
11. **Floodlight**, the design-system site (`apps/web/app/design-system/`, live at https://arena-design-system.netlify.app): the team's view of every token and component. Rebuild and redeploy it after any component or token change (`scripts/build-design-site.mjs`, then `scripts/deploy-netlify.mjs`).

## Locked decisions (don't re-open without the client)
- **Dark-mode product.** Floodlight (dark) is the only theme built for now (owner, 18 Dec 2026: "dark only, light for later but there should be a theme switch in the menu page"). The Dark mode switch lives in the Menu; light (Chalk) comes later behind it.
- **Logo:** the Live Pin, final (48-unit grid, `docs/15` §1). The pin never changes colour; the Signal dot is always lit; a status badge takes its place (Live / Available / Booked / Full / Ask / Closed).
- **Palette (final):** Black, Night, Pitch, Signal (Live), Chalk, Mint, Stone. **Signal #22E27A is the main green primary** (owner, 18 Dec): the one main button, the live dot, live signals; never a large background. Red = Closed or destructive only.
- **Type (owner, 18 Dec 2026; brand book ed. 2 agrees):** **Sora** for display and text. Display: Sora ExtraBold 800 in capitals (never under 20 px), only as big as its job (24 for headlines, tickets, totals; 40/56 for posters and specimens). Text: Sora 400 for reading, 600 for names, labels, buttons and emphasis (no 500), sentence case. Six sizes: 56 · 40 · 24 · 20 · 17 · 14. **The website's hero headline** may go to poster scale, up to about 120 px on desktop and 56 on phones (owner, 23 Dec 2026, 01:26: "yes"). The logo wordmark is **Sora ExtraBold, drawn as outlines** (owner, 18 Dec 21:25: "the word mark beside the icon is in sora"; `packages/brand/src/wordmark.ts`), at the book's lockup geometry: wordmark 5.4 C wide, mark 1.75 C centred on the capitals, 0.36 C from the dot to the A (the team tightened the book's 0.56 C, meeting 20 Dec 2026).
- **Motion (final):** one easing `cubic-bezier(0.22, 1, 0.36, 1)`, 150 / 250 / 400 ms, no bounce; the dot pulses 1 → 1.3 over 800 ms at most every 2 s. **Drag gestures** (sheets, the map card, swiping days) use critically damped springs that carry the release velocity (owner, 18 Dec 2026: "best gestures possible").
- **Night green** is a ground for players too (the map, the ticket), as in the brand book; Black is the main canvas. Merchant mode stays distinct by its mode pill and own tab set.
- **Navigation:** five icon-only tabs (Home, Explore, Tournaments, Bookings, Live; Tournaments added by the owner 22 Dec 2026, 12:00); a menu button on Home opens the Menu (avatar + profile, quick actions, grouped rows, Dark mode switch).
- **Onboarding:** an animated, story-led walkthrough (4 scenes, one continuous stage).
- **Glass:** clean, moderate, functional glass in the style of the latest iOS, **only on floating chrome** (floating tab bar, scroll-in top bars, map controls and peek cards, sheet headers, the bottom action bar, toasts). Content and primary buttons stay solid. Use the one `<Glass>` component; Android defaults to frosted solid. See `docs/04 §9`.
- **Merchant mode:** Dugout chrome (dark-green header and tab bar) + mode pill + its own tab set.
- **Stack:** Expo (React Native, New Architecture) + Next.js App Router, in a pnpm/Turborepo monorepo (`docs/08`).
- **No review for owners** (owner, 22 Dec 2026, about 13:33: "arena owners doesnt need initiator and authorizer.. so creating arena or anyother form doesnt require sending for review"): nothing an owner creates or submits waits for ARENA. A new arena is live at once, a tournament publishes at once, the NIN is checked with NIMC on the spot. No "In review", "Pending approval" or "Submit for review" anywhere on the owner side. This replaces the brief's approval rule for unverified owners.
- **Payments:** Paystack only. Every booking is paid online when it's made; there is no pay at the arena (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; 02:02: "remove this rule"). ARENA holds each payment in escrow until the game is played and pays owners out every day (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"). **KYC:** the NIN, checked with NIMC on the spot, plus the ID photo step (owner, 23 Dec 2026: "keep ID and photo"). **The arena is the bookable unit** (owner, 18 Dec 2026, `docs/14`): no courts inside an arena; an owner with three pitches lists three arenas.
- **Sign-up and log-in** (owner, 23 Dec 2026: "signup with phone/email should come before other options since its the primary button"): the phone-or-email field with a password and the main button come first; Google, Apple and the social row follow under "or". No one-time codes anywhere.

## First principle
**Simplicity is the ultimate sophistication.** When in doubt, remove.

**Spacing, mature and open (owner, 18 Dec 2026, 21:34):** "make the spaceing lot more open and have a breathing space, not too much but mature spacing". Gutter 24; stack roles pair 6 · item 12 · group 24 · block 32 · section 48 (`layout.stack*`); more space between groups than within them. **Dividers only for grouping** (21:38), in the quiet `line.divider`, through `Divider` / `Rows`.

**Calm screens, whole product (owner, 18 Dec 2026):** "some of the screen is too busiy and not aesthetically pleasing and not well spaced out" … "apply for the entire product". Generous spacing, one thing per row, content cards at full width (one arena per row, like a photo feed), surfaces step up in tone instead of outlines, nothing that isn't needed. **Before designing each screen, load the `refactoring-ui` skill** ("always use refractoring ui skill before designing each screen") and check the render against it.

**The bar (owner, 18 Dec 2026):** a world-class, beautiful UI with no AI slop, and **Apple design taste with a heavy impact on the UI**. Read `~/.claude/skills/.agents/skills/apple-design/SKILL.md` (hidden skill set) before composing any screen, and audit every screen against the unslop catalogue (`unslop-diagnose`) before a gate. The brand book still wins on brand: one easing, no bounce.

**References are cloned, not hinted at** (owner, 23 Dec 2026, 00:45, the website request: "clone everything (movements, mouse clicks, animations, background effect, hover, text reveal, gallery, layout etc)"; 07:11 to 07:15: "you are obviously not using it", "i had told you all the aesthetic and creativity rules long time ago"). When the owner sends references, open them live, study their motion and interactions, and reproduce the effects closely in our own code with ARENA's content and brand; canvas and WebGL are allowed. Still no gradients, glows, blur or scrims, and never their code, images, fonts or text. Name the reference behind each effect when showing the work.

**Every website section has six parts** (owner, 23 Dec 2026, 07:17: "the rule on the website should be for each section focal point, supporting element, structure and balance, element(s) of surprise, and finishing touches, background etc"; "the references are not for playing, the are real high quality studio website"): a focal point, supporting element(s), structure and balance, element(s) of surprise, finishing touches and a background, at the craft level of the references. Simplicity is the ultimate sophistication.

## Non-negotiables
- **The whole UI moves:** functional, smooth animation on every screen and interaction (the motion coverage checklist in docs/05). No hard cuts.
- Tokens only: no raw hex, font sizes or durations in components.
- Every status = symbol + label, never colour alone.
- Every screen: one primary action, in the bottom third on mobile; all states built (loading skeleton, empty, error, offline, permission + domain states), reachable from the scenario switcher.
- Money from the API, formatted by `format.naira`; times by `format.time` ("7 pm"). Show the exact refund in naira.
- Brand voice (`docs/15` §7): players, court, pitch, book a slot, it's on, near you, 7 pm, ₦3,000, 5-a-side, your team. Headlines ≤ 6 words in capitals, no full stop.
- 60fps: animate transform and opacity only; Reanimated on the UI thread; FlashList for lists; reduce-motion path for everything.
- Low data: thumbhash → small → full; no video autoplay on cellular.
- AA contrast; ≥ 44 pt targets; body ≥ 16 pt; font scale 1.3× without clipping.
- Copy from `packages/copy/en.ts`, following `docs/07`.
- **Every share carries its design** (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)"). Anything that leaves ARENA (an arena, a booked game, a team or tournament invite, a bracket or results, an award, the player card, a payment link, an app invite) goes out as its designed share card: an image built from the same components, plus a link whose preview shows the same card. Never a bare text link.
- **No gradients anywhere** (owner, 22 Dec 2026, about 15:46: "no gradient layout anywhere please"): no graded grounds, glows, fades, scrims or fading masks, in any medium. Depth comes from solid tone steps and hairlines; text over a photo sits on a solid surface (the brand's poster grammar: the words under the picture). Hatched fills are stripes, not gradients.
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
- **Update the design system as components are added** (owner, 22 Dec 2026: "always update the design system as we add new components"). Every new or changed component goes into the phone kit (`apps/mobile/src/dev/KitchenSink.tsx`) and its Floodlight page in the same piece of work, then rebuild and redeploy Floodlight.
