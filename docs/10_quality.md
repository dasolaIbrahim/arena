# 10 · Quality: critique rubric, QA checklists, usability testing

## A. Critique rubric (Creative Director + Design Critic; score 1–5; anything < 4 must be fixed)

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

## B. QA checklist (run `/qa <screen>`)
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

## C. Usability testing

### C1. Synthetic walkthroughs (Claude Code, `/usability-walkthrough`)
The UX Researcher agent role-plays each persona (`01_research §2`). For each task it records: the steps taken, any hesitation (where the next step isn't obvious), errors, and a **Single Ease Question** score (1–7) with a reason. Anything ≤ 5 → an issue logged to `studio/usability/<round>.md` with a recommended fix.

| Persona | Tasks |
|---|---|
| Tunde | Book Court 2 at Legends Court for Thu 7pm, pay at venue; share it to WhatsApp; check in from 640 m (fail), then from 120 m (succeed) |
| Ada | Find a padel court for Saturday morning under ₦20k with a Flexible policy; find out exactly what she'd get back if she cancelled the night before; cancel |
| Tunde (strike) | Understand why he must prepay; dispute the strike |
| Mr. Okafor | See who's late today; release Court 1; log a phone booking for 8pm and send a payment link on WhatsApp; mark a cash payment as paid |
| Mr. Okafor (web) | Add a 4th court and set its weekday and weekend prices; switch policy to Moderate and understand the impact |
| Kemi | Clear 10 merchant approvals using the keyboard only; resolve a strike dispute with the evidence |

### C2. Real-user test plan (for the client team, after Phase 4 and Phase 7)
- 5 participants per round (Lagos, mixed Android and iPhone; 1–2 owners for the merchant rounds). In person at a venue if possible.
- Prototype: an Expo dev build on the participant's own phone (to test real low-end devices) + a web link.
- Metrics: task success, time on task, SEQ, error count, and a confidence rating before payment ("How sure are you about what you'll pay and get back?").
- Debrief synthesis → `studio/usability/real-round-N.md` → fixes are prioritised by severity (blocker / major / minor).
