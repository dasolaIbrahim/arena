# 09 · Studio process & phased build plan

The studio works in **phases with gates**. A gate is a stop point: Claude Code shows the work (screenshots, screen recordings, a short summary) and **waits for the client's go-ahead** before the next phase. Inside a phase, work autonomously.

## The studio loop (every screen, every component)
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

## Phases

| Phase | Scope | Exit gate (client review) |
|---|---|---|
| **0 · Discovery & intake** | **Run in parallel:** reference synthesis of all 66 images · onboarding research (`docs/12`) · Ollama install + model pull (`docs/13`) · monorepo scaffold. Also: read every doc. Run the skill inventory (map the installed skills to studio roles). **Reference intake** (`references/README.md`) → `references/SYNTHESIS.md`. Write `docs/DECISIONS.md` (start). Confirm the API status with the backend (types / OpenAPI?) | Synthesis + any changes it proposes to the Floodlight direction |
| **1 · Direction (style tiles)** | Build **3 style tiles** as one Next.js page (`/studio/tiles`): the same 4 sample UI pieces (arena card, time picker, checkout bottom bar, matchday ticket) + type + colour + motion sample, each in a different interpretation of Floodlight informed by the references (A: faithful to these docs, B: more editorial and poster-led, C: more minimal and Apple-calm). All three use the Live Pin brand. | **Client picks a tile** (or a mix). Lock the direction in DECISIONS.md |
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

## Definition of done (per screen)
- [ ] Matches the spec's goal and has exactly one primary action, in the bottom third (mobile).
- [ ] Tokens only (a lint rule bans raw hex, px font sizes and ms durations outside `packages/tokens`).
- [ ] All relevant states implemented and reachable from the scenario switcher.
- [ ] Both themes (and merchant chrome where relevant) pass contrast; tap targets ≥ 44.
- [ ] Screen reader labels and order checked; font scale 1.3× doesn't clip.
- [ ] Motion matches `05`; reduce motion verified; no jank in a perf trace.
- [ ] Copy from `copy/en.ts`; money, time, date and distance via `format`.
- [ ] Critique score ≥ 4 on every rubric line (`docs/10_quality.md`).
- [ ] Screenshots saved to `studio/shots/<phase>/<screen>-<theme>.png`.
