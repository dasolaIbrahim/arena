# Brand: chosen direction **4 · LIVE PIN** (client decision, 18 Dec 2026)

> "There's a game near you, and it's on right now."

The client has picked the **Live Pin** direction (Logo Book R2, pp. 25–31; lead option 4.2), together with **its six status badges** (p. 28). This replaces the open "logo slot" question. Everything in the UI uses this mark.

## The mark
- **The pin:** where to play. The head is a **stadium shape** (a rectangle with round ends), so it doesn't read as an ordinary map pin. There is only one way to draw it.
- **The slot:** the pitch inside, seen from above. A chalk stadium ring with the dark pitch bar inside it.
- **The shoulder dot:** the live light. In the plain mark it's the same colour as the pin (black on light, chalk on dark). In the app icon it is live green.
- **Lockup:** pin + **ARENA** in Archivo Expanded ExtraBold, set wide. The pin's height ≈ the cap height × 1.45, with a gap of ~0.45 × the pin width. Horizontal lockup by default; stacked lockup for splash and posters (p. 31).
- **Versions** (p. 31):
  - Black on white or chalk.
  - Reversed: chalk on black.
  - On colour: chalk pin, dark-green slot, on dark green #0F3B2B.
  - Minimum size: 16 px (at 16 px the stroke is 2.17 px). Below 24 px, drop the wordmark.
- **App icon:** a dark-green #0F3B2B rounded tile, a chalk pin, a dark-green slot and a **live green shoulder dot** (pp. 5, 30).
  - Android adaptive icon: foreground pin, background #0F3B2B.
  - Android notification small icon: a one-colour white pin (Android requires this).

## The six statuses on the pin (p. 28)
**The mark stays the same. Only the badge on its shoulder changes, so the logo never turns red or grey.**

| Status | Badge | Light pin | Dark pin |
|---|---|---|---|
| Live | live green disc + black target (ring + dot) | black pin | chalk pin |
| Available | open pitch-green ring (no fill) | ″ | ″ (darker green ring) |
| Booked | pitch-green disc + black check | ″ | ″ |
| Full | amber disc + black signal bars | ″ | ″ |
| Ask | grey disc + black question mark | ″ | ″ |
| Closed | red disc + black minus | ″ | ″ |

The badge always has a **knockout ring** in the background colour, which separates it from the pin's shoulder (the cut-out in the head).

### Where the status pin appears
- **Map markers** (sport-specific pins from p. 27: the court glyph inside the head replaces the slot) + status badge.
- **Arena header** (small pin + badge next to the status label).
- **Notifications:** iOS shows the full-colour icon and the status symbol next to the title. Android shows the one-colour small icon (pp. 53).
- **Splash and walkthrough:** the pin is the hero object (see `docs/06b_walkthrough.md`).
- **Empty states and the pull-to-refresh indicator.**
- **Live Action:** the Live badge carries the floodlight pulse (`05_motion`). The other badges are static.

### Status badge ≠ status chip
The badge on the pin is the *brand* version. In lists and text, use `StatusBadge` (the same symbol + a text label) from the design system. Both use the same six symbols and colours, so the system reads as one.

## Files in `brand/svg/` (studio redraws for the build)
- `pin-mark-{light,dark}.svg`: plain mark.
- `pin-{live,avail,booked,full,ask,closed}-{light,dark}.svg`: the mark with each status badge.
- `app-icon.svg`.

These are **faithful redraws for prototyping**, built on a 64-unit grid (head x 11–53, y 9–33.6, tail tip at (32, 58); slot ring 30 × 15 at (17, 16); pitch bar 20 × 6; badge centre (51, 11), r 6.5, with a r 9 knockout). **When Prodoktiv delivers the master SVGs, drop them in and keep the same filenames and component API.** Claude Code: build `<Logo/>`, `<PinMark status sport size theme/>` and `<MapPin/>` from these paths in react-native-svg and React, with props, not as separate image files.

## Sport pins (p. 27)
Football (5-a-side) · Basketball · Tennis · Volleyball · Padel · Track and field · Swimming. Each is the same pin with that court drawn inside it from above, in a dark-green or black fill, with the same shoulder badge. Draw the court glyphs from the icon set (p. 54) at a 1.75 stroke, scaled to fit the slot area.
