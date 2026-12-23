# 02 · Strategy, creative concept, decisions

## Creative concept: **FLOODLIGHT**

> *A pitch at night. Black ground, chalk lines, and one green light that means "game on".*

ARENA's interface should feel like walking up to a well-kept court under floodlights: calm, ordered, with one thing lit up, the game you can go and play.

### Three pillars
1. **Chalk & Pitch (structure).** Layouts are drawn like court markings: generous, symmetrical and precise. Dividers are thin "chalk lines". Section headers sit on painted-line rules. Empty states are drawn in single-stroke court lines.
2. **The Light (signal).** Live green (#22E27A) is the floodlight. It appears **only** when you can act or play: a primary action, a Live status, your confirmed game. Everything else stays in black, chalk and dark green. If more than ~5% of a screen is live green, it's wrong.
3. **Matchday (energy).** Poster typography (Sora ExtraBold in capitals), scoreboard numerals for time, money and countdowns, and ticket metaphors for bookings. Used in moments, not everywhere: at most one "matchday" element per screen.

### Signature elements (what makes ARENA recognisable)
| Element | Where | Notes |
|---|---|---|
| **Floodlight dot** | Live status everywhere | Live green dot with a slow ring pulse (2.4 s). Static under reduce motion |
| **Stadium pin** | Map markers, app icon, empty states | From Logo 4.2: stadium-shaped head with the court inside, seen from above |
| **Lanes** | Time picker (one lane), owner Today and web calendar (the owner's arenas as lanes) | Vertical lanes and time as rows: reads like a scoreboard |
| **Matchday Ticket** | Booking confirmed, booking detail, offline | A pass with a perforated stub: arena, time in scoreboard numerals, booking code |
| **Hold clock** | Checkout | 10:00 in scoreboard numerals plus a thin draining chalk line. Amber under 1:00 |
| **Check-in radar** | Check-in | A 200 m ring, your dot moving in, press and hold to check in, the pin lights green |
| **Chalk lines** | Dividers, section rules, illustrations | 1 px, 8–12% contrast; drawn on (stroke-dashoffset) in hero moments only |

### Anti-goals (unslop list)
- No purple, no gradients-for-the-sake-of-it, no decorative glassmorphism (glass on content cards, stacked glass, rainbow refraction); **functional glass on floating chrome is in, see below**, no neon glow halos, no 3D blobs.
- No emoji as UI icons (the old file used ⚽🟢🔴; replace them with the icon set).
- No generic "dashboard template" look on web (no default shadcn cards everywhere).
- No centered-everything layouts, and no more than 3 font sizes on one card.
- No red except **Closed** and destructive confirmations.
- No illustration people or stock "diverse team high-five" art. Photography is real venues; illustration is court lines only.

## Decisions on the PRD's open design questions

The studio recommends these and builds them into the prototype. Each is reversible through tokens or flags.

| Question | Decision | Why |
|---|---|---|
| **Dark mode at launch?** | **Client decision: ARENA is a dark-mode product.** **Floodlight (dark) is the default on every surface** (player app, merchant mode, merchant web, admin, public pages). Users can switch to **Chalk (light)** in Settings → Appearance: **Dark (default) · Light · Match system**. The choice persists per device. Light must be just as polished; it's the sunlight option, not an afterthought. **Design, critique and screenshot dark first, then verify light.** | Client decision, 18 Dec 2026. The brand mood: a night pitch with one green light |
| **How does merchant mode look different?** | **Both:** a persistent **dark-green "Dugout" chrome** (header + tab bar in #0F3B2B in both themes) **and** a mode pill ("Merchant · Legends Court ▾") pinned to the top, plus a different tab set. Switching plays a full-screen dark-green wipe (300 ms). | An owner must never mistake modes. Colour plus a label plus structure gives three cues |
| **Map provider** | Build behind a `MapView` adapter. **Recommend Mapbox** for brand-grade custom styles (chalk and night maps, styled clusters). The prototype can run on `react-native-maps` with a custom style JSON; web uses MapLibre GL. | Styling control and cluster rendering; the adapter keeps the choice open |
| **Brand direction: keep the old Figma or refresh?** | **Refresh** onto the Logo Book R2 system. The old file is audited and only its structure is reused. | The palette and status system have changed |
| **Languages** | English at launch. Every layout allows **+40% text length** (Pidgin, Yoruba, Hausa or Igbo later). No text baked into images. Strings live in a single `copy/en.ts`. | Future-proofing at no cost |
| **Logo** | **Decided by the client: direction 4, LIVE PIN (4.2), with its six shoulder status badges.** Spec + SVGs in `brand/`. The mark never changes colour; only the shoulder badge does. | The client's decision, 18 Dec 2026 |
| **Glass material** | **Client decision: a clean, moderate, functional glass layer, in the spirit of the latest iOS (Liquid Glass).** It's used only on *floating chrome that sits over content*: the tab bar, top bars once content scrolls under them, map search and controls, map peek cards, sheet headers, toasts, the merchant mode pill, and the walkthrough progress bar and Skip button. Content, lists, cards and primary buttons stay solid. Full rules in `docs/04 §9`. | Client decision, 18 Dec 2026. Glass gives depth and context (you still see the map and the pitch photo underneath) without clutter |
| **Onboarding** | **An animated, story-led walkthrough** (client requirement), with four scenes on one continuous stage. Spec in `docs/06b_walkthrough.md`. | The first impression is the brand |

## Experience principles (how we decide)

0. **Simplicity is the ultimate sophistication.** This is the studio's first rule and its tie-breaker. When in doubt, remove. Each screen should have the fewest elements, the fewest words and the fewest decisions that still do the job beautifully. Complexity belongs in the engineering, never in the user's head. Every critique asks: "What can we take away?"
1. **Next game first.** Every player screen answers "what's my next game, and what do I do now?" before anything else.
2. **One primary action per screen**, in the bottom third, in live green.
3. **Money is never a surprise.** Price breakdown + policy line before any pay or confirm. Refunds are in exact naira.
4. **Status is never colour alone.** Symbol + label, always.
5. **Fast feels better than fancy.** Skeletons shaped like the content; optimistic updates where it's safe; animation under 300 ms except signature moments.
6. **Owners act in one tap.** Merchant actions are big, direct and undoable where possible ("Marked as paid · Undo").
7. **Fair by design.** Strikes, refunds and approvals show the evidence and offer the next step.
