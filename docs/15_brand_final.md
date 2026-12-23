# 15 · The final brand book, folded in (18 Dec 2026)

> **Second edition, 18 Dec 2026, 21:45.** The owner sent the final edition: **"final brand guidelines... use any needed thing from the document and add to the project"**. Source: `docs/source/ARENA_Brand_Identity_Final_ed2.pdf` (69 pages; the first edition stays beside it for the record). Page numbers below are the first edition's unless marked *ed. 2*. What changed, and where it went, is in **§0**.

## 0. What the second edition changes (ed. 2)
| Ed. 2 says | Where it went |
|---|---|
| **Sora is the one typeface** (pp 25-28, 68). Display **Sora ExtraBold 800**, always capitals, never under 20 px, never body text. Text: **Regular 400** for everything you read, **SemiBold 600** for names, labels and emphasis. No 500 | Tokens: display and score weights 700 → 800; button and label 500 → 600; text weights 400 / 600. Web reads the weight tokens; native loads Sora 400 / 600 / 800 |
| The book's own scale (264 · 200 · 112 · 60 · 32 · 24 · 18) is for covers, posters and the book | Not the app. The app keeps its six sizes (56 · 40 · 24 · 20 · 17 · 14); posters use 112 / 34 as in §6 |
| **Wordmark in Sora ExtraBold** (pp 11-13): lockup geometry wordmark 5.4 C wide, mark 1.75 C centred on the caps (0.37 C above and below), 0.56 C from the dot to the A (tightened to **0.36 C** by the team, meeting 20 Dec 2026, applied 22 Dec); stacked mark 2.2 C, 1 C above the caps | Drawn as outlines from Sora 800 (`scripts/build-wordmark.py`), `LOCKUP` shared by web and native; Archivo removed (owner, 21:25) |
| **Motion reveal, exact** (p 59): pin fades up at 0 ms, set at 250; wordmark slides in at 500, set at 750; **the dot lights at 1000** | `motion.reveal` = pinIn 0-250, wordmarkIn 500-750, dotOn 1000. The splash (Phase 3) runs this |
| **The brand in one page** (p 4): purpose **"Get more people playing"**; personality **the confident captain**; feels **Live · Trusted · Communal · Competitive · Effortless** | `en.brand.purpose`; voice notes in docs/07 |
| **Find · Book · Play · Share** with one line each (p 5) | `en.pillars`. The four walkthrough scenes follow them (docs/06b) |
| **Notifications** (p 40): app icon + the app's status badge, then the title. "Live now · 8 people are playing basketball at Yaba Court, 1.2 km away" · "Booked · Thursday, 7 pm, Pitch 2. See you there" · "Full tonight · Yaba Court is fully booked. Ilupeju has a slot at 8 pm, 3.4 km away" · "A slot opened up · Lekki Five, 6 pm, 5-a-side. Tap to book it" · "Closed today · Ajah Turf is closed till Friday" | `en.notify` (each with its status) |
| **Headlines** (p 64): "YOUR SLOT IS LOCKED IN" is the calm confirmation | `en.payment.booked` = "Your slot is locked in" (was "You're booked") |
| **End card and footer**: "Find a game near you" · "Find, book and play near you" · "Get the app" · "Launching in Lagos" | `en.brand.endCard / footer / getApp / launching` |
| **App icon spec** (pp 33-35): Night ground edge to edge, Chalk pin 59.5% of the height, Signal dot at every size; iOS default, dark and tinted from one drawing; Android adaptive inside the safe circle; favicon and touch icons | Built by `scripts/build-app-icons.mjs` into `apps/mobile/assets/images` (icon, icon-dark, icon-tinted, android layers, splash mark, favicon) and `apps/web/app/icon.png`, `apple-icon.png`. Splash ground Black. Placeholders until 07_Final_Assets: the files win |
| **Explainer series** (p 60): four 9:16 films with voice-over and original music: *Game tonight* · *Book a court* · *Run a tournament* · *Own a court* | Logged for the launch package (Phase 11) |
| **Launch film** (p 61): seven beats in 26 s: Game tonight? · Find a court · See who's playing · Book your slot · Then go play · Share the game · End card. Cuts at 15 s (stories) and 12 s (X) | The walkthrough borrows the beats' order; the share card ("7–5 · Bibs win at Yaba Court") is the result card in the Live/Share work |
| **Words we use** (p 63): players · court, pitch · book a slot · it's on · near you · 7 pm · ₦3,000 · your team | Already in §7 and the copy tests |
| **Next step: trademark** (p 68): the name and the Live Pin haven't been searched or registered | Owner action, logged in docs/11 |
| **The files win** (p 68): if the book and the files disagree, the files are right | Unchanged; 07_Final_Assets (557 files, 3 MB) still to come |

Source: `docs/source/ARENA_Brand_Identity_Final.pdf` (Prodoktiv, December 2026, 61 pages). The owner: **"everything about the brand is here."** This document wins any brand conflict with the kit (`brand/LOGO.md`, Logo Book R2, docs/04 §1-2 and §6, docs/05 durations). The brand's own rule on p 60: *if the document and the files in 07_Final_Assets disagree, the files are right.* The asset package (558 files) has not been delivered yet; everything below is rebuilt from the book and is swapped for the files when they arrive, with the same filenames and component props.

Two owner notes the same day, after the book:
- **"use signal as the main green primary color"** (with the Signal / Live #22E27A swatch). Signal is the main green: the one main button in both themes, the live dot, focus and the go actions. Pitch stays the court and state green.
- **"typography specimen and combination, display and body font"** (with the "TAP THE GREEN DOT" pairing, dark and light, saved at `references/brand/type-pairing-tap-the-green-dot.png`). At the time: Archivo Expanded 800 capitals for display, Inter Tight for everything you read. Replaced that evening by Sora for display and text (§3).

## 1. The Live Pin (pp 5-15)
"There's a game near you, and it's on now." Four parts: the **head** (a stadium seen from above, 4 wide to 3 high), the **pitch** (the field inside, seen from the stands), the **live dot** (Signal green, cut into the right shoulder, always this green) and the **point**.

Construction, 48-unit grid (p 6-7). For checking only; never rebuild the pin from it once the files arrive.

| Part | Measure |
|---|---|
| Stadium head | 36 × 27, ends r 13.5, top at y 4 (so the centre is (24, 17.5)) |
| Flanks | straight tangents from each end circle to the tip at (24, 46.5) |
| Pitch cut | 24 × 14, r 7, centred in the head (two thirds of the head's width); walls 6 at the sides, 6.5 top and bottom |
| Centre bar | 15 × 5, r 2.5, 4.5 clear of the cut all round |
| Live dot | ø 8.5 (r 4.25) at (40.5, 5.5), with a 2.25 cut ring into the head |
| Body box | 36 × 42.5; mark box with the dot 38.75 × 45.25 |
| At 16 px | the walls are 2 px and the pitch stays open |

In code: `packages/brand/src/web.tsx` (`HEAD_PATH`, `PITCH_CUT`, `CENTRE_BAR`, `DOT`, `COURT_WINDOW`), with the holes as an SVG mask so the ground shows through. `packages/brand/scripts/build-svg.mjs` writes `brand/svg/` from the same numbers.

**Lockups (pp 8-9).** Measured in C, the cap height. Horizontal (default): mark 1.75 C tall, 0.57 C from the dot to the A, tip 0.37 C below the baseline, pitch centre 0.75 C above it. Stacked: mark 2.2 C tall, 1.0 C above the caps, its box centred on the word. Wordmark: Sora ExtraBold 800, drawn as outlines, 5.4 C wide (edition 1 drew it in Archivo Expanded, 6.89 C wide). Mark alone where ARENA is already named (app icon, map, avatars, favicon). Wordmark alone only when the pin is already on the page. Use the files; never re-space by eye.

**Colour versions (p 10).** Primary: Chalk with the Signal dot on Black. Then colour on Night; Chalk on Black (one colour); colour on Chalk (the light variant: Black pin, Signal dot); Black on Chalk; Chalk on Night; Black on Mint.

**On photography (p 11).** Put the logo on a calm, dark part of the picture. If it's busy, a Black scrim 0 → 72% over the lower 55%, flat for the last 15%, so chalk keeps 4.5 : 1 or better.

**Clear space (p 12).** X = the live dot with its ring. Mark: X = 0.29 × the mark's height. Lockups: X = 0.5 × the cap height. Nothing enters it.

**Minimum sizes (p 13).** Mark 16 px tall (below 24 px use the app icon tile). Horizontal lockup 96 px wide. Stacked 64 px wide. Wordmark 64 px wide.

**Misuse (pp 14-15).** No stretching, rotating, recolouring or moving the dot, redrawing or rounding the head, outlines, shadows, glows, gradients, typed wordmarks, status colours on the pin, or Night on Black.

## 2. Colour (pp 17-18)
Seven colours. Black is the base, Night the second ground, and Signal (Live) is kept for signals and the one main button.

| Name | Hex | Role | Share of a frame |
|---|---|---|---|
| Black | #0A0B0A | The base: app, posters, video, the logo | 55% |
| Night | #0F3B2B | Second ground: cards, panels, maps, the app icon | 20% |
| Chalk | #F3F1EA | Type and the logo on dark; the ground of the light variant | 12% |
| Pitch | #1F9D63 | Courts on the map, available and booked states. Black text on it; Chalk only from 24 px | 6% |
| Mint | #DDEFE4 | Quiet panels and tints in the light variant | 4% |
| Signal (Live) | #22E27A | The live dot and live signals, badges, **the one main button**. Never a large background | 3% |
| Stone | #8A918D | Secondary text on Black, dividers, the Ask status. Not for text on Night | |

Checked pairs (p 18): Chalk on Black and on Night AAA at any size · Stone on Black AA (6.1 : 1) · Signal on Black AAA (live labels, big numbers) · Black on Chalk AAA · Black on Pitch AA (available and booked pills) · Black on Signal AAA (live badges, the main button) · **Signal on Chalk 1.5 : 1, never text, the dot only.**

Token mapping (`tokens/tokens.json` v2): palette renamed to the brand names (`black night pitch live/signal chalk mint stone`); `surface.panel` and `surface.map` = Night in dark, Mint in light; `text.secondary` = Stone in dark; `line.default` = Stone at 28%; `action.primary` and `action.go` = Signal with a Black label in both themes (owner); `status.ask.dot` = Stone; status `on` = Black for every badge.

## 3. Type (ed. 2, pp 25-28)

**Sora is ARENA's one typeface.** The owner chose it on 18 Dec ("Use sora as the official typeface now: display and body font its more interesting") and the second edition makes it the book's.
- **Display: Sora ExtraBold 800, capitals always** (type in sentence case, let the style set the caps). Tracking −0.5% from 40 to 56 px, −1.2% at poster size. Leading 1.0 to 1.08, 0.94 on posters. For headlines, scores, prices, distances, video titles. Never body text, labels or anything under 20 px. Only as big as its job: 24 for headlines, tickets and totals; 40 and 56 for posters and specimens. Numbers set in display: "7–5 ₦3,000 1.2 KM 7 PM".
- **Text: Sora 400 and 600, no 500.** 400 for everything you read; 600 for names, labels, buttons, titles and emphasis. Sentence case everywhere. Tabular figures in lists, prices, times and scores. Money "₦3,000" (no space). Time "7 pm, 7:30 pm, Thursday 18 December".
- **Scale: six sizes, nothing in between** (px at 1600 wide, scaled with the layout): 56 and 40 display capitals (leading 1.04 / 1.08) · 24 Sora 600 (1.25) · 20 Sora 400 (1.45) · 17 Sora 400 and 600 (1.5) · 14 Sora 400 (1.45). The website's hero headline may go to poster scale, about 120 px on desktop and 56 on phones (owner, 23 Dec 2026).
- No full stop on a one-line headline, caption or button. 45 to 75 characters per line. Fallbacks: system-ui, then sans-serif. Sora is SIL OFL 1.1 and ships inside the app (web: variable, through next/font; native: `@expo-google-fonts/sora` at 400, 600 and 800).
- **The wordmark is Sora ExtraBold too**, as the book draws it on pp 11-13 (owner, 18 Dec 21:25: "the word mark beside the icon is in sora"). Drawn as outlines, never typed: `packages/brand/src/wordmark.ts`.

Token mapping: `font.family.display` and `font.family.text` are both Sora; the scale is `displayXL 56 · displayL 40 · displayM 24 · titleL 24 (600) · titleM 20 (600) · lede 20 (400) · body 17 (400) · bodyStrong 17 (600) · button 17 (600) · label 14 (600) · caption 14 (400) · scoreXL 56 (800) · scoreL 40 (800) · scoreM 24 (800)`. There is no small uppercase label style: labels are Sora 600 in sentence case.

The first edition (pp 19-21) set Archivo Expanded for display and Inter Tight for text. Both are retired.

## 4. The status system (pp 23-24)
Six statuses, each a colour and a glyph, drawn as a round badge. On the mark the badge takes the live dot's place, inside its cut, with a ring in the ground colour. In lists and cards the badge leads a pill.

| Status | Means | Fill | Glyph |
|---|---|---|---|
| Live | People are playing now | Signal #22E27A | Pulse: a dot in a ring |
| Available | You can book a slot | Pitch #1F9D63, as an open ring | Open ring |
| Booked | Your slot is confirmed | Pitch #1F9D63 | Tick |
| Full | No slots left today | #F5A524 | Three rising bars |
| Ask | Ask the venue owner | Stone #8A918D | Question mark |
| Closed | This arena is closed | #E5484D | Bar |

Rules: never colour alone · badges only (never on the pin, the wordmark, buttons or backgrounds) · one at a time (Live beats Booked, Booked beats Available). Pill copy in the book: "Live, 8 playing · Available at 6 pm · Booked, Thu 7 pm · Full tonight · Ask the venue · Closed till Friday".

## 5. Pins by sport, app icon, icons (pp 25-29)
- **Sport pins:** the head, the point and the dot never change; the court replaces the pitch, drawn from above in the **22 × 13 window** where the pitch was, lines **1.6 units**. Never a ball or a player. Map pins **32 to 48 px**; below 32, the plain mark. Files come in Night, Black and Chalk, and on a Night tile.
- **App icon:** the mark on Night with the dot lit. Chalk pin centred on its 48 grid in a **76-unit square**, pin height **59.5%** of the icon. iOS 1024 px square with no corners (dark and tinted too); Android 108 dp adaptive icon inside the 66 dp safe circle; web favicon 16 to 48 px, 180 touch icon, 192 and 512.
- **Icons:** 24-unit grid, draw inside 2 to 22, stroke 1.75 with round caps and joins, radius 2 on rectangles, dots r ≥ 1.25, sizes 16 / 20 / 24 / 32 (bigger: in a tile). One colour from the text beside it; status icons keep their colours. The set: 8 sports (11-a-side added 23 Dec 2026), 9 amenities, 10 navigation, 6 status.

## 6. In use (pp 31-53)
- **In the product:** Night maps, Chalk cards, Signal only where something is live or needs a tap.
- **Notifications:** the app icon plus the same status badge in front of the title (iOS); the one-colour mark in the Android status bar.
- **Photography:** real Lagos players on real courts at night, warm floodlight, dark edges. Warm true skin, never a green tint, never a duotone, never cold and grey, never cropped through a face, never small files. Scrim only under the logo, 72% at most.
- **Image containers:** rounded rectangle (radius 36 on a 1200 px poster, 24 panels, 16 cards, 8 thumbnails) · Pin (once per layout, large, the face inside the head) · Arch (the head as a window, for places) · Circle (people; the dot on the rim if live). Whole, large, upright; never a sliver.
- **Posters:** 1200 × 1800, 96 px margins, lockup 300 px top left, headline Sora ExtraBold 800 caps 112 px (leading 0.94, tracking −1.2%, two lines of 3 to 6 words), support line Sora 400 at 34 px with no full stop, footer with the app icon and store pills. One status pill at most.
- **Motion:** motion is the live dot coming on. **One easing** `cubic-bezier(0.22, 1, 0.36, 1)` for everything: no bounce, no overshoot, no spring. **Three durations:** 150 ms feedback, 250 ms a change, 400 ms something that enters. **The dot** pulses at most once every 2 seconds and only while something is live: scale 1 → 1.3 and back with a fading ring, 800 ms. **The reveal (ed. 2, p 59):** the pin fades up (0 ms) and is set (250), the wordmark slides in (500) and is set (750), the dot lights (1000). What moves: opacity and position by a few pixels; never the pin's shape, colour or angle. **Reduced motion:** the dot stays lit and still, cuts replace slides.

Token mapping: `motion.easing.brand`, `motion.duration.{feedback,change,enter,pulse,pulseEvery,reveal}`; the kit's springs are removed. Finger-driven surfaces follow the finger and settle on the brand easing.

### What the poster gallery shows (the owner's 18 images, `references/brand/posters/`, read in `references/brand/README.md`)
- Night is a full ground for player-facing work (7 of 16 posters), with chalk type and chalk pins on it.
- Pills are inverse surfaces: Chalk with Black text on dark grounds, Black with Chalk text on light; the badge leads; one pill per layout; they sit over photos, beside the lockup or under a table.
- The app's own card (poster 08): chalk surface, status pill first, name in Sora 600, meta "Surulere, 2.1 km away, 8 playing" in Stone, radius about 16.
- The fixture table (poster 10): Where / Kick-off / Players, Stone labels, chalk values, hairline dividers.
- Lines are the only illustration: court lines, brackets and map streets, thin and one colour (a lighter green on Night, dark green on Black, Mint on Chalk).
- The footer is the app's voice: Night icon tile with a hairline outline, "ARENA" + "Find, book and play near you", store badges as inverse pills.

## 7. Voice (pp 56-57)
Short, specific, local, calm. Verb first, one idea per line, no exclamation marks. Write **players** (not users) · **court, pitch** (not facility, venue) · **book a slot** (not make a reservation) · **it's on** · **near you** · **7 pm** (not 19:00 hrs) · **₦3,000** · **5-a-side** · **your team**. Headlines name a place, a time or an action, in capitals, six words at most, no full stop: "TAP THE GREEN DOT", "THERE'S A GAME ON NEAR YOU", "IT'S ON IN LEKKI", "LIGHTS ON AT 8 TONIGHT", "THE GAME IS 2.1 KM AWAY", "YOUR SLOT IS LOCKED IN". In the moment: "Live · 8 playing at Yaba Court, 1.2 km away", "Booked · Thursday, 7 pm, Pitch 2. See you there", "Full tonight. Ilupeju Arena has a slot at 8 pm", "Closed till Friday. We'll tell you when it opens".

`packages/format` now writes "7 pm", "7:30 pm", "7 pm to 8 pm", "Thu 18 Dec" and "Thursday 18 December". The owner's " · " rule for list items stands; "court" and "pitch" are the words on screen while the data unit stays the arena (docs/14).

## 8. Deltas against the kit, and what the tiles must flag
| Kit said | Brand book says | Studio call |
|---|---|---|
| Pin on a 64-unit grid, dot in the pin colour | 48-unit grid, dot always Signal green | Redrawn; `dot="mono"` for the one-colour versions |
| Archivo for body text | Sora 400 and 600 for everything you read | Switched (tokens v2, next/font) |
| Label style: Archivo Expanded 11 px uppercase | Display never under 20 px; labels Sora 600 | Switched; no caps labels, no eyebrows |
| Dark green = merchant-only Dugout chrome, never player chrome | Night = the second ground for cards, panels and maps | **Flag at the Phase 1 gate.** Proposal: Night is a general second ground; merchant mode stays distinct by its mode pill, its own tabs and a Pitch strip, not by owning the colour |
| Springs for finger-driven motion, ambient pulse 2400 ms | One easing, no springs; pulse 800 ms, at most every 2 s | Brand wins; springs removed |
| "7:00pm", "6:00pm to 7:00pm" | "7 pm", "7:30 pm" | Brand wins; `format` updated |
| Radii 6 / 10 / 14 / 20 / 28 | 8 / 16 / 24 / 36 (+ 12 for inputs, pill for buttons and chips) | Brand wins |
| Light primary button black | Signal is the main green primary (owner, after the book) | Signal in both themes, black label |
| Status glyph names target / check / minus | pulse / tick / bar | Renamed in tokens |

## 9. Still to come from Prodoktiv
The trademark search and registration (Nigeria first, then every launch market) is the owner's next step before launch (ed. 2, p 68).

`07_Final_Assets/` (logos, app-icon, status, pins, icons, tokens, fonts; README.md), the web version of this book, and the launch explainer stills. When the tokens JSON arrives, diff it against `tokens/tokens.json`; the files win.
