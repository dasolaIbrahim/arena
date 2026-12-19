# 06b · Splash + animated walkthrough (signature screen)

> **Client requirement:** the walkthrough visuals must be **animated**, designed to tell the user what to expect from the product, in a beautiful, aesthetically pleasing layout and transition.
> **Studio bar:** this screen should be good enough for an App Store feature video. It is the brand's first impression. Build it after the design-system foundations, and give it its own critique round.


> **Owner rule (18 Dec 2026, 20:44):** "make sure on the splash screens, each slide should come with a animated visual that bottresses what the slide is communicating". Every scene's animation **proves its line**: a viewer with the sound off and the text hidden should still guess the message. Find → pins light up near you; Book → a slot is picked and the price lands; Show up → the check-in fills and the arena goes live; Play together → teams join and the bracket advances. Decoration that doesn't carry the line is cut. Checked scene by scene at the Phase 3 gate.
> **Brand book ed. 2 (18 Dec 2026, p 5) names the four scenes: Find · Book · Play · Share**, with their lines in `en.pillars`. Scene 3 ("Show up") becomes **Play**: the check-in fills and the arena goes live. Scene 4 ("Play together") becomes **Share**: the result card lands ("7–5 · Bibs win at Yaba Court") and the team avatars join it, as in the launch film (p 61). The splash before scene 1 runs the brand reveal exactly (p 59): pin 0-250 ms, wordmark 500-750 ms, dot lights at 1000 ms. The scene label above the headline is an eyebrow and goes (no eyebrows).
> **Conflict to fix (docs/14, arena is the unit):** scene 2's "Court 1 / 2 / 3" lanes become one arena's slot lane (Pitch A · Legends Court).

## Concept: "One pitch, four moments"
A single animated **stage** (the top ~62% of the screen) holds one continuous world: a top-down night map of Lagos drawn in chalk lines. The **Live Pin** is the protagonist. It moves through the story, and each scene *transforms* the previous one instead of replacing it. Below the stage sits a **copy block** (headline + one line) that changes per scene with a typographic transition.

```
┌──────────────────────────────┐
│ ▬▬▬ ▬▬▬ ▭▭▭ ▭▭▭        Skip  │  ← progress (4 chalk bars) + Skip
│                              │
│         S T A G E            │  ← one persistent canvas (Reanimated + react-native-svg)
│   (map → lanes → radar →     │
│     bracket → welcome)       │
│                              │
├──────────────────────────────┤
│ FIND A GAME                  │  ← label (scene eyebrow, live green dot)
│ Find a game near you.        │  ← displayL, Archivo Expanded
│ See who's playing right now  │  ← body, secondary
│ and arenas you can book.     │
│                              │
│ [      Continue      ]  →    │  ← bottom third (scene 4: Continue with phone)
└──────────────────────────────┘
```
Theme: **always Floodlight (dark)** for the walkthrough, on **Black** (owner, 19 Dec 2026: "they should all be black (dark mode)"): a black night map, quiet streets and one green light. The rest of the app is dark by default as well; if a returning user has chosen Light, the walkthrough replay still plays in dark.

## Timeline (each scene ≈ 3.2 s autoplay; swiping scrubs the same timeline)

### 0 · Splash (≈ 1.1 s, plays once)
1. Black screen. The pin outline **draws itself** in chalk (stroke-dashoffset on the pin path, 480 ms, `easing.standard`).
2. The pin fills chalk (opacity 160 ms). The inner slot "stamps" in (scale 0.8 → 1, `snappy`).
3. The **shoulder dot lights live green**, with one floodlight pulse ring and a light haptic.
4. The ARENA wordmark slides out from behind the pin (translateX −12 → 0 + opacity, 260 ms).
5. Hand-off: the wordmark fades and the pin shrinks (scale 1 → 0.42) and travels to its scene-1 map position. **Shared element:** the same view keeps living on the stage.

### 1 · FIND: "Find a game near you."
- Line: *See who's playing right now and arenas you can book.*
- The stage:
  - Chalk **map streets draw on** in a radial wave from the centre (dashoffset, staggered by distance, 600 ms total).
  - 7 **sport pins drop in** (translateY −10 → 0, `snappy`, 40 ms stagger), each with a status badge: 3 **Live** (pulsing in sync), 3 Available, 1 Full. This teaches the status system without words.
  - A soft "You are here" dot with a 200 m dashed ring.
  - Ambient: the live pins breathe (one shared value). The camera drifts slowly (translate 6 px over 3 s).
- Ends with: one Live pin (Legends Court) scales up 1.15, and a mini peek card slides up: "Legends Court · Live · 8 playing · 2.1 km".

### 2 · BOOK: "Book an arena in seconds."
- Line: *Pick a time, see the full price, pay with Paystack.*
- Transition from scene 1: the selected pin's **head expands** into a rounded card. The pin shape morphs (clip and scale) into a **CourtLanes** mini view: three lanes (Court 1 / 2 / 3) × four time rows, drawn in chalk. The rest of the map dims to 20% and stays visible behind (continuity).
- Action:
  - The user taps **7pm** themselves (a 3 s fallback taps it for them; `docs/research/onboarding.md` idea 2). The chip fills green from its centre (`snappy`), and the adjacent 8pm extends the pill.
  - The price under the lanes **rolls** ₦0 → ₦12,500 (digit roll).
  - A one-line policy chip fades in: "Moderate: full refund up to 24 hours before". This shows honest money in the walkthrough itself.

### 3 · SHOW UP, GO LIVE: "Check in and the arena lights up."
- Line: *Arrive, check in, and everyone sees there's a game on.*
- Transition: the selected slot **lifts and folds** into a **Matchday Ticket** (perforation draws on and the time digits "7:00pm" roll in). The ticket slides down to the lower stage.
- The **radar**: the venue pin sits in the centre with a dashed 200 m ring; "your" dot travels in along a chalk street path (motion path, 900 ms). The distance counter in scoreboard numerals ticks **640 m → 120 m**, and the ring turns solid green.
- A press-and-hold ring fills around the ticket's Check-in button (no real input; demo only).
- **The moment:** the pin's shoulder badge changes **Available ring → Live target**, the floodlight pulse fires, a success haptic plays, and the time strip on the ticket glows. Copy accent: "You're live at Legends Court."

### 4 · PLAY TOGETHER: "Join tournaments. Share the moment."
- Line: *Find tournaments near you, follow the bracket, post from the pitch.*
- Transition: the ticket and radar zoom out. **Chalk lines draw a 4-team bracket** left to right (the bracket idea from direction 5, used as illustration). The winner's path lights up green segment by segment.
- Then 3 **feed cards fan in** from the bottom (rotate −6°, 0°, 6°; translateY; `smooth`; stagger 60 ms): a 5-a-side photo, a padel rally, a trophy shot (thumbhash placeholders, small images).
- **Settle into Welcome:**
  - Everything recedes. The stage returns to the full night map with *all* live pins breathing.
  - The headline becomes the brand line, set in two lines: **"There's a game near you."** / **"It's on right now."** (the second line in live green).
  - Live ticker chip: "⦿ 23 games live in Lagos".
  - The CTA morphs from **Continue** into **Continue with phone** (go), and **I have an account** (ghost) fades in below it.

**Glass in the walkthrough:** the progress bars and Skip sit on a small glass pill at the top. The copy + CTA zone is a glass panel over the bottom of the stage, so the animated map shows through as it moves. This panel is the strongest showcase of the material in the app. Keep the text contrast at AA.

**Reference anchors** (from `references/CATALOG.md`; reinterpret, don't copy): 13-05-42 (product UI floating as the hero, a single CTA; in ARENA it's chalk during the story and fills live green at the Welcome frame, see `references/SYNTHESIS.md` §3), 13-06-21 / 13-06-27 (glow behind the hero object, hub-and-spoke scene, ticket pass), 13-06-01 (photo mosaic fading into black for the Welcome end state: use Lagos court photos), 13-06-39 (progress bars, stadium-shaped photo crops), 13-19-24 ("Road to the final" bracket for scene 4), 13-25-55 (dot-matrix numerals for the price and distance counters), 12-01-34 (tile grid with dashed empty slots: an option for scene 1). Run the onboarding research (`docs/12`) first, and fold its best ideas in, especially a short interactive personalisation ("What do you play?" → "Where do you play?").

## Copy transitions
- Eyebrow label: cross-fade (120 ms).
- Headline: per-word mask reveal. Each word rises from a clipped baseline (translateY 100% → 0, 40 ms stagger, 320 ms, `easing.enter`). The outgoing words drop and fade (180 ms). No letter-by-letter typing effect.
- Body line: fade + translateY 6 px, delayed 120 ms.
- Progress bars: the active bar fills linearly over the scene duration. Completed bars are solid chalk; upcoming bars are chalk at 20%.

## Interaction model
- **Autoplay** advances each scene after ~3.2 s (after the scene's main action finishes).
- **Swipe** (horizontal pan) **scrubs** the timeline: the gesture's progress (0–1 between scenes) drives the shared `progress` value, so morphs follow the finger. Release → spring to the nearest scene (`smooth`); velocity > 600 → next or previous.
- **Tap** the right third → next; the left third → previous. **Long press** → pause (the bars stop; release → resume).
- **Skip** → jump straight to the Welcome end state (a 260 ms cross-fade, no replay).
- Hardware back (Android) → previous scene; on scene 1 → exit app.
- Accessibility: each scene has an `accessibilityLabel` summary (e.g. "Scene 2 of 4. Book an arena in seconds. Pick a time, see the full price, pay with Paystack."). The Next button is focusable. Autoplay **pauses while a screen reader is on**.

## Architecture (for performance)
- One `WalkthroughStage` component. A single Reanimated `progress` shared value runs from 0 to 4; every element derives its transform and opacity with `interpolate(progress, [...])`. Scenes are **layers on one canvas**, not separate screens. This makes scrubbing free and keeps transitions continuous.
- SVG via `react-native-svg`, with animated props only on transform, opacity and strokeDashoffset. Pre-compute path lengths. Map streets: at most 24 paths. Pins: 7.
- **No Lottie or Rive dependency** for v1: code-driven, so it's tweakable and light. (Optional later: Rive for the scene-3 radar if the motion designer wants richer easing.)
- Images (feed cards): ≤ 40 KB each, bundled, thumbhash first.
- Budget: 60fps on a mid-range Android. On low-end devices (`Device.totalMemory < 3 GB` or a frame drop detected), turn off ambient layers (drift, multi-pulse) and keep the scene actions.
- **Reduce motion:** no morphs. Each scene shows its **end frame** and cross-fades (200 ms) between scenes; there is no autoplay timer pressure (manual Next).
- Persist `hasSeenWalkthrough`. Replay from Profile → Help → "How ARENA works".
- Also build a **web version** for the public landing page hero (PW3) from the same scene definitions, with `motion` + inline SVG, scroll-linked instead of swipe-linked.

## Definition of done (on top of the global DoD)
- [ ] Record a screen capture of the full sequence (Expo web and an Android device or emulator), and review it frame by frame in a critique.
- [ ] Scrubbing back and forth mid-morph never glitches: no jumps, no orphan elements.
- [ ] Every scene can be read with the sound off and in 3 s: one idea, one headline.
- [ ] It teaches the status system (Live / Available / Full badges) and the price honesty line without extra copy.
- [ ] Holds 60fps on the low-end profile; the reduce-motion path is verified.
- [ ] The final frame is an exact match for the Welcome layout (no jump when the CTA appears).
