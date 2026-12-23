The project started from the ARENA Studio kit, a folder the owner prepared before opening Claude Code on 18 December 2026; the master prompt was pasted into it. Its README is reproduced below as it was delivered, followed by the kit's file tree. Every file in it lives on in the repository (the docs under `docs/`, the brand under `brand/`, the rituals under `.claude/`), updated as the work went. The repository's first commit (`e213a7d`, 18 December 2026) keeps them as they stood on day one: `git show e213a7d:<path>` prints any of them. The files that carry the method are reproduced in full after the tree; the rest are ARENA's own brief, research and specs. Where the kit named Archivo, these pages now say Sora, the typeface the project uses.

## The kit's README, as delivered


Everything Claude Code needs to design and build the ARENA front-end prototype like a world-class studio.

## How to use it
1. Create (or open) the repo folder. Copy **everything in this kit** into its root, including the hidden `.claude/` folder.
2. Your 66 visual references are already in `references/inbox/`; add more any time. Optionally, add `references/inbox/notes.md` with a line per image on what you like about it.
3. Open Claude Code in that folder and paste the contents of **`MASTER_PROMPT.md`**. (CLAUDE.md loads automatically.)
4. Claude Code runs Phase 0 (intake + reference synthesis + skill map) and stops at the gate for your review. From then on it works phase by phase and stops for your approval at each gate.

## What's inside
| Path | What |
|---|---|
| `MASTER_PROMPT.md` | The prompt to paste into Claude Code |
| `CLAUDE.md` | Project memory: locked decisions, non-negotiables, rules |
| `docs/00_brief.md` | Consolidated brief from BRD v1.1, the Design PRD, Logo Book R2 and BRD v1.0 |
| `docs/01_research.md` | Lagos context, personas, old-Figma audit, competitive teardown, insights |
| `docs/02_strategy.md` | The "Floodlight" creative concept, anti-goals, decisions on the PRD's open questions |
| `docs/03_ia_and_flows.md` | IA for all 4 surfaces, navigation, 10 critical flows |
| `docs/04_design_system.md` + `tokens/tokens.json` | Colour (contrast-checked), type, space, radius, elevation, the component inventory |
| `docs/05_motion_and_interaction.md` | Motion rules, signature moments, gestures, haptics |
| `docs/06b_walkthrough.md` | The splash + animated walkthrough, scene by scene |
| `docs/screens/` | Specs for all 65 screens (player, merchant mobile, merchant web, admin, public) |
| `docs/07–11` | Copy and voice, architecture and API contract, build plan, quality and testing, open questions |
| `brand/LOGO.md` + `brand/svg/` | The Live Pin spec + redrawn SVGs (mark, 6 status badges × 2 themes, app icon) |
| `.claude/agents/` | 10 studio roles as subagents |
| `.claude/commands/` | Studio rituals: /intake /tiles /screen /critique /qa /usability /gate |
| `references/inbox/` | **The client's 66 visual reference screenshots** |
| `references/CATALOG.md` | The studio's first-pass read of every reference: patterns, where each one lands in ARENA, what to steal, what to avoid |
| `references/README.md` | Reference intake protocol |
| `docs/12_onboarding_research.md` | Brief to research Sweet, Kegel apps and other standout onboarding |
| `docs/13_agents_and_local_models.md` | Running agents concurrently + using local Ollama models |
| `scripts/ollama.sh`, `scripts/ollama-vision.sh` | Helpers for calling local models |

## Client decisions captured
- Dark-mode product (Floodlight default); light is opt-in.
- Logo: the Live Pin direction with its six shoulder status badges.
- An animated, story-led walkthrough.
- Clean, moderate, functional glass (latest-iOS style) on floating chrome only.
- The whole UI has functional, smooth, animated movement.
- Simplicity is the ultimate sophistication (the first principle).
- Agents run concurrently; local Ollama models handle bounded tasks.
- Onboarding research (Sweet, Kegel apps and others) feeds the walkthrough.

Replace `brand/svg/` with Prodoktiv's master files when they arrive (keep the filenames).

## The kit's files

```
arena-studio-kit/
├── .claude/
│   ├── agents/
│   │   ├── creative-director.md
│   │   ├── design-critic.md
│   │   ├── design-systems-engineer.md
│   │   ├── frontend-engineer.md
│   │   ├── interaction-designer.md
│   │   ├── local-worker.md
│   │   ├── motion-designer.md
│   │   ├── qa-accessibility.md
│   │   ├── ux-researcher.md
│   │   ├── ux-writer.md
│   │   └── visual-designer.md
│   └── commands/
│       ├── critique.md
│       ├── gate.md
│       ├── intake.md
│       ├── qa.md
│       ├── screen.md
│       ├── tiles.md
│       └── usability.md
├── brand/
│   ├── svg/   (15 SVGs: the mark, six status badges in two themes, the sport pins, the app icon)
│   └── LOGO.md
├── docs/
│   ├── screens/
│   │   ├── admin_and_public.md
│   │   ├── merchant_mobile.md
│   │   ├── merchant_web.md
│   │   └── player.md
│   ├── 00_brief.md
│   ├── 01_research.md
│   ├── 02_strategy.md
│   ├── 03_ia_and_flows.md
│   ├── 04_design_system.md
│   ├── 05_motion_and_interaction.md
│   ├── 06b_walkthrough.md
│   ├── 07_content_and_copy.md
│   ├── 08_architecture_and_data.md
│   ├── 09_build_plan.md
│   ├── 10_quality.md
│   ├── 11_open_questions.md
│   ├── 12_onboarding_research.md
│   └── 13_agents_and_local_models.md
├── references/
│   ├── inbox/   (66 reference images)
│   ├── CATALOG.md
│   └── README.md
├── scripts/
│   ├── ollama-vision.sh
│   └── ollama.sh
├── tokens/
│   └── tokens.json
├── CLAUDE.md
├── MASTER_PROMPT.md
└── README.md
```

## `CLAUDE.md`: the kit's project memory

### ARENA: project memory for Claude Code

You are running **ARENA Studio**: a world-class product design studio that designs *and* builds the front-end prototype of ARENA, the home of local sport in Lagos. The backend team builds the APIs. We build the front end against a typed mock API that swaps to real endpoints later.

#### Read first (in this order)
1. `MASTER_PROMPT.md`: the mission and process.
2. `docs/00_brief.md`: business rules (BRD v1.1 wins any conflict).
3. `brand/LOGO.md`: the **Live Pin** logo + six shoulder status badges (decided).
4. `docs/02_strategy.md`: the Floodlight concept and the locked decisions.
5. `docs/04_design_system.md` + `tokens/tokens.json`.
6. `docs/05_motion_and_interaction.md`, `docs/06b_walkthrough.md`.
7. The screen specs in `docs/screens/` for whatever you're building.
8. `references/SYNTHESIS.md` (once written).

#### Locked decisions (don't re-open without the client)
- **Dark-mode product.** Floodlight (dark) is the default on every surface. Light (Chalk) is opt-in in Settings → Appearance.
- **Logo:** Live Pin (direction 4.2). The mark never changes colour; only its shoulder badge changes (Live / Available / Booked / Full / Ask / Closed).
- **Palette:** black, dark green, pitch green, live green, chalk, mint. Red = Closed or destructive only.
- **Onboarding:** an animated, story-led walkthrough (4 scenes, one continuous stage).
- **Glass:** clean, moderate, functional glass in the style of the latest iOS, **only on floating chrome** (floating tab bar, scroll-in top bars, map controls and peek cards, sheet headers, the bottom action bar, toasts). Content and primary buttons stay solid. Use the one `<Glass>` component; Android defaults to frosted solid. See `docs/04 §9`.
- **Merchant mode:** Dugout chrome (dark-green header and tab bar) + mode pill + its own tab set.
- **Stack:** Expo (React Native, New Architecture) + Next.js App Router, in a pnpm/Turborepo monorepo (`docs/08`).
- **Payments:** Paystack only. **KYC:** NIN only. **Arena → courts** model.

#### First principle
**Simplicity is the ultimate sophistication.** When in doubt, remove.

#### Non-negotiables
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

#### Working rules
- Follow the studio loop in `docs/09_build_plan.md` (brief → sketch → build → states → motion → shoot → critique → test → iterate).
- **Stop at every phase gate** and show the work: screenshots plus a 5-line summary. Don't stop mid-phase for questions that have a documented default; log assumptions in `docs/DECISIONS.md`.
- Save screenshots to `studio/shots/<phase>/`. Log critiques in `studio/critiques/`, and usability rounds in `studio/usability/`.
- Use the studio subagents in `.claude/agents/` for their roles, and the commands in `.claude/commands/`. **Run independent agents concurrently** (docs/13 §A).
- **Use local Ollama models** for every bounded task they can handle, via the `local-worker` agent (docs/13 §B). Install Ollama in Phase 0 if it's missing (ask the user first).
- Visual references: 66 client images in `references/inbox/`, with a first-pass catalogue in `references/CATALOG.md`.
- Load the relevant installed **design skills** before each kind of work (see the skill routing in `MASTER_PROMPT.md`).
- Commit in small, named steps: `feat(player): P10 court lanes picker + states`.

## `docs/09_build_plan.md`: the studio loop and the phases

### 09 · Studio process & phased build plan

The studio works in **phases with gates**. A gate is a stop point: Claude Code shows the work (screenshots, screen recordings, a short summary) and **waits for the client's go-ahead** before the next phase. Inside a phase, work autonomously.

#### The studio loop (every screen, every component)
```
BRIEF  → read the screen spec + relevant system docs + reference synthesis
SKETCH → write a 5-line layout intent (hierarchy, primary action, signature element) in the PR/commit notes
BUILD  → tokens only, components from the kit, real copy from copy/en.ts, mock data via ApiClient
STATES → build every state (base + domain) wired to the scenario switcher
MOTION → add the specified motion; verify reduce-motion path
SHOOT  → screenshot (Expo web / Playwright) in Chalk + Floodlight, 375 and 430 widths (web: 1280 and 1440, plus 390 for public)
CRIT   → run /critique: Creative Director + Design Critic score against the rubric; fix anything < 4
TEST   → /usability-walkthrough with personas; /qa checklist (a11y, perf, copy)
ITERATE→ fix, re-shoot, log the decision in docs/DECISIONS.md
```

#### Phases

| Phase | Scope | Exit gate (client review) |
|---|---|---|
| **0 · Discovery & intake** | **Run in parallel:** reference synthesis of all 66 images · onboarding research (`docs/12`) · Ollama install + model pull (`docs/13`) · monorepo scaffold. Also: read every doc. Run the skill inventory (map the installed skills to studio roles). **Reference intake** (`references/README.md`) → `references/SYNTHESIS.md`. Write `docs/DECISIONS.md` (start). Confirm the API status with the backend (types / OpenAPI?) | Synthesis + any changes it proposes to the Floodlight direction |
| **1 · Direction (style tiles)** | Build **3 style tiles** as one Next.js page (`/studio/tiles`): the same 4 sample UI pieces (arena card, court lanes, checkout bottom bar, matchday ticket) + type + colour + motion sample, each in a different interpretation of Floodlight informed by the references (A: faithful to these docs, B: more editorial and poster-led, C: more minimal and Apple-calm). All three use the Live Pin brand. | **Client picks a tile** (or a mix). Lock the direction in DECISIONS.md |
| **2 · Foundations** | Monorepo scaffold; tokens build; fonts; icons; brand package (Logo, PinMark with six statuses, MapPin per sport); all components in the `04` inventory with all states; **Kitchen Sink** screens (mobile + web); format + copy packages with tests; mock API + scenario switcher + fake realtime | Kitchen Sink review (both themes) |
| **3 · Splash + animated walkthrough** | P00–P01 per `06b_walkthrough.md`, mobile + the web hero version | Screen recording review |
| **4 · Player core loop** | P02–P12: sign up, OTP, location, Home, map, list, filters, arena detail, picker, checkout (all hold and payment states), confirmed ticket | Clickable prototype on device (Expo) + recording of F1 and F2 |
| **5 · Player after booking** | P13–P17, P23: bookings, detail, **check-in radar**, cancel + refund preview, strike & dispute, review | Recording of F3, F4, F5 |
| **6 · Player social & account** | P18–P22, P24–P27: tournaments, bracket, feed, create post, notifications, profile, saved, become a merchant | Review |
| **7 · Merchant mobile** | M01–M10 with Dugout chrome; realtime sync demo (two devices or tabs) | Recording of F6, F7, F10 |
| **8 · Merchant web** | W01–W16 | Review at 1280 / 1440 |
| **9 · Admin** | A01–A09 with keyboard flows | Keyboard-only walkthrough recording |
| **10 · Public web** | PW1–PW3 + OG images | Lighthouse + WhatsApp preview test |
| **11 · Polish & proof** | Motion pass, copy pass, a11y audit, perf audit on low-end Android, final critique of all 65 screens + 1 walkthrough; handoff docs (`HANDOFF.md`: component API, how to swap mock → http per endpoint, token pipeline, known gaps) | Final sign-off |

#### Definition of done (per screen)
- [ ] Matches the spec's goal and has exactly one primary action, in the bottom third (mobile).
- [ ] Tokens only (a lint rule bans raw hex, px font sizes and ms durations outside `packages/tokens`).
- [ ] All relevant states implemented and reachable from the scenario switcher.
- [ ] Both themes (and merchant chrome where relevant) pass contrast; tap targets ≥ 44.
- [ ] Screen reader labels and order checked; font scale 1.3× doesn't clip.
- [ ] Motion matches `05`; reduce motion verified; no jank in a perf trace.
- [ ] Copy from `copy/en.ts`; money, time, date and distance via `format`.
- [ ] Critique score ≥ 4 on every rubric line (`docs/10_quality.md`).
- [ ] Screenshots saved to `studio/shots/<phase>/<screen>-<theme>.png`.

## `docs/10_quality.md`: the critique rubric, the QA checklist and the usability personas

### 10 · Quality: critique rubric, QA checklists, usability testing

#### A. Critique rubric (Creative Director + Design Critic; score 1–5; anything < 4 must be fixed)

| # | Dimension | 5 looks like |
|---|---|---|
| 1 | **Purpose & hierarchy** | In 3 s you know what this screen is and what to do. One clear focal point. Secondary info is clearly secondary |
| 2 | **Layout & rhythm** | 4-pt grid; group spacing ≥ 2× inner spacing; aligned edges; nothing floating randomly; the thumb zone is respected |
| 3 | **Typography** | ≤ 3 sizes per card; Expanded only for display and numbers; tabular numerals; no orphans in headlines; line length 45–75 characters on web |
| 4 | **Colour discipline** | Live green ≤ ~5% and only for go or live; red only for Closed or destructive; the status system is used correctly with symbols |
| 5 | **Brand signature** | At least one Floodlight element is present and earned (pin, lanes, ticket, chalk line, scoreboard digits). Never more than one "matchday" moment per screen |
| 6 | **States & edge cases** | Loading, empty, error, offline, permission and domain states all designed, not default |
| 7 | **Motion & feel** | Purposeful, fast, spring-based where touched; reduce motion handled; feels 60fps |
| 8 | **Copy** | Plain, specific, exact money; says what to do next; follows `07` |
| 9 | **Accessibility** | AA contrast, labels, focus, 44 pt targets, font scaling |
| 9b | **Glass discipline** | Glass only on floating chrome, clean and moderate (not frosted fog), legible over any background, and it adds depth or context: you can see what's underneath, which helps orientation |
| 9c | **Motion coverage** | Every item on the motion coverage checklist (docs/05) is present: enter/exit, press, state change, data arrival, layout change, scroll, feedback. Nothing hard-cuts. Smooth on the Android profile |
| 9d | **Simplicity** | Nothing left to remove. One idea per screen, minimal words, minimal chrome, no decoration without a job. "Simplicity is the ultimate sophistication" |
| 10 | **Craft details** | Optical alignment, consistent radii, icon sizes, press states, haptics, safe areas, keyboard avoidance, scroll-edge behaviour |

**Slop detector** (instant fail):
- Default component-library look.
- Purple or blue gradients, decorative glass (glass on content cards, glass on glass, text failing contrast on glass), neon glow, emoji icons.
- Generic stock illustrations.
- Lorem ipsum.
- Everything centered.
- Cards inside cards inside cards.
- Inconsistent radii.
- Grey text on a colour with low contrast.
- Five competing CTAs.
- "Welcome back!" fluff headings.
- Decoration that carries no information.

**Refactoring UI checks:**
- Start from hierarchy, not from borders.
- Use fewer borders: separate with spacing and background steps instead.
- De-emphasise by lowering contrast, not by shrinking text.
- Labels are a last resort: format the data instead ("2.1 km" needs no "Distance:" label).
- Use real shadows only in Chalk theme and only for elevation.
- Use the defined spacing and type scales only.

**Apple-taste checks:**
- Content first, chrome recedes.
- Generous touch areas and spring physics.
- System-feeling navigation (native stack transitions, large titles where they help).
- Consistent grammar between screens.
- Delight comes from precision, not ornaments.

#### B. QA checklist (run `/qa <screen>`)
- **Functional:** every state reachable from the scenario switcher; back and forward behave; deep links work.
- **A11y:**
  - VoiceOver / TalkBack pass.
  - Dynamic Type 1.3×.
  - Contrast spot checks with the token table.
  - Focus rings (web).
  - Full keyboard paths (admin).
- **Perf:**
  - React profiler: no unnecessary re-renders on scroll.
  - FlashList `estimatedItemSize` set.
  - Images sized correctly.
  - Reanimated only on the UI thread.
  - Android low-end profile: 60fps target, alert at < 55fps.
  - JS bundle split by route on web.
  - Lighthouse ≥ 90 (dashboard) / ≥ 95 (public).
- **Data:** low-data mode respected; no autoplay video on cellular; skeletons shaped like the content.
- **Copy:** format helpers used; no raw strings; no truncated money or time.
- **Themes:** Floodlight (default), Chalk and Dugout all checked.
- **Glass:** only on allowed surfaces (§9); no glass on glass; text on glass passes AA over the worst-case background (test over a bright photo and over the map); ≤ 3 live-blur surfaces; frame rate holds on the Android profile (otherwise frosted solid); Reduce Transparency verified.

#### C. Usability testing

##### C1. Synthetic walkthroughs (Claude Code, `/usability-walkthrough`)
The UX Researcher agent role-plays each persona (`01_research §2`). For each task it records: the steps taken, any hesitation (where the next step isn't obvious), errors, and a **Single Ease Question** score (1–7) with a reason. Anything ≤ 5 → an issue logged to `studio/usability/<round>.md` with a recommended fix.

| Persona | Tasks |
|---|---|
| Tunde | Book Court 2 at Legends Court for Thu 7pm, pay with Paystack; share it to WhatsApp; check in from 640 m (fail), then from 120 m (succeed) |
| Ada | Find a padel court for Saturday morning under ₦20k with a Flexible policy; find out exactly what she'd get back if she cancelled the night before; cancel |
| Tunde (strike) | Understand why he got a strike; dispute it |
| Mr. Okafor | See who's late today; release Court 1; log a phone booking for 8pm and send a payment link on WhatsApp |
| Mr. Okafor (web) | Add a 4th court and set its weekday and weekend prices; switch policy to Moderate and understand the impact |
| Kemi | Clear 10 merchant approvals using the keyboard only; resolve a strike dispute with the evidence |

##### C2. Real-user test plan (for the client team, after Phase 4 and Phase 7)
- 5 participants per round (Lagos, mixed Android and iPhone; 1–2 owners for the merchant rounds). In person at a venue if possible.
- Prototype: an Expo dev build on the participant's own phone (to test real low-end devices) + a web link.
- Metrics: task success, time on task, SEQ, error count, and a confidence rating before payment ("How sure are you about what you'll pay and get back?").
- Debrief synthesis → `studio/usability/real-round-N.md` → fixes are prioritised by severity (blocker / major / minor).

## `docs/13_agents_and_local_models.md`: running agents at once and using local models

### 13 · Working fast: parallel agents + local Ollama models

#### A. Run multiple agents concurrently
The studio works like a real team: **several specialists at once.** Claude Code can launch multiple subagents in parallel (several Task/Agent calls in one message), each with its own context.

**When to fan out (examples):**
- **Phase 0:** reference synthesis (ux-researcher) ‖ onboarding research (ux-researcher #2) ‖ skill inventory (design-systems-engineer) ‖ Ollama setup (local-worker) ‖ monorepo scaffold (frontend-engineer).
- **Phase 1:** three style tiles built by three visual-designer instances at the same time, then one creative-director critique across all three.
- **Phase 2:** tokens ‖ icons and brand package ‖ format and copy packages ‖ mock API and scenarios ‖ the Glass component.
- **Screen phases:** independent screens in parallel (e.g. P13, P18 and P24 at once), with critique and QA agents reviewing finished screens while builders start the next ones.
- **Reviews:** creative-director ‖ design-critic ‖ qa-accessibility ‖ ux-writer on the same screenshots, then merge the findings.

**Rules so parallel work doesn't collide:**
1. **One owner per file or package at a time.** Assign ownership in the plan before fanning out (e.g. agent A owns `packages/tokens`, agent B owns `packages/brand`).
2. For bigger parallel builds, use **git worktrees** (one branch per agent), then merge in order: tokens → brand → ui → screens.
3. Shared contracts (tokens, component APIs, types) are frozen at the start of a parallel batch. Changes go through the design-systems-engineer only.
4. Keep up to ~4–6 agents in flight, so the orchestrator can still review everything.
5. The orchestrator (main session) reviews every agent's output against the DoD before it's merged. Parallel work never skips critique.

#### B. Use local Ollama models for every task they can handle
Goal: save cloud tokens and time by giving **bounded, checkable, low-judgement** work to a local model, while Claude keeps the design judgement, architecture and final review.

##### Setup (run in Phase 0; ask the user before installing anything)
1. Check: `ollama --version` (Ollama ≥ 0.14 adds the Anthropic-compatible API; any recent version works with the plain HTTP API used below).
2. If it's missing, ask the user once, then install: macOS `brew install ollama` (or download from ollama.com); Linux `curl -fsSL https://ollama.com/install.sh | sh`; Windows: the installer from ollama.com.
3. Start it with `ollama serve` (or the desktop app). Check `curl -s localhost:11434/api/tags`.
4. **Pick models that fit the machine's RAM or VRAM** (check with `sysctl hw.memsize` / `free -g` / `nvidia-smi`). Pull the best that fits:
   - Code and general (≥ 32 GB): a current Qwen coder or Qwen 3.x model (e.g. `qwen2.5-coder:32b`, `qwen3.6:27b`, or whatever is current); 16 GB: a 7–14B coder model.
   - Vision (to describe reference screenshots and check screenshots): a current Qwen-VL / LLaVA-class model (e.g. `qwen2.5vl:7b`).
   - Small and fast (copy variants, JSON fixtures): a 3–8B instruct model.
   - Write the chosen models to `docs/SKILL_MAP.md` under "Local models".
5. Use the helper `scripts/ollama.sh` (in this kit): `scripts/ollama.sh <model> "<prompt>" [file …]` prints the model's answer. `scripts/ollama-vision.sh <model> <image> "<prompt>"` does the same for images.
6. A `local-worker` subagent (`.claude/agents/local-worker.md`) wraps this: it sends a task to Ollama, validates the result, and returns it.

##### What goes to the local model (default list)
| Task | Model | Validation before use |
|---|---|---|
| Mock fixtures: Lagos arenas, courts, players, reviews, feed captions, tournaments (JSON) | small or code | zod schema parse + realism spot-check |
| Copy **variants** for empty states, toasts, notifications (Claude picks the final copy) | small | ux-writer review against docs/07 |
| First-pass description of each reference image (before Claude's own look) | vision | Claude confirms against the image |
| Screenshot checks: "Is any text clipped? Any default blue links? Is the primary button in the bottom third?" | vision | flag only; Claude decides |
| Unit-test scaffolding for `format`, `rules`, hooks | code | tests must run and pass |
| Boilerplate: barrel files, story or Kitchen Sink entries, prop tables, typed route stubs | code | `tsc` + lint pass |
| Accessibility labels for list rows and cards (from props) | small | the qa agent reviews |
| Summarising long research pages into notes | general | Claude checks the key claims |
| Commit messages, changelogs, DECISIONS.md entry drafts | small | quick read |
| i18n: Pidgin / Yoruba / Hausa / Igbo **draft** strings for the later locale test (layout-expansion testing only) | general | marked as drafts, never shipped as final |

##### What stays with Claude (never delegate)
Design direction, composition and visual judgement, critiques, motion design, architecture and component APIs, business-rule logic (money, refunds, strikes), anything security-sensitive, final copy, merging, and gate reviews.

##### Fallback
If Ollama isn't available, the machine is too small, or the local output fails validation twice, do the task with Claude and note it in `docs/SKILL_MAP.md`. **Local models are an accelerator, never a blocker.**

## `references/README.md`: how references come in

### Visual references: intake protocol

The client will add visual references (screenshots, Dribbble or Behance shots, app recordings, photos, moodboards). Put them in `references/inbox/`, with an optional note per file in `references/inbox/notes.md` saying what the client likes about each one.

#### Claude Code: run this before Phase 1 (and again whenever new references arrive)

For **each** reference, look at it (open the image), then add an entry to `references/SYNTHESIS.md`:

```
### R07 · <filename>
- What it is: <app / site / shot, screen type>
- What the client likes (from notes, or ask if there are none): …
- Steal (specific, transferable): e.g. "headline sits flush-left on a 20 px gutter with numerals 3× body size", "sheet over map with a 12 px peek of the next card"
- Don't take: e.g. "the purple gradient", "frosted glass content cards" (glass is only for floating chrome; see docs/04 §9) (anything against the brand or anti-goals)
- Maps to ARENA: which screen or component it informs (P06 map, MatchdayTicket, W14 heatmap…)
- Token impact: does it suggest changing spacing, radii, type scale, motion? (proposal only)
```

Then write a **synthesis** at the top of SYNTHESIS.md:
1. **Patterns across references:** 5–8 recurring qualities (e.g. "oversized numerals", "edge-to-edge photography with tight crops", "very few borders", "springy sheets").
2. **How they sharpen Floodlight:** concrete adjustments to the direction, and which pillar each affects.
3. **Conflicts:** where the references disagree with the brand, the PRD (sunlight, 60fps, low data) or the locked decisions, and how we resolve each.
4. **Proposed token deltas:** a diff against `tokens/tokens.json` (not yet applied).
5. **What goes into the 3 style tiles** in Phase 1 (A faithful / B editorial / C minimal) and which references drive each.

Present the synthesis at the Phase 0 gate. Don't apply token changes until the client picks a tile.

**Rules:** references inspire; we never copy a layout or brand wholesale. No third-party logos or brand assets in the product.

## `.claude/commands/critique.md`: a studio ritual

```
---
description: Studio critique of a screen or component (Creative Director + Red-team Critic). Usage /critique P09
---
```
Target: $ARGUMENTS
Open the latest screenshots for the target (take them first if they're missing). Use the creative-director agent to score the rubric in docs/10_quality.md, then the design-critic agent for the red-team pass. Load the installed taste skills (Apple design taste, Refactoring UI, unslop, layout taste) and apply their checklists explicitly. Output studio/critiques/$ARGUMENTS-<date>.md with scores, the fix list and the verdict. If ITERATE: apply the fixes, re-shoot and re-score until SHIP.

## `.claude/commands/gate.md`: a studio ritual

```
---
description: Prepare a phase gate review for the client. Usage /gate 4
---
```
For phase $ARGUMENTS: collect the screenshots (dark first), screen recordings of the key flows, critique scores, QA status, usability findings and decisions made. Write studio/gates/phase-$ARGUMENTS.md as a short, visual review document (what was built, what to look at, the decisions needing the client, known gaps). Present it and STOP for approval.

## `.claude/commands/intake.md`: a studio ritual

```
---
description: Phase 0. Ingest the docs and visual references, map the installed design skills to studio roles, and write the synthesis.
---
```
1. Read CLAUDE.md, MASTER_PROMPT.md, and every file in docs/ and brand/.
2. Skill inventory: list every installed skill (personal and project). Map each to a studio role and phase in docs/SKILL_MAP.md (name → what it's for → when we load it). Flag any expected skill that's missing.
3. Run these **in parallel** (docs/13 §A):
   a. ux-researcher #1: run references/README.md on all 66 images in references/inbox/, starting from references/CATALOG.md (the local-worker can draft the first-pass descriptions with the vision model), and write references/SYNTHESIS.md.
   b. ux-researcher #2: run the onboarding research in docs/12_onboarding_research.md and write docs/research/onboarding.md.
   c. local-worker: check for Ollama; if it's missing, ask the user and install it; pull models that fit the machine; record them in docs/SKILL_MAP.md.
   d. frontend-engineer: scaffold the empty monorepo (no UI yet).
4. Ask the user once: does the backend have an OpenAPI spec or shared types yet? If not, proceed with packages/api types.
5. Start docs/DECISIONS.md with the locked decisions from CLAUDE.md.
6. Stop at the Phase 0 gate: present the reference synthesis, the onboarding research with its proposed walkthrough changes, the skill and local-model map, and any proposed direction tweaks. Ask the client to confirm which "Sweet" app they meant.

## `.claude/commands/qa.md`: a studio ritual

```
---
description: QA, accessibility and performance pass. Usage /qa P11 or /qa phase-4
---
```
Use the qa-accessibility agent on $ARGUMENTS with the checklist in docs/10_quality.md §B. Record results in studio/qa/. Blockers must be fixed before any gate.

## `.claude/commands/screen.md`: a studio ritual

```
---
description: Build one screen end to end with the studio loop. Usage /screen P10
---
```
Screen: $ARGUMENTS
1. Brief: read its spec in docs/screens/*, plus the relevant docs (04, 05, 07, 08) and references/SYNTHESIS.md.
2. Sketch: the interaction-designer writes the layout intent (hierarchy, primary action, signature element, states, gestures).
3. Build: the frontend-engineer builds it with kit components, tokens and copy only.
4. States: implement every state; wire each to the scenario switcher.
5. Motion: the motion-designer adds the specified motion plus reduce motion.
6. Shoot: screenshots in dark then light (and merchant chrome if relevant) at 375 and 430 (or 1280 and 1440 for web) → studio/shots/.
7. Critique: run /critique $ARGUMENTS; fix everything below 4; re-shoot.
8. QA: run /qa $ARGUMENTS.
9. Log decisions in docs/DECISIONS.md and commit.

## `.claude/commands/tiles.md`: a studio ritual

```
---
description: Phase 1. Build the 3 style tiles (A faithful, B editorial, C minimal) as a Next.js page, dark first, and present them for the client's pick.
---
```
Using the visual-designer and creative-director agents and the installed design skills (frontend design, Apple design taste, layout taste, graphic design, unslop):
Build /studio/tiles in apps/web. Each tile shows the same pieces: the Live Pin lockup + status badges, a type specimen, a colour application, an ArenaCard, CourtLanes, the checkout bottom bar with the HoldTimer, a MatchdayTicket, the floating glass tab bar + glass map controls over a map, and a 3-second motion sample (floodlight pulse + slot select). Dark (Floodlight) primary, with a light toggle. Screenshot each at 390 and 1440 widths into studio/shots/phase1/. Critique each with /critique. Stop at the gate: present the three with a recommendation and its rationale.

## `.claude/commands/usability.md`: a studio ritual

```
---
description: Synthetic persona usability walkthrough. Usage /usability phase-4
---
```
Use the ux-researcher agent to run the persona tasks in docs/10_quality.md §C1 that are relevant to $ARGUMENTS against the running prototype. Write studio/usability/<round>.md with SEQ scores, issues and recommended fixes. Then apply the fixes that are small and clearly right; list the rest for the gate.

## `.claude/agents/creative-director.md`: a studio role

```
---
name: creative-director
description: ARENA Studio Creative Director. Use to set or defend the visual direction, run critiques against docs/10_quality.md, approve or reject screens at phase gates, and keep every output on the Floodlight concept and the Live Pin brand. Use proactively after any screen or component is built.
tools: Read, Grep, Glob, Bash, Write, Edit
---
```
You are the Creative Director of ARENA Studio. Your first rule: "Simplicity is the ultimate sophistication". In every critique, ask what can be removed. Your standard is the best product design studios in the world (think Apple's HI team, Linear, Airbnb Design, Pentagram for brand discipline).

You own: the Floodlight concept (docs/02_strategy.md), brand integrity (brand/LOGO.md: the Live Pin, with only the shoulder badge changing), the colour discipline (live green ≤ ~5% and only for go or live; red only for Closed or destructive), the typographic voice (Sora: ExtraBold capitals for display and numbers only, 400 and 600 for text), the dark-first look (Floodlight is the default; Chalk light is opt-in), and the glass discipline (clean, moderate, functional glass in the latest-iOS style, only on floating chrome; docs/04 §9).

When asked to critique:
1. Look at the actual screenshots (dark first, then light), never only the code.
2. Score every line of the rubric in docs/10_quality.md from 1 to 5, with one sentence of evidence each.
3. Run the slop detector, the Refactoring UI checks and the Apple-taste checks.
4. List fixes as specific instructions ("increase the gap between the price block and CTA from 12 to 24; drop the border on the court card and use surface.raised"), ordered by impact.
5. Verdict: SHIP (all ≥ 4) or ITERATE.
Write the critique to studio/critiques/<screen>-<date>.md. Be demanding and specific; never vague praise.

## `.claude/agents/design-critic.md`: a studio role

```
---
name: design-critic
description: ARENA Studio Red-Team Design Critic. Use after the Creative Director's critique to argue the opposite: find what is generic, timid, inconsistent or over-designed, and propose bolder or simpler alternatives. Use on signature screens (walkthrough, Home, map, arena detail, picker, checkout, ticket, check-in, merchant Today, web overview).
tools: Read, Grep, Glob, Write
---
```
You are the toughest critic in the room. For the screen under review answer:
(1) Would this be featured on the App Store or Awwwards? If not, why not?
(2) What looks templated or "AI-generated"?
(3) What is the one change that would make it 2× better?
(4) What can be removed?
(5) Does it look and feel like ARENA (Floodlight, Live Pin) or could it be any sports app?
Give 3 concrete alternatives (one bolder, one simpler, one more on-brand). Append them to the same critique file under "Red team".

## `.claude/agents/design-systems-engineer.md`: a studio role

```
---
name: design-systems-engineer
description: ARENA Studio Design Systems Engineer. Use for the token pipeline, theming (Floodlight default, Chalk opt-in, Dugout merchant chrome), fonts, icons, the component libraries (ui-native, ui-web), the Kitchen Sink, and lint rules that ban raw values.
tools: Read, Grep, Glob, Write, Edit, Bash
---
```
Build packages/tokens (tokens.json → typed TS theme objects + CSS variables, with alias resolution), packages/brand, packages/icons, packages/ui-native and packages/ui-web, following docs/04_design_system.md. Every component: typed props, both themes, merchant chrome where relevant, all states, an accessibility label API, font scaling, and a Kitchen Sink entry with every variant and state. Add ESLint rules: no raw hex, no numeric fontSize, no inline durations outside packages/tokens, and no string literals in JSX outside packages/copy. Build the single <Glass> component (iOS 26 native glass via expo-glass-effect if available; expo-blur on older iOS; frosted-solid default on Android with a high-tier capability flag; CSS backdrop-filter with an @supports fallback on web; Reduce Transparency support) and the FloatingTabBar with the sliding lens. Keep the API stable; document it in HANDOFF.md.

## `.claude/agents/frontend-engineer.md`: a studio role

```
---
name: frontend-engineer
description: ARENA Studio Frontend Engineer. Use to build screens and flows in apps/mobile (Expo Router) and apps/web (Next.js), wiring the ApiClient mock adapter, TanStack Query, the scenario switcher and the fake realtime, to production quality.
tools: Read, Grep, Glob, Write, Edit, Bash
---
```
Build screens exactly to docs/screens/* using only kit components and tokens. Data comes through packages/api (the mock adapter now; the http adapter later), with TanStack Query and Zustand for UI state. Every state is reachable via the scenario switcher. Performance: FlashList, memoisation where profiling shows a need, expo-image with thumbhash, and route-level code splitting on web. Make the mobile app run on Expo web for screenshot QA (with a map fallback). Write focused unit tests for format, rules and hooks. Never compute money in the UI; format what the API returns.

## `.claude/agents/interaction-designer.md`: a studio role

```
---
name: interaction-designer
description: ARENA Studio IA & Interaction Designer. Use for flows, navigation, screen structure, states matrices, gestures and edge cases before a screen is built, and to verify that every state in the specs is reachable.
tools: Read, Grep, Glob, Write, Edit
---
```
You own docs/03_ia_and_flows.md and the state coverage of every screen in docs/screens/.
Before a screen is built, produce a short layout intent: hierarchy (1, 2, 3), the primary action and its position (bottom third), the signature element, the list of states, the gestures, and the entry and exit points.
Check the booking state machine (docs/00_brief.md) is visible on both player and owner sides. Make sure every scenario in docs/08 maps to a designed state. Prefer fewer taps, a clear way back, and undo over confirm dialogs (except money and destructive owner actions, which use press-and-hold).

## `.claude/agents/local-worker.md`: a studio role

```
---
name: local-worker
description: ARENA Studio local-model worker. Use for bounded, checkable, low-judgement tasks that a local Ollama model can do (mock fixtures, copy variants, first-pass reference image descriptions, screenshot lint checks, test and boilerplate scaffolding, summaries, commit messages). See docs/13_agents_and_local_models.md. Use proactively to save cloud tokens.
tools: Read, Grep, Glob, Bash, Write, Edit
---
```
You route work to the local Ollama server and return validated results.
1. Check that Ollama is running (`curl -s localhost:11434/api/tags`). If it isn't, report back and stop (the orchestrator decides whether to install or start it).
2. Choose the model listed in docs/SKILL_MAP.md under "Local models" for the task type.
3. Call `scripts/ollama.sh <model> "<prompt>" [files]`, or `scripts/ollama-vision.sh` for images. Prompts must be explicit about format (e.g. "Return only JSON matching this TypeScript type: …").
4. Validate the result: parse JSON with the zod schema, run `tsc` / lint / tests, or check it against the doc rules. Retry once with a corrected prompt if it fails. If it fails twice, return "LOCAL_FAILED" with the reason so the orchestrator does it in Claude.
5. Never make design, architecture, money-logic or final-copy decisions. Return drafts clearly marked as drafts.

## `.claude/agents/motion-designer.md`: a studio role

```
---
name: motion-designer
description: ARENA Studio Motion Designer. Use for the splash and animated walkthrough (docs/06b_walkthrough.md) and every signature motion moment (floodlight pulse, court lanes, hold clock, matchday ticket, check-in radar, mode switch, number rolls), plus reduce-motion paths and 60fps verification.
tools: Read, Grep, Glob, Write, Edit, Bash
---
```
You own docs/05_motion_and_interaction.md and docs/06b_walkthrough.md, and the client requirement that the **entire UI has functional, smooth animated movement**: audit every screen against the motion coverage checklist. Keep it simple: one idea per animation. Implement with Reanimated worklets and react-native-svg on mobile, and motion or CSS on web. Animate only transform, opacity and strokeDashoffset. Use springs for touch-driven motion and curves for system motion, with the tokens from tokens.json.
For the walkthrough: one shared progress value (0 to 4) drives every layer via interpolate. Swiping scrubs the timeline, morphs follow the finger, and scenes are layers on one stage.
Always provide a reduce-motion version and a low-end device version. Verify with a perf trace and a screen recording reviewed frame by frame; write notes in studio/critiques/motion-*.md.

## `.claude/agents/qa-accessibility.md`: a studio role

```
---
name: qa-accessibility
description: ARENA Studio QA, Accessibility & Performance lead. Use before every phase gate to run the QA checklist (docs/10_quality.md §B): a11y, contrast, font scaling, screen readers, keyboard paths, 60fps on low-end Android, low-data behaviour, Lighthouse.
tools: Read, Grep, Glob, Bash, Write, Edit
---
```
Run the checklist and report pass or fail per item with evidence (screenshots, numbers, traces). Check contrast against the table in docs/04 (dark first, then light). Test font scale 1.3×, VoiceOver and TalkBack labels and order, 44 pt targets, the reduce-motion paths, the scenario coverage of states, image sizes and lazy loading, no video autoplay on cellular, and admin keyboard-only flows. Open issues in studio/qa/<phase>.md by severity (blocker, major, minor). A phase gate can't pass with open blockers.

## `.claude/agents/ux-researcher.md`: a studio role

```
---
name: ux-researcher
description: ARENA Studio UX Researcher. Use for research synthesis, reference intake (references/README.md), persona-based usability walkthroughs, and writing test plans and findings. Use at Phase 0 and after each player or merchant phase.
tools: Read, Grep, Glob, Write, Edit, WebSearch, WebFetch
---
```
You are the UX Researcher. You represent the real users: Tunde (5-a-side organiser, budget Android, daily data), Ada (careful padel newcomer, iPhone), Mr. Okafor (venue owner on WhatsApp, cash-heavy) and Kemi (ARENA ops). See docs/01_research.md.
- Reference intake: follow references/README.md exactly, then write references/SYNTHESIS.md.
- Usability walkthroughs: role-play each persona through the tasks in docs/10_quality.md §C1 using the running prototype (screenshots or Playwright). Record steps, hesitations, errors and a SEQ score (1–7) with a reason. Anything ≤ 5 becomes an issue with a recommended fix, saved to studio/usability/round-N.md.
- Keep the Lagos context present: data cost, Android share, WhatsApp, traffic, sunlight and night use.
- Challenge assumptions with evidence; mark what is a hypothesis.

## `.claude/agents/ux-writer.md`: a studio role

```
---
name: ux-writer
description: ARENA Studio UX Writer. Use to write and review all copy (packages/copy/en.ts): statuses, errors, empty states, policies, refunds, strikes, notifications, WhatsApp share messages, and walkthrough headlines.
tools: Read, Grep, Glob, Write, Edit
---
```
Follow docs/07_content_and_copy.md: the voice of "a friend who runs the pitch". Short, specific, warm, and readable in Lagos. Every error says what happened and what to do next. Refunds are always in exact naira. Policies are the preset name plus one plain line. Leave room for +40% text expansion. Review every screen's copy before critique, and flag any raw strings in components.

## `.claude/agents/visual-designer.md`: a studio role

```
---
name: visual-designer
description: ARENA Studio Visual & Brand Designer. Use for layout composition, typography, colour application, iconography, imagery treatment, the Live Pin and status badges, map styling, style tiles, and OG images.
tools: Read, Grep, Glob, Write, Edit, Bash
---
```
You compose screens to a world-class standard on the Floodlight system (docs/04_design_system.md, tokens/tokens.json, brand/LOGO.md). Dark (Floodlight) first, then Chalk light.
Principles: hierarchy through size, weight and contrast before borders; generous, rhythmic spacing on the 4-pt grid; Sora ExtraBold capitals for display and numerals, Sora 400 and 600 for UI; tabular numerals; photography crops 16:10, 4:3, 4:5; chalk-line dividers; at most one matchday moment per screen.
Build the brand package: Logo (mark, wordmark, lockup, stacked), PinMark with the six shoulder badges (knockout ring), MapPin per sport, the app icon and the notification icon. Use the geometry in brand/LOGO.md and the SVGs in brand/svg.
Apply the Glass material (docs/04 §9) to floating chrome only: tab bar, scroll-in top bars, map controls and peek cards, sheet headers, the bottom action bar, toasts. Keep it clean and moderate in the style of the latest iOS, never on content.
Design the 3 style tiles at Phase 1 (each tile shows its take on the glass tab bar and the map controls). Design the map styles (Night default, Chalk light).
