# Reference synthesis · Phase 0 · 18 Dec 2026

66 client references, every one opened and read by eye (two researchers, 33 each), checked against `CATALOG.md`. The per-image notes are at the end. The prior design round (53 floodlight-dark screens) is audited separately in `docs/research/prior-work-audit.md`.

**In one breath:** the references that feel most premium are the quietest. One big number per view. Real product pieces floating on black. A photo above and a solid sheet below. Thin lines that mean something: dashed means "not yet", solid means "settled", and lit means "now". Glass stays on the dock and the controls. That is Floodlight already. The references sharpen it rather than change it.

## 1. Patterns across the references

1. **Product UI is the hero.** Onboarding shows real pieces of the app floating on black, with two lines of copy and one CTA (13-05-42, 13-06-21, 13-06-27, 13-06-39, 13-06-01).
2. **One big number per view, and the minor part steps back.** A smaller currency symbol, grey seconds, a unit at half size, a date at 3× its weekday (13-21-52, 13-25-55, 13-20-56, 13-18-09, 13-22-08).
3. **Lit, unlit and dashed carry state.** Dot-matrix digits, rings made of dots, heat grids, and dashed outlines for empty slots, unknown teams and the next target. Lit means now or done. Dim means later. Dashed means not yet (13-25-55, 13-26-29, 13-22-01, 12-01-34, 13-19-06, 13-19-24).
4. **Photo above, solid dark sheet below.** Key-value rows, a short button group, one floating pill for the main action (13-07-05, 13-11-44, 13-14-01).
5. **Stadium pills as building blocks.** Pills hold text, portraits, photo crops and connector labels, not just buttons. This echoes the Live Pin's stadium head (12-02-12, 13-06-39, 13-19-24).
6. **Floating docks with a solid lens.** Often split: the tab pill plus a separate round action (13-22-55, 13-22-08, 13-25-31). Real glass sits almost only on docks, search bars and small controls. Most "frosted" card bottoms in the set are opaque gradients, not blur (13-24-56, 13-24-45, 13-25-38).
7. **Big choices, one strong selected state, and a CTA that repeats the choice.** "Build my 1.5 h walk" (13-21-44, 13-20-27, 13-23-07).
8. **Brackets as thin lines with the labels on the lines.** LOSER and WINNER pills on dashed connectors, dashed circles for teams not yet known, round names running down the arms (13-19-24, 13-19-06, 13-20-14, 13-20-07).

## 2. How they sharpen Floodlight

| Pillar | Move | From |
|---|---|---|
| Chalk & Pitch (structure) | **Give chalk lines a grammar:** dashed = open or not yet (the 200 m ring before you're inside it, TBD bracket slots, empty tiles, "add" tiles), solid = settled. One `border.dash` token | 12-01-34 · 13-19-24 · 13-19-06 |
| Chalk & Pitch | Photo above, solid sheet below, for P09 arena detail, P14 booking detail and M05 owner view. Key-value rows without labels where the data formats itself | 13-07-05 · 13-14-01 |
| Chalk & Pitch | Concentric radii as a written rule: inner radius = outer − inset. Our tokens already follow it (card 20, inset 6, image 14) | 13-21-35 |
| The Light (signal) | **Lit vs unlit as the whole colour story.** Everything sits in chalk and ink, and the only lit thing is the live green. In brackets, chalk lines throughout, and live green only for the live match and the winner's path (not "gold → green" everywhere, as the catalogue said) | 13-25-55 · 13-19-06 |
| The Light | The tab-bar lens and the segmented-control thumb are both solid chalk, so "selected" looks the same everywhere | 13-22-55 · 13-15-34 |
| Matchday (energy) | **One hero number per screen**, in scoreboard numerals. Dot-matrix digits become ARENA's countdown face, used only for the hold clock, "check-in opens in" and the walkthrough | 13-25-55 · 13-21-52 · 13-20-56 |
| Matchday | The CTA repeats the choice where money moves: "Pay ₦12,875", "Join · ₦50,000", "Mark in use · 1 hr". Honest money in the button itself | 13-21-44 |
| Matchday | Big date tiles in the picker: numerals at scoreL over a small weekday | 13-18-09 · 13-20-27 |
| Glass | 13-23-40 is the bar. A gradient rim highlight (bright top-left, fading down the sides) reads more like real glass than a flat 1 px top line | 13-23-40 |
| Glass | Text zones on photo cards use an opaque gradient fade, not blur. Cheaper on budget Android and inside the glass rule | 13-24-56 · 13-24-45 |

## 3. Conflicts and how we resolve them

1. **Colour.** Many refs are purple, orange, blue, gold or lime. We take the structure and energy, never the hue. Gold brackets become chalk lines with a green winner's path.
2. **White CTAs in the onboarding refs** (13-05-42, 13-06-01). Our dark primary is live green. `docs/06b` and the catalogue say "white CTA"; that wording is corrected. Studio proposal for the walkthrough (needs your yes): during the story, **Continue** is a chalk pill, so the only green on stage is the live pins. At the Welcome frame it fills live green and becomes **Continue with phone**. The light coming on is the last beat of the story.
3. **Glass on content.** Several refs put glass on cards, picker panels or chips (13-15-46, 13-18-09, 13-11-50). We don't. Glass stays on floating chrome (docs/04 §9).
4. **Gamification.** Podiums, streak flames, reward ladders, 3D badges and a casino countdown (13-20-56) are energising but don't belong near money or strikes. Use them only in tournaments and the profile, and never with a currency or flames. Ghost rank numerals are fine in standings.
5. **Photo-led layouts vs low data.** Keep the photo-above layouts and the Welcome mosaic, but load them thumbhash → 320 px webp → full on demand. The mosaic uses small crops.
6. **Huge numerals vs 1.3× font scaling and +40% text room.** Hero numbers must reflow, not clip. Dot-matrix digits only at 40 pt and up, always with a text label for screen readers.
7. **Stock-looking portraits** in the refs. ARENA photography is real Lagos venues and real players only, no stock "team high-five" art.

## 4. Proposed token changes (not applied until a tile is picked)

```diff
  "border": {
    "hairline": 1, "strong": 1.5, "focus": 2,
+   "dash": [4, 4]                       // open / not yet: radar ring, TBD bracket slots, empty tiles
  },
  "font": { "scale": {
+   "scoreDot":   { "grid": "5x7", "minSize": 40, "lit": "text.primary", "unlit": "line.chalk", "warn": "status.full.fg" },  // countdowns + walkthrough only, always with a text label
+   "scoreGhost": { "family": "display", "size": 96, "weight": 800, "opacity": 0.1, "a11y": "hidden" },                     // decorative rank numbers in standings
+   "displayPoster": { "family": "display", "size": 64, "line": 60, "weight": 800, "web": true }                           // PW3 hero, store and OG images only
  }},
  "material": { "glass": {
-   "floodlight": { "highlight": "rgba(243,241,234,0.14)", … }
+   "floodlight": { "highlight": { "type": "rim", "from": "rgba(243,241,234,0.22)", "to": "rgba(243,241,234,0.06)" }, … }
-   "chalk":      { "highlight": "rgba(255,255,255,0.70)", … }
+   "chalk":      { "highlight": { "type": "rim", "from": "rgba(255,255,255,0.85)", "to": "rgba(255,255,255,0.35)" }, … }
    "tabBar": { "inset": 12, "height": 64,
+     "lensInset": 6
    }
  }}
```
Component notes (no token change): DateStrip tiles 64 × 80 at radius.lg, scoreL numerals over a footnote weekday · SegmentedControl thumb uses surface.inverse · `format.naira` gets a display variant that returns the symbol and the amount separately so the ₦ can sit smaller · Welcome mosaic columns drift 6-10 px over 3 s (transform only, still under reduce motion) · test glass blur 16 vs 24 on the map controls only, tint stays ≥ 0.58 for AA.

## 5. What goes into the three style tiles (Phase 1)

All three use the Live Pin, dark first, the locked palette and the same four sample pieces: arena card, court lanes, checkout bottom bar, Matchday Ticket. Plus type, colour and a motion sample.

| Tile | The idea | Driven by |
|---|---|---|
| **A · Faithful Floodlight** | The docs as written, plus the line grammar above (dashed open, solid settled, lit now). Photo-above sheets, a lens dock, scoreboard numerals in Archivo Expanded | 13-18-09 · 13-20-27 · 13-14-01 · 13-07-05 · 13-22-55 · 13-23-40 · 12-02-12 |
| **B · Editorial, poster-led** | Matchday turned up. Big wide headlines, ghost numerals, wide-tracked names, bracket-poster layouts, photo mosaics. Most energy, most risk to "one idea per screen" | 13-15-34 · 13-18-44 · 13-20-14 · 13-20-07 · 13-06-57 · 13-06-01 · 12-00-49 |
| **C · Minimal, Apple-calm** | Monochrome restraint. One number per view, dot-matrix countdowns, generous space, almost no borders, green only when something is live | 13-05-42 · 13-25-55 · 13-21-44 · 13-21-52 · 13-22-08 · 13-26-29 · 13-21-10 |

Studio lean, to test in the tiles, not a decision: A's structure with C's restraint, and one B moment per flow (the ticket, the bracket, the Welcome).

## 6. Catalogue corrections (from the per-image pass)

- 12-01-00 shows no amount pills. It and 13-05-53 are copies of the same store set; 13-06-50 is the clearest.
- 13-05-42: the CTA we take is live green, not white (docs/06b also says "white"; corrected above).
- 13-11-50: only the title pill can be glass in ARENA; glass amenity chips break docs/04 §9.
- 13-13-31 and 13-15-09: neither tab bar is a glass floating dock.
- 13-18-19: drop the active-tab glow altogether (neon glow is on the slop list).
- 13-19-06: don't recolour gold to live green everywhere; chalk lines, green only for live and the winner's path.
- 13-21-16, 13-20-56, 13-26-29 have no glass; on 13-22-08 only the buttons and dock are glass.
- 13-24-56's bottom is an opaque gradient, not frosted.
- 13-20-49 has no reward ladder. 13-21-04 isn't pixel type or monochrome.
- 13-26-25's "glass icon" is a glossy 3D blob (against our rules).
- 13-23-30 and 13-25-48 are more useful than catalogued (see their entries).

## 7. Local vision model

`gemma3:12b` was tried on 13 images across both halves. It took 24-93 s per image under load, timed out 4 times, invented glass on most images and misread colours. Nothing here comes from it unchecked. Reference reading stays with Claude; the local vision model is kept for simple screenshot lint checks (see `docs/SKILL_MAP.md`).

---

# Per-image notes

### REF-12-00-49 · Agency poster series with photos in notched frames
- What it is: A set of 4 portrait social posters for a design studio. Not an app screen.
- What the client likes: No note; studio read below. (CATALOG: rounded photo framing for public web and social posters.)
- Steal (specific, transferable): The text panel "bites" into the photo frame. Where they meet, the corner turns inward with a ~24 px radius, so photo and text lock together. The headline sits in the bite: 3 lines, flush-left, about 3x body size. A small pill CTA bottom-right and a chevron row (>>>>) as a swipe cue.
- Don't take: The pink, coral and mint mix; stock people at desks (ARENA uses real venues and players); speech-bubble shapes.
- Maps to ARENA: PW2 tournament share image, PW3 landing sections, social posters for arena launches (court name in the bite over a venue photo).
- Token impact: none (radius.lg 20 and radius.xl 28 cover it).
- CATALOG check: confirmed.

### REF-12-01-00 · Store screenshot set (Humwork) photographed on a laptop
- What it is: 4 App Store screenshots on a laptop screen. It is the same set as 13-05-53, 13-06-50 and 13-06-57.
- What the client likes: No note; studio read below.
- Steal (specific, transferable): The "Online when you want" frame. The app icon sits in the centre, people sit on 2 or 3 thin concentric rings around it, and each avatar has a small green online dot and a role label. The headline is 2 lines, flush-left, in the lower third.
- Don't take: Rainbow gradient type, the 3D robot mascot, the orange and blue swooshes, stock portraits.
- Maps to ARENA: 06b scene 1 (players around the Live Pin) and the welcome end state; owner landing ("players near your arena").
- Token impact: none.
- CATALOG check: **Correction.** No floating amount pills are visible in this shot; those are in 13-06-50 and 13-06-57. The useful part is the orbit frame. This is a blurry copy of the Humwork set; use 13-06-50 as the master.

### REF-12-01-34 · Dark-green tile grid with dashed empty tiles and cursor labels
- What it is: A marketing illustration for a doctor-matching service: rounded-square tiles in a diamond grid on dark green.
- What the client likes: ★ (CATALOG) the empty or available slot metaphor; the palette match.
- Steal (specific, transferable): Three tile states with almost no colour: filled (solid dark tile, 1 px light-green outline), photo (a person inside the tile), empty (dashed outline and a faint diagonal hatch, fading out toward the edge of the grid). The centre tile is solid light green and holds the logo. Tiles ~120 px, radius ~24 (about 20% of the side), gap ~14 px. White pill labels with a small arrow pointer, like a multiplayer cursor.
- Don't take: The lime tone (use live green on the one centre tile only); stock doctor portraits. Do not use the hatch for "empty": in ARENA, stripes already mean "taken" on CourtSlotChip.
- Maps to ARENA: 06b scene 1 option ("courts near you" as a grid, Live Pin in the centre tile); EmptyState; M02 merchant onboarding ("add your courts", dashed empty tiles); CourtLanes free vs taken.
- Token impact: Proposal: add `border.dash` = [4, 4] so every dashed "open / not yet" outline (tiles, the 200 m radar ring, bracket TBD slots) uses one token.
- CATALOG check: confirmed, with one rule: dashed outline = open; stripes stay reserved for taken (docs/04, CourtSlotChip).

### REF-12-02-06 · Two business owners with an arc of stat badges
- What it is: A marketing hero for small-business software: café owners at a laptop with a halo of round and pill badges.
- What the client likes: No note; studio read below.
- Steal (specific, transferable): About 12 badges on a semicircle around the subject's head. Circles alternate with pills turned along the arc. Each badge carries one thing: an icon, "+167%", "X8 ↑". Short numbers, no sentences. The arc frames the face and leaves it clear.
- Don't take: Yellow, blue and the mixed palette; the stock photo. Our badges: chalk and dark green, with at most one live-green badge.
- Maps to ARENA: Owner pitch: PW3 merchant section, P27 Become a merchant, M02 intro. An arena owner photo with "+38% fill rate", "₦142,000 today", "8 playing".
- Token impact: none.
- CATALOG check: confirmed. The subjects are small-business owners, so this fits the owner pitch, not the player side.

### REF-12-02-12 · Stadium-pill modules on near-black, in green and mint
- What it is: A brand composition for a fintech (OnProfit): rows of pills holding a slogan, portraits, an icon bar, the logo and the wordmark.
- What the client likes: ★ (CATALOG) stadium pills as layout modules.
- Steal (specific, transferable): Every module is the same height (~90 px) and fully rounded. Three rows with ~20 px gaps make the block read as one rectangle. Each pill holds one kind of content. Portraits break out of the top of their pill: the head rises above the edge. Key words in the slogan switch to mint. The palette is almost ours (near-black, dark green, mint, light mint).
- Don't take: Stock portraits (use cut-outs of real players at real venues); the brand mark and wordmark.
- Maps to ARENA: PW3 landing hero and section breaks, PW2 share images, store screenshots, merchant landing. A possible 06b welcome beat: pills for "Find · Book · Check in · Play". The pill repeats the Live Pin's stadium head.
- Token impact: none; it backs radius.pill and the palette.
- CATALOG check: confirmed; add the head-breaking-out-of-the-pill device.

### REF-13-05-25 · Language app story screen, phone in hand
- What it is: A marketing photo of a phone showing an onboarding story screen (Clawerly).
- What the client likes: No note; studio read below.
- Steal (specific, transferable): A full-bleed photo fading to the brand colour in the bottom 40%. A story-style progress line at the top. A summary card with a soft bump in its top edge that holds an avatar, and a "from → to" line ("English A2 to B1" → "12 weeks") with a small circle arrow between. A swipe-up chevron under the card.
- Don't take: Orange; the tilted headline; wavy edges used as decoration.
- Maps to ARENA: Device-in-hand shots for PW3 and the store; P12 Booking confirmed summary ("Court 2 · 7pm" → "Starts in 3 h"); 06b personalisation ("What do you play?" → "Where do you play?").
- Token impact: none.
- CATALOG check: confirmed, but the catalogue undersells it: the "from → to" summary card is the part to take, not only the device-in-hand framing.

### REF-13-05-42 · "Anything" dark onboarding: splash, floating product UI, one Continue
- What it is: Six onboarding screens of an AI app builder (iOS), dark.
- What the client likes: ★ (CATALOG) product UI as hero, minimal copy, one CTA, Skip.
- Steal (specific, transferable): Splash is one chalk mark centred on near-black, nothing else. Each scene shows a real product piece (prompt card, review checklist, revenue chart) floating with 1 or 2 ghost cards behind at ~40% opacity, slightly turned. Headline flush-left, 2 lines, ~28 pt, at ~60% of screen height; page dots under it; one full-width Continue pill (~52 pt) at the bottom; Skip as text top-right. Scene 4 draws a step flow (Publish → Review → Live) joined by thin vertical lines. Money appears as a floating pill ("$21,032.32").
- Don't take: Third-party logos; the white CTA (in Floodlight the primary is live green, docs/04 §1); the sky paywall.
- Maps to ARENA: 06b walkthrough (all scenes), P00 splash, a step flow for scenes 2 to 3 (Book → Check in → Live).
- Token impact: none.
- CATALOG check: **Correction:** "one white CTA" should read "one CTA". In ARENA it is live green on black. docs/06b repeats "a single white CTA" in its reference anchors; flag it to the art director.

### REF-13-05-53 · Closer crop of the Humwork store set
- What it is: The same 4 store screenshots as 12-01-00, shot closer.
- What the client likes: No note; studio read below.
- Steal (specific, transferable): Same as 12-01-00 and 13-06-50: the orbit frame and the large 2 to 3 line headlines.
- Don't take: Rainbow type, the mascot, the swooshes.
- Maps to ARENA: As 12-01-00.
- Token impact: none.
- CATALOG check: **Correction:** not a separate "family". It is the same image as 12-01-00 at a closer crop. Treat it as a duplicate.

### REF-13-06-01 · Welcome screen: photo mosaic fading to black, Sign in and Get started
- What it is: The welcome screen of a social streaming app (iOS), dark.
- What the client likes: ★ (CATALOG) the welcome screen structure.
- Steal (specific, transferable): A masonry of portrait photos (3.5 columns, columns offset by half a tile, radius ~16, gap ~8) fills the top ~55% and fades to pure black by the middle. A three-dash page indicator, the active dash about 3x longer. Two stacked full-width pills: Sign in as a dark ghost with a hairline, Get started solid. The mosaic invites slow motion: columns could drift at different speeds.
- Don't take: The orange glow rising from the bottom (reads as a neon halo); the centred 3-line body (cut to one line); fashion portraits.
- Maps to ARENA: 06b welcome end state with Lagos court photos (4:5, thumbhash, small images only); the CTA pair "Continue with phone" (go) over "I have an account" (ghost).
- Token impact: none. Motion proposal: alternate columns drift 6 to 10 px over 3 s (transform only), still under reduce motion.
- CATALOG check: confirmed.

### REF-13-06-21 · Panora onboarding: photo splash, lit watch, notification scene
- What it is: Three onboarding screens of a stress-tracking app (iOS), dark.
- What the client likes: No note; studio read below. (CATALOG: glow behind the hero object; a notification mock as a scene.)
- Steal (specific, transferable): One hero object per scene, centred in the top half: a watch, then a lock screen with one notification. The notification is the proof, a real system surface rather than an illustration. Big numerals inside the mock ("85", "9:41"). A small language chip with a globe, top-right.
- Don't take: Orange; the glow as a halo (docs/02 bans neon glow). If we light an object, make it a floodlight pool: a soft, low (≤ 12% opacity) chalk wash under the object, not a coloured ring. Centred title and subtitle.
- Maps to ARENA: 06b scene 3 ("You're live on Court 2" as a lock-screen notification); P04 permission prime; P24 Notifications empty state. The language chip is an option for later, when Pidgin or Yoruba arrive.
- Token impact: none.
- CATALOG check: confirmed, with the glow limit above.

### REF-13-06-27 · Panora: hub and spokes, photo stack, ticket pass with plan radios
- What it is: Three more Panora screens: an insights scene, a themes scene and the Pro paywall.
- What the client likes: No note; studio read below. (CATALOG: hub-and-spoke scene; the ticket card.)
- Steal (specific, transferable): Hub and spokes with depth: the centre icon in 2 concentric rings, satellites at three sizes and opacities so they read near and far. Photo cards scattered in depth around one centre card. The pass: a row of punched dots along its top and bottom edges, a few key-value lines and a signature. Plan radio cards: selected has a 1.5 px chalk outline and a filled radio; unselected is a surface step with no border; a small tag ("Save 40%") overlaps the top-left edge.
- Don't take: Orange; the mountain illustrations; the cream pass (our ticket is dark, with a chalk perforation).
- Maps to ARENA: MatchdayTicket (punched-dot perforation along the stub); W06 policy preset cards and W13 badge purchase (radio cards); 06b scene 1 (pins at different depths around "you").
- Token impact: none; the selected outline is border.strong 1.5 with line.strong.
- CATALOG check: confirmed.

### REF-13-06-39 · Light onboarding: progress bars, floating event rows, capsule photo columns
- What it is: Two onboarding screens of a family organiser app (iOS), light.
- What the client likes: No note; studio read below. (CATALOG: progress-bar header; stadium-shaped photo crops.)
- Steal (specific, transferable): A back button and 3 segmented progress bars (~3 px tall, ~4 px gaps) on one row at the top. Event rows floating out of a phone outline: avatar · title · "5:00 PM · MIT School" · a "Today" or "Tomorrow" chip. Three columns of tall capsule photo crops, staggered vertically, with small icon discs sitting on the joins.
- Don't take: Sparkle stars; stock family portraits; light theme (06b is always dark); centred headlines; the brown CTA.
- Maps to ARENA: 06b progress bars on the glass pill, and scene 4 (capsule crops of players); BookingCard and the P05 "next game" row (avatar · "Court 2 · 7:00pm" · Today). The capsule crop is the Live Pin's head shape: a strong brand echo.
- Token impact: none.
- CATALOG check: confirmed; add the event-row pattern.

### REF-13-06-50 · Humwork store screens: orbit rings, app icon with a green dot
- What it is: Three App Store screenshots for a freelance app (the sharpest copy of the Humwork set).
- What the client likes: No note; studio read below. (CATALOG: orbit motif + live dot.)
- Steal (specific, transferable): The app icon with a green dot on its lower-right shoulder, which is the same idea as our app icon's live-green shoulder dot. Avatars on dashed concentric rings, each with a tiny green online dot at 1 o'clock and a role label below. Headlines in 3 short lines with tight leading.
- Don't take: Rainbow type; the 3D mascot; the gradient-border card; tilted glass money pills.
- Maps to ARENA: Store screenshots and PW3; 06b scene 1 and the welcome ("23 games live in Lagos" with players around the pin); the P15 check-in radar rings.
- Token impact: none.
- CATALOG check: confirmed. Use this as the master of the Humwork set (12-01-00, 13-05-53, 13-06-57).

### REF-13-06-57 · Humwork store screens: giant headlines, notification stack
- What it is: Three more Humwork App Store screenshots.
- What the client likes: No note; studio read below. (CATALOG: notification as proof.)
- Steal (specific, transferable): Headlines set huge: 4 or 5 short lines filling the top half, leading ~0.95. A stack of 3 notification cards, each lower card ~92% width and offset ~8 px, which says "this keeps happening". The proof line in plain words ("Money in your bank, hours not weeks.").
- Don't take: The 3D dollar sign; rainbow type; the brand.
- Maps to ARENA: Merchant landing and store screenshots (stacked "Payout sent · ₦142,000" notifications); M10 merchant notifications empty state; PW3.
- Token impact: Proposal, web and posters only: one display size above displayXL (about 64/60) for PW3 and store screenshots. Not for the app.
- CATALOG check: confirmed.

### REF-13-07-05 · Property detail: B/W photo hero, dark sheet, key-value rows, button group
- What it is: A real-estate project detail screen (iOS), dark, phone in hand.
- What the client likes: ★ (CATALOG) detail-page structure and button group.
- Steal (specific, transferable): The photo takes the top ~45%; the dark sheet overlaps it with rounded top corners. Title ~26 pt with a status pill right-aligned on the same line ("Q3 2027"). A hairline, then key-value rows: a fixed grey label column (~35% width), white values, icons inline ("City Metro Station 2 · 10 min" walk). Four equal outlined tiles, each a type and a count in a small circle ("2Br (8)"). Amenity chips as solid dark pills. At the bottom, one wide CTA and two square icon buttons (+, heart) at the same height. The black-and-white photo makes the single accent stand out.
- Don't take: The red accent (red = Closed only); the white CTA (live green in Floodlight); square-cornered buttons (ours are pills); B/W photos inside the app, because pitch colour helps people read the surface.
- Maps to ARENA: P09 Arena detail (Area · Surface · Opens rows; court tiles "Court 1 (3 free)"; amenity chips); M05 owner booking detail. The button group becomes the bottom action bar: price left, Book right, save as a square icon.
- Token impact: none.
- CATALOG check: confirmed. 13-11-44 is a closer crop of the same screen.

### REF-13-11-44 · Same property detail, closer crop
- What it is: A crop of 13-07-05.
- What the client likes: ★ (CATALOG, paired with 13-07-05).
- Steal (specific, transferable): Easier to measure here. The sheet radius is ~16 px where it overlaps the photo. The label column is ~130 px of ~560 (about 23%). Row height ~34 px. Count circles ~24 px. The CTA and icon buttons are ~52 px tall with ~8 px gaps, so the group reads as one block.
- Don't take: As 13-07-05.
- Maps to ARENA: P09 Arena detail, M05.
- Token impact: none (our radius.xl 28 for sheet tops is fine; this ref is tighter).
- CATALOG check: confirmed.

### REF-13-11-50 · Glass title pill and amenity chips over a house photo
- What it is: A tall property feature card with a glass header pill over the photo.
- What the client likes: ★ (CATALOG) amenities on glass over the hero.
- Steal (specific, transferable): A glass pill at the top holding "Name · Place", with a separate round glass close button. It is clean chrome, and the sky shows through it. The photo darkens to near-black in the bottom 40%, so text and chips sit on a dark field. Amenity chips: line icon + label, 2 per row. One wide "View all 24 features →" button with the count in the label.
- Don't take: Glass on the amenity chips and on "View all". They are content and actions, so they stay solid (docs/04 §9).
- Maps to ARENA: P09 Arena detail header over the gallery (glass name pill, close and share, scroll-in); amenity chips with our amenity icons (Floodlights · Showers · Parking) on the solid sheet; a "See all 9 amenities" row.
- Token impact: none.
- CATALOG check: **Correction.** "Amenities on glass over the hero" breaks docs/04 §9. Take the glass header pill and close button (chrome). Put the amenity chips on the solid sheet, or as solid chips on the photo's dark fade.

### REF-13-12-09 · Real-estate landing hero: photo, city eyebrow, two stacked CTAs
- What it is: A mobile website hero for a luxury homes brand (Ambra).
- What the client likes: No note; studio read below. (CATALOG: public landing hero.)
- Steal (specific, transferable): Full-bleed photo. Logo top-left; two small square glass buttons top-right (theme, menu). An eyebrow of city names in letterspaced caps joined by " · ". A 2-line headline (~40 px) flush-left in the lower third. Two CTAs stacked, left-aligned and sized to their text: a solid one with a small square arrow chip inside, and a ghost one below. A sound toggle because the hero is a video.
- Don't take: Autoplay video with sound (no autoplay on cellular: show a poster frame, play on tap or wifi); the beige and gold mood.
- Maps to ARENA: PW3 landing hero and PW1 arena page: an "IKEJA · LEKKI · YABA · SURULERE · VI" eyebrow, a live-green "Find a game" with a ghost "List your arena" below. A theme toggle in the web top bar (Dark by default).
- Token impact: none.
- CATALOG check: confirmed. Glass here sits on chrome only, which is the right use.

### REF-13-13-31 · Light real-estate home in Lekki with a dark floating tab bar
- What it is: A property app home screen (iOS), light periwinkle.
- What the client likes: No note; studio read below. (CATALOG: floating dock.)
- Steal (specific, transferable): A location switcher centred in the top bar ("Lekki, Lagos ▾"), which is exactly ARENA's "where am I" need. Filter pills under the title, the active one a dark fill. A floating dark pill tab bar inset ~20 px from the sides, overlapping the list. A "Details →" pill on the photo's bottom-right corner.
- Don't take: Periwinkle; six outline chips per card (cap it at 3); icons without labels (our tab bar has labels); the "Hello name" greeting (P05 leads with the next game).
- Maps to ARENA: FloatingTabBar (inset and overlap); the P05 Home location switcher; P07 list filter pills.
- Token impact: none; keep tabBar.inset at 12 (this one is ~20).
- CATALOG check: **Correction:** the dock is a solid dark pill, not glass, with no labels and no active lens. Take only its inset and overlap. Worth noting: the content is set in Lagos.

### REF-13-13-53 · Community feed with a gradient header, glass search and an avatar stack
- What it is: A community app (Design Threads), phone in hand; a gradient header over a dark feed.
- What the client likes: No note; studio read below. (CATALOG: glass top bar.)
- Steal (specific, transferable): A glass search field and a round + button over the header. An avatar stack in a pill next to "16.6k participants · 98 online": a live count beside faces. The header panel has ~40 px bottom corners where it meets the feed. Post anatomy: avatar with a small + badge, handle, time, text, media row, then counts (likes, comments, shares).
- Don't take: The blue-to-lime gradient (an anti-goal); hashtag-heavy copy.
- Maps to ARENA: P21 Live Feed header ("Legends Court · 8 playing"); FeedPost anatomy; the live count in the P09 arena header.
- Token impact: none.
- CATALOG check: confirmed.

### REF-13-14-01 · Ski resort detail: thumbnail strip, key-value rows, numbered log, floating pill
- What it is: A trip detail screen for a ski pass (iOS), dark.
- What the client likes: ★ (CATALOG) booking detail and timeline; a floating primary pill.
- Steal (specific, transferable): A thumbnail strip under the top bar; the selected thumb is ~1.3x larger with a chalk border. A summary card: photo left with a small dark chip on it ("-8°C"), name, place, avatar stack, and a stats pill ("26 ski runs | 8 types"). Full-width key-value rows: grey label left, bold white value right, a hairline between rows ("Skipass status · Active", "Pass duration · 4 days left"). A "Visit Log" with a numbered timeline (circles 1 and 2 joined by a vertical line) and a card per stop. One floating, text-width pill CTA ("Open Skipass") centred above the list. A "Map" pill in the top bar.
- Don't take: The white summary card on black (use surface.raised); the weather chip; the tip callout with a white bar.
- Maps to ARENA: P14 Booking detail (Status · Starts in · Court · Policy rows; a floating "Show ticket" pill opening the MatchdayTicket); P19 and P20 tournament schedule as a numbered timeline; M04 Today in time order. The "Map" pill becomes "Directions" on P09.
- Token impact: none.
- CATALOG check: confirmed, with the white card changed to surface.raised.

### REF-13-15-09 · Dark social home: squircle stories, peek carousel, flat tab bar
- What it is: A social discovery app home (iOS), dark.
- What the client likes: No note; studio read below. (CATALOG: player avatar rows for the feed.)
- Steal (specific, transferable): A story row of squircle avatars (~40% corner radius); the first slot is an "add" tile with a dashed outer ring. A horizontal carousel of tall 3:4 cards (radius ~32), the next card peeking ~15% from the right. On the card: name in bold over the photo's dark fade, then a location line with a pin. The user's photo as the last tab icon.
- Don't take: Glass Follow and Message buttons on the photo card (glass on content); the yellow premium gem.
- Maps to ARENA: P05 Home "Games near you" carousel with a peek; P21 Live Feed story row (arenas live now); the Profile tab in FloatingTabBar showing the user's avatar.
- Token impact: none.
- CATALOG check: **Correction:** the tab bar is a flat bar fading over content, not a floating pill dock. The value is the peek carousel and the dashed "add" tile.

### REF-13-15-34 · Fitness profile: heavy uppercase names, upcoming and completed, photo list
- What it is: A workout app profile and schedule (iOS), dark with a warm top glow.
- What the client likes: ★ (CATALOG) My bookings layout and type energy.
- Steal (specific, transferable): Heavy uppercase titles (the name and each session) in 2 lines, poster style. Three stats in a row: small grey label above the value, hairlines between. A segmented control with counts in the labels ("upcoming (3)", "completed (12)"); the active segment is a chalk pill with dark text. List rows: square photo thumb (radius ~16) left, a 2-line title, a small duration chip, and a right-aligned date (white) over the time (grey).
- Don't take: The condensed typeface (ARENA uses Archivo Expanded, which is wider, so keep arena names to 2 lines at titleL 24); the red "hard" chip (red = Closed only); the orange top glow.
- Maps to ARENA: P13 My bookings ("Upcoming (2) · Past (14)"); BookingCard with the date and time column on the right; the P25 stats row.
- Token impact: none. The SegmentedControl thumb should use surface.inverse (chalk) to match the tab-bar lens.
- CATALOG check: confirmed, with the typeface note.

### REF-13-15-46 · Bento social profile on a blurred photo
- What it is: The profile summary of a social app (iOS): translucent cards over a blurred photo.
- What the client likes: No note; studio read below. (CATALOG: profile bento.)
- Steal (specific, transferable): The rhythm: 2 squares, then full-width cards, gaps ~12 px, radius ~24. Numeral blocks: an icon disc, a small label above ("Friends", "Position") and a big numeral (~40 pt, about 3x the label). One idea per card.
- Don't take: Glass on every card over a busy photo (decorative glass on content, the exact slop docs/02 bans); 3D coins; a points currency ("HP earned").
- Maps to ARENA: P25 Profile (Games 56 · Hours on court · Arenas 7); M09 Earnings tiles; W01 Overview KPI tiles.
- Token impact: none.
- CATALOG check: confirmed; add that the cards are glass on content. Take the layout and numerals only, on solid surface.raised.

### REF-13-17-57 · Orange podium leaderboard with a jump-to-me pill
- What it is: A leaderboard screen (iOS), orange on black.
- What the client likes: No note; studio read below. (CATALOG: podium for tournament results.)
- Steal (specific, transferable): Three podium blocks with large engraved rank numerals on their faces; avatars above with name and score. Period tabs in a sheet below (All time · This week · This month). Ranked rows: rank, avatar, name and handle, score right; rows fade out toward the bottom. A floating pill at the bottom with your avatar, "Go to end (10) ⌄", that jumps to your own row.
- Don't take: Orange and the light rays; 3D avatars; cash amounts as ranks (no money in gamified moments).
- Maps to ARENA: P19 tournament results and StandingsTable (a "Your team · 7th ⌄" jump pill); an optional "Top players at Legends Court".
- Token impact: none.
- CATALOG check: confirmed; add the jump-to-me pill.

### REF-13-18-09 · Tennis court booking: date tiles, time pills, court grid, price and policy, Book
- What it is: Two screens of a sports court booking app (iOS), dark, photo-led. The closest reference to ARENA in this half.
- What the client likes: ★ (CATALOG) picker clarity.
- Steal (specific, transferable): Screen 1, top to bottom: court chips on the photo → "Select a booking date" → date tiles (numeral ~32 pt over a ~15 pt weekday, tiles ~110 × 130 at radius ~20, 4 visible plus a peek) → "Select a time slot" → time pills → a footer with an uppercase PRICE label over the amount on the left and Book Now on the right → the deposit rule in one plain line under it. Screen 2: a court floor plan (A1, B1, B2, C1, B3 laid out like the venue) with an Indoor / Outdoor legend, a "Premium" tag on one tile and a check on the selected one. Rating and Share chips; a review avatar cluster ("27 new reviews").
- Don't take: Blue buttons; the glass panel holding the picker (the picker is content and stays solid; only the bottom action bar is glass); 24-hour ranges like "12:30 - 13:30" (we use "6pm" chips and "6:00pm to 7:00pm"); the rupee sign.
- Maps to ARENA: P10 Court & time picker (DateStrip → CourtLanes → PriceBreakdown with the PolicyBadge line under the CTA). The floor plan could be an optional venue-map view on P09 for arenas with 5 or more courts; CourtLanes stays the default.
- Token impact: Proposal: DateStrip numerals at scoreL 32 instead of scoreM 20, on tiles ~64 × 80 at radius.lg 20, weekday in footnote.
- CATALOG check: confirmed; add the policy line under the CTA (our "money is never a surprise" rule, seen in a real product).

### REF-13-18-19 · Emerald League leaderboard with a podium and a floating tab bar
- What it is: A league leaderboard in a sports app (iOS), emerald fading to black.
- What the client likes: ★ (CATALOG) green-on-black gamified tone; the active-tab glow, kept subtle.
- Steal (specific, transferable): A countdown pill under the title ("3d 24h 15m left" with a clock icon). The rule in one line ("Top 40% advance to the next league"). Zero-padded ranks ("04", "05") in tabular numerals. A podium with #1 raised in the centre. A 3-tab floating pill bar with labels under the icons and a raised lens behind the active tab.
- Don't take: 3D league badges and gold laurels; lightning point icons; the green glow under the active tab (neon glow is banned, and our lens is solid chalk per material.glass.tabBar.lens); the emerald wash on player screens (dark green is for merchant chrome and public-web hero bands only).
- Maps to ARENA: P19 Tournament detail (a "Registration closes in 2d 4h" countdown, a "Top 2 go to the semis" rule line); the StandingsTable position column; FloatingTabBar; the PW2 hero band, where dark green is allowed.
- Token impact: none.
- CATALOG check: **Correction:** drop the active-tab glow entirely instead of "keep it subtle". The tab-bar lens is already set as solid chalk.

### REF-13-18-29 · Dark gaming profile with a dotted week strip and lime bento
- What it is: A profile screen in a fantasy sports app (iOS), dark with lime.
- What the client likes: No note; studio read below. (CATALOG: week strip with dots.)
- Steal (specific, transferable): A week strip of 7 tiles (weekday over date) with 1 to 3 small dots above each day for activity; the selected day has a 1.5 px outline. The avatar inside a dashed ring. A stats row: icon and value over a label, hairlines between. "Friends · 14 online" with the count in the accent colour.
- Don't take: Lime everywhere (about 8 elements here; we keep live green ≤ 5% of a screen); the coin balance; the 3D trophy and cards; "Win/Lose".
- Maps to ARENA: DateStrip availability dots (P10, P05); a P25 weekly activity strip; "8 playing" counts.
- Token impact: none.
- CATALOG check: confirmed.

### REF-13-18-36 · World Cup matchday screen with player cut-outs and a fixture card
- What it is: A football matchday screen (iOS), photo-led.
- What the client likes: No note; studio read below. (CATALOG: tournament hero composition.)
- Steal (specific, transferable): A "Matchday" pill top-centre. Team codes in heavy caps ("GER", "CIV") on either side of an emblem that sits in a semicircle notch cut into the card's top edge. A three-cell meta row with icons and hairlines between: date | time ("21:00 WAT") | venue, each in 2 small uppercase lines. One CTA ("View stadium").
- Don't take: FIFA marks, national flags and real players (licensed IP); the green-tinted glass fixture card (content, so solid); lime.
- Maps to ARENA: MatchdayTicket (the notch at the stub; a date | time | court meta row); P19 fixture cards (team short codes, "VS"); the PW2 tournament hero; 06b scene 4.
- Token impact: none.
- CATALOG check: confirmed; add the three-cell meta row and the notch.

### REF-13-18-44 · Purple podium with giant ghost rank numerals
- What it is: A gaming leaderboard (iOS), purple.
- What the client likes: ⚠ (CATALOG) the giant ghost rank numerals.
- Steal (specific, transferable): Rows where the rank is a huge numeral (~120 px, about 1.6x the row height) at ~15% opacity, cropped by the row's left edge, with the avatar overlapping it. Period filter pills, the active one solid.
- Don't take: Purple; anime avatars; star currency; the 3D podium.
- Maps to ARENA: P19 final standings (top 8 rows); a tournament results share card (PW2); the "your row" in StandingsTable.
- Token impact: Proposal: a decorative `scoreGhost` style (Archivo Expanded 800, ~96 pt, line.default colour), hidden from screen readers, with the real rank also shown as text.
- CATALOG check: confirmed.

### REF-13-18-52 · Streamer dashboard in pixel type: balance and payout, labelled bars
- What it is: A streaming creator dashboard (iOS), black with lime and a bitmap font.
- What the client likes: No note; studio read below. (CATALOG: earnings tiles.)
- Steal (specific, transferable): Balance and its action on one row: amount | count | Payout button. A bar chart with each value printed on top of its bar and no axis; bars fade toward the bottom. Goal cards with a thin progress bar and the target in words ("Get 1000 followers"). A square "Go live" button in the centre of the tab bar.
- Don't take: Pixel type for text (Archivo only); pink and blue bars; all caps everywhere.
- Maps to ARENA: M09 Earnings ("₦142,000 this week · Payout Fri" with Withdraw on the same row); W14 Analytics direct bar labels; the merchant centre ＋ quick add (M06 Mark in use). The pixel numerals tie to the dot-matrix idea in 13-25-55: countdown digits only, if at all.
- Token impact: none.
- CATALOG check: confirmed.

### REF-13-18-58 · 10-day streak with a joined week track and a reward ladder
- What it is: A streak screen (iOS), black with orange.
- What the client likes: No note; studio read below. (CATALOG: streak strip for games played.)
- Steal (specific, transferable): A huge numeral ("10", about 4x its label) over a plain label ("days streak"). A week strip where completed days join into one continuous pill with check marks, and today is a larger knob at its end. Future days stay plain grey numerals. The next target is drawn with a dashed outline.
- Don't take: The flame, the particle halo and the orange glow; points rewards ("+200 SP"); the "mining" wording; a full-screen interruption.
- Maps to ARENA: A P25 "games this week" strip; the TournamentCard spots-left meter as one joined track; a dashed box for "next" on a tournament path.
- Token impact: none.
- CATALOG check: confirmed for this image (the catalogue pairs it with 13-20-49, which is in the other half).

### REF-13-19-06 · "Road to the final" cricket bracket, gold on black
- What it is: A tournament bracket screen (iOS), dark with gold.
- What the client likes: ★ (CATALOG) the bracket layout and the "road to the final" storytelling.
- Steal (specific, transferable): A vertical bracket that reads top to bottom, with no sideways scroll on a phone. The section label "ROAD TO FINAL" has a hairline running to the right edge: exactly our painted-line section rule. Match cards with a letterspaced header ("QUALIFIER 1 · LIVE · 10 Nov · 5:45 PM") and scores right-aligned. Dashed connectors carry small pill labels ("WINNER", "LOSER"); one long path carries a rotated label ("Q1 WINNER"). Unknown teams are dashed circles with italic placeholders ("Q1 loser"). The final gets a filled header band.
- Don't take: The gold; the organiser's logo. Do not recolour it all live green either: lines and labels in chalk, live green only on the LIVE match and the winner's path (the 5% rule).
- Maps to ARENA: The Bracket component (a vertical mode for 8 teams or fewer); P19 Tournament detail; P20 My tournaments; 06b scene 4 (the chalk bracket drawing on); the PW2 share image.
- Token impact: Proposal: `border.dash` [4, 4] (shared with 12-01-34) for connectors and TBD slots.
- CATALOG check: confirmed, with a correction to "gold → live green": the structure goes chalk; live green only for live and the winner's path.

---

### REF-13-19-24 · "Road to the final": cricket playoff bracket in a phone mock
- What it is: A presentation shot for a cricket tournament app (MTJF Cricket 2026), playoffs screen. A poster headline sits above a phone showing the qualifier and eliminator bracket. The back arrow, "Visit site" and expand buttons belong to the screenshot viewer, not the design.
- What the client likes: ★ in CATALOG: the bracket, the LIVE match card and the "road to the final" storytelling.
- Steal (specific, transferable): The first two matches sit side by side as cards. Each has an uppercase eyebrow with round, status and time ("QUALIFIER 1 · LIVE · 10 Nov · 5:45 PM"), team rows below, and scores right-aligned in tabular numerals. Connectors are 1 px dashed lines. Small outlined pill labels sit on the lines themselves ("LOSER", "WINNER", and a vertical "Q1 WINNER"), so the path explains itself with no legend. Unknown teams are dashed empty circles with placeholder text ("Q1 LOSER"), so a slot still to be decided looks empty, not broken. Only the final gets a filled band. In the headline, the last word is in the accent colour ("the final.").
- Don't take: The gold and orange (live green only on the LIVE label and the winner's path, chalk lines everywhere else). The warm glow behind the phone (neon glow is banned). Team logos and the foundation's branding. The italic placeholder text (use Archivo regular in text.tertiary).
- Maps to ARENA: Bracket component in P20 My tournaments (Bracket tab), P19 Tournament detail (Ongoing state), W09 Manage tournament. 06b scene 4. PW2 tournament page and its OG image.
- Token impact: Proposal: a dashed line pattern (1 px, 4 on, 4 off, line.strong) for undecided bracket paths. A path turns solid once its match is played.
- CATALOG check: Confirmed. Add: undecided teams appear as dashed circles, and the path labels sit on the connectors as small pills. The "Grand final" band is an orange gradient, not gold.

### REF-13-20-07 · WNBA Playoffs '24 bracket poster
- What it is: A league social poster. Team logo tiles in the first round, empty filled slots for the semis and finals, on an orange-to-purple gradient.
- What the client likes: No ★. CATALOG: poster bracket for OG and share images.
- Steal (specific, transferable): Round names in heavy, wide uppercase, stacked over two lines above each column ("SEMI / FINALS"). That is Archivo Expanded 800 already. Faint basketball court markings are drawn behind the bracket at about 6 to 8% opacity. Court lines as a background texture is our Chalk & Pitch pillar exactly. Undecided slots are solid blocks, not outlines, so the poster reads as "still to play". Connectors are 2 px elbows.
- Don't take: League logos, team logos and the sponsor mark (IP). The gradient. Orange slots (use ink.800 blocks with a chalk hairline).
- Maps to ARENA: PW2 OG image (1200 × 630, "sport court illustration" is already in the spec). Background for 06b scene 4. The Bracket empty state before the draw.
- Token impact: none (line.chalk at 8% already fits the court-marking texture).
- CATALOG check: Confirmed. Add: the court markings in the background are the main thing to take.

### REF-13-20-14 · Bleacher Report quarter-final bracket (Europa League)
- What it is: A football social graphic. A knockout bracket from quarters to champions, with team names in wide uppercase, thin gold lines and a trophy at the end, on a dark low-poly background.
- What the client likes: ★ in CATALOG: chalk-line bracket style.
- Steal (specific, transferable): Team names stand alone, uppercase, widely spaced (about +0.3 em), with no boxes or logos. The name is the node. Lines are 2 px with square elbows. Round names run vertically along each bracket arm ("QUARTERS", "SEMIS", "CHAMPIONS") instead of sitting in a header row, which saves width on a 390 pt phone. The final has a lot of empty space around it.
- Don't take: The glow on the lines (ours are flat 1.5 px chalk lines). Gold. The trophy art, club names and B/R badge (IP). The low-poly background.
- Maps to ARENA: Bracket in P20 and P19. W09 interactive bracket. 06b scene 4, where chalk lines draw on left to right. PW2 OG image.
- Token impact: none for the app (in-app names stay at 16 pt text). For OG images only, a wide-tracked name style.
- CATALOG check: Confirmed. Note the lines glow in the original: take the line, not the glow.

### REF-13-20-27 · Tennis court booking: date, time and court picker
- What it is: A presentation shot with two screens. 1) A photo hero with court chips, then a bottom panel with date tiles, time pills, price and "Book Now". 2) A court detail with rating and share chips, reviews and a "Choose a court" tile grid.
- What the client likes: ★ in CATALOG (with 13-18-09): the clarity of the picker.
- Steal (specific, transferable): Date tiles have a big numeral (about 32 pt) over a short weekday (about 15 pt). Each is about 72 × 84 pt with a radius near 18. Four are visible and a fifth is cut off to show there is more. The price block is a small uppercase "PRICE" label over the amount on the left, with the pill CTA on the right. That is our bottom action bar. Court tiles put the name bottom-left at about 24 pt, show a check badge top-right and an outline when selected, and add a small "Premium" tag when relevant. The section header carries a legend ("A, C Indoor · B Outdoor"). A deposit line under the CTA says what you pay now and what you pay later. That is "money is never a surprise" in practice.
- Don't take: Blue buttons and chips. Rupee prices. The 12 pt grey deposit sentence (a sentence you must read before paying goes at 15 pt or more, as a PolicyBadge line). Time slots in a sideways scroll (it hides options; CourtLanes shows every court and time at once). A see-through panel over the photo holding the form (glass only on the sheet header; the body stays solid).
- Maps to ARENA: P10 Court & time picker (DateStrip, CourtLanes, bottom action bar, indoor/outdoor legend). P09 Arena detail (court chips, rating and share). M07 Add offline booking.
- Token impact: none. The date tile fits scoreL (32) over footnote, radius.lg (20).
- CATALOG check: Confirmed. Add: the court tiles carry indoor/outdoor and a premium tag, and there is a deposit line under the price.

### REF-13-20-36 · Purple game leaderboard with a 3D podium
- What it is: A mobile game leaderboard. Period filter pills, the top three avatars on a 3D podium, ranks 4 and below in a sheet underneath.
- What the client likes: ⚠ in CATALOG: the giant ghost rank numerals.
- Steal (specific, transferable): Rank numerals at about 96 pt and about 12% opacity sit behind the left of each row, clipped by the row's edge. The number is texture first and data second. The avatar overlaps it. The ranks sheet has a handle and overlaps the podium base, so the top three stay in view. Period filters are pills (Daily · Weekly · Monthly).
- Don't take: Purple. 3D podium blocks (3D is an anti-goal; use a flat three-step podium drawn in chalk lines). Anime avatars. The red winner name. The star currency.
- Maps to ARENA: Tournament results and StandingsTable (P20 Standings and Results tabs). The optional "Top players at Legends Court" hook on P09. Rank on P25 Profile.
- Token impact: Proposal: a `scoreGhost` style (Archivo Expanded 800, 96 pt, text.primary at 8 to 12%) for decorative rank numbers. Hidden from screen readers; the real rank is also shown as text.
- CATALOG check: Confirmed.

### REF-13-20-49 · Streak onboarding and "New streak" celebration (three screens)
- What it is: A dark focus/habit app. 1) An onboarding step with a rising "success" curve. 2) A "New streak" celebration with a huge "4" and light beams. 3) A Streaks screen with a flame and a week track.
- What the client likes: No ★. CATALOG groups it with 13-18-58 (streak, week tracker).
- Steal (specific, transferable): The week track is one joined capsule. Completed days merge into one continuous pill with check marks, today is a solid disc at its end, and future days are plain numbers. Behind the hero number, two soft cones of light come down from the top corners. They read as floodlights, which fits "the court lights up". The Continue button is an outlined pill with a chevron.
- Don't take: The flame (emoji-style icon). Orange and red. Sparks and particles. The glow around the number. Loss-aversion copy. Streaks never touch strikes or money.
- Maps to ARENA: P25 Profile (games played this week). P12 Booking confirmed and 06b scene 3 (beams, very faint). DateStrip played days.
- Token impact: none. Beams would be chalk at 4 to 6% opacity, static under reduce motion.
- CATALOG check: Correction: there is no reward ladder in this image. It has a success-curve chart, a "New streak" celebration with light beams, and a week track. The ladder must be in 13-18-58.

### REF-13-20-56 · Multiplier betting game: round countdown and stake
- What it is: A casino-style crash/multiplier game. A carousel of multiplier cards, "Round starts in 6.61 sec", a stake stepper with a slider.
- What the client likes: No ★. CATALOG: numeral scale; avoid the casino feel.
- Steal (specific, transferable): The countdown block: a small uppercase label ("ROUND STARTS IN") over a huge condensed number, with the unit at about half size ("6.61 sec"). A strip of short dashes under it, one per past round. The stepper: square − and + buttons at each end of a pill with the value centred, and a slider below with min and max labels.
- Don't take: The casino feel as a whole. Saturated glowing cards. Metallic gradient numerals. Gift and coin icons. Betting language.
- Maps to ARENA: HoldTimer on P11 Checkout ("Held for you" over scoreboard digits). P15 Check-in ("Check-in opens in"). M06 Mark in use (duration stepper). Numeric fields in W05 and W06.
- Token impact: none (scoreXL 56 covers it).
- CATALOG check: Correction: the multiplier cards are solid, saturated, glowing tiles, not glass. It is a betting app; use it as a type reference only.

### REF-13-21-04 · "Loop" AI assistant home on black
- What it is: The dark home screen of an AI design assistant. A bubbly wordmark, a prompt field, mascot avatars with status dots, and a project card with a dot-grid canvas.
- What the client likes: No ★. CATALOG: monochrome restraint.
- Steal (specific, transferable): A pure black canvas with one raised input surface (ink.800) and no borders. A status dot on the avatar's lower-right edge with a knockout ring in the background colour, built like our pin's shoulder badge. A dot-grid texture inside the card (about 2 px dots on a 16 px pitch, about 10%). Round header buttons with a hairline ring.
- Don't take: The cartoon wordmark with eyes. Mascots with faces. The purple send icon. Many-coloured presence dots (ours are the six status colours, always with a symbol).
- Maps to ARENA: AvatarStack with a Live dot (P21 Live Feed, team lists in P19). EmptyState surfaces (a quiet dot-grid "pitch"). P05 Home header buttons.
- Token impact: none.
- CATALOG check: Correction: the wordmark is a bubbly cartoon face, not pixel type, and the screen is not monochrome (mascots, a purple icon, coloured dots). Keep only the black-canvas restraint and the avatar status dot.

### REF-13-21-10 · Light subscription tracker home, phone in hand
- What it is: A light fintech home. Greeting, total balance with a change line, two stat tiles, a dark "New recurring payment found" card with Review, upcoming renewals, recent activity and a floating pill dock.
- What the client likes: No ★. CATALOG: light-theme calm.
- Steal (specific, transferable): The primary action in light is a black pill with a light label ("+ Top up"). That confirms our Chalk rule (black button, not green). One dark card in a light page pulls the eye to the one thing that needs action, with a single pill inside. The balance has a short change line under it ("↗ 12% vs last month"). In the dock, the active tab is a solid black disc.
- Don't take: Third-party logos (ChatGPT, Netflix, MTN). The red "Due in 2 days" (red is Closed only; use amber plus a symbol). Blue and purple tile icons.
- Maps to ARENA: Chalk (light) theme checks. P05 Home strike or prepay banner and the Next game card. M04 Today "payment pending" card. M09 Earnings header with its change line.
- Token impact: none.
- CATALOG check: Confirmed.

### REF-13-21-16 · Spanish savings app, two dark screens with a pearl gradient
- What it is: A savings app. A home with a balance card, income and spend rows, three action tiles and spend bars; a goals list with progress bars.
- What the client likes: No ★. CATALOG: glass cards on dark.
- Steal (specific, transferable): The progress bar shows the current percent above the end of the fill (0% · 64% · 100% along the top). Under it, a three-column row: small label above, value below (Goal · Saved · Deadline). Action tiles put a small verb above a big noun ("Agregar / Gasto"), with the icon top-right. Key-value rows have a hairline between them and amounts aligned right.
- Don't take: The pearl yellow-lilac gradient. The hamburger menu. Meta text at about 11 pt.
- Maps to ARENA: TournamentCard "spots left" meter. M09 Earnings (payout progress). M04 quick actions (Mark in use · Add booking · Send link). W14 Analytics tiles.
- Token impact: none.
- CATALOG check: Correction: there is no glass here. Cards are solid ink with no borders. The shine is an opaque pearl gradient on the header and on one card.

### REF-13-21-21 · Sage-green productivity widgets (timer, Gantt, meetings)
- What it is: A light widget board (posted on Muzli). A circular time tracker over a blurred green photo, a project-time Gantt chart, a date card, a split bar and a "Today's meetings" list.
- What the client likes: No ★. CATALOG: circular countdown for the check-in window.
- Steal (specific, transferable): Gantt rows: each block of time is a pill on a time axis, with a start dot, over dashed hour guides. That is CourtLanes turned sideways, a good model for the web calendar. Agenda rows put the time big on the left (about 28 pt, tabular) and the title and subtitle on the right, with the toggle far right. That is M04 Today almost as is. The timer is a ring with a knob at the end of the progress, minute dots inside, value and unit centred.
- Don't take: The lilac series colour. The olive photo-blur fill. Stock portraits.
- Maps to ARENA: M04 Today (agenda rows). W07 Bookings calendar and W14 Analytics (Gantt pills). P15 Check-in window ring. W01 Overview tiles.
- Token impact: none.
- CATALOG check: Confirmed, but the stronger steals are the Gantt pills and the time-first agenda rows, not the timer.

### REF-13-21-27 · Black-and-white widget board with a red accent (family habits)
- What it is: A widget board for a shared household app. Black and white tiles alternate; there is a habit month grid, progress tiles and "Up next in 10 mins".
- What the client likes: No ★. CATALOG: bento density.
- Steal (specific, transferable): The "Up next in / 10 mins" tile: small label, big value, then the event below. That is "next game first" in one tile. A three-column footer inside a tile (Done 2 of 9 · Next Order tiles · Due Sat). A month grid of numbered discs: done filled, missed dim, today outlined. One tile in the opposite tone to set it apart (in dark, a single chalk tile as the hero).
- Don't take: Red (Closed only). Flame icons. "Streak at risk" pressure. Twelve tiles at once (on a phone, three or four at most).
- Maps to ARENA: P05 Home next-game tile. P25 Profile games-played month grid. M04 Today summary tiles. W01 Overview.
- Token impact: none.
- CATALOG check: Confirmed. Add: the habit grid is a numbered month calendar of discs, not a heat grid.

### REF-13-21-35 · Foldable phone render with a warm gradient "Studio" screen
- What it is: A device render of a font-tool concept on a foldable. A warm grainy gradient, dot-grid pads, a side rail of round controls and a bottom pill bar.
- What the client likes: No ★. CATALOG: mood only.
- Steal (specific, transferable): Concentric shapes. The screen surface curves around the side rail, and inner tiles use radii equal to the outer corner minus the padding. This is the iOS 26 concentric rule, and it stops nested shapes looking pasted on. Small monospace metadata in the top-left as texture.
- Don't take: The warm gradient with grain. The tilted device render. The orange heart.
- Maps to ARENA: Glass (concentric radii for the FloatingTabBar lens, sheet headers and peek cards). Marketing renders for PW3.
- Token impact: Proposal: write the concentric rule into docs/04: inner radius = outer radius − inset. Card 20 with a 6 inset gives 14, which is our current image radius, so the existing tokens already follow it.
- CATALOG check: Confirmed as mood. One structural steal added: concentric radii.

### REF-13-21-44 · "Build a walk from here": duration pills and one big button
- What it is: A light travel-app sheet. A serif headline, one line under it, a row of photo thumbs, duration pills (1 h · 1.5 h · 2 h · More) and a black "Build my 1.5 h walk" button.
- What the client likes: ★ in CATALOG: the duration selector.
- Steal (specific, transferable): The CTA repeats the choice ("Build my 1.5 h walk"). Ours becomes "Book 1.5 h · ₦18,750". Duration pills are tall (about 56 pt), outlined when idle and solid when picked. The last pill, "More", opens a sheet. Only four choices on screen. A full-width pill CTA (about 64 pt) sits right under the choice.
- Don't take: The serif headline (we use Archivo). Squircle photo thumbs with white strokes. The chatty voice ("I'll sneak in a few gems").
- Maps to ARENA: P10 duration selector and CTA label. M06 Mark in use duration. P11 Checkout CTA label.
- Token impact: none (Button L is 56).
- CATALOG check: Confirmed.

### REF-13-21-52 · Ozon Bank home: huge balance, tiles and a ring chart
- What it is: A Russian bank app, dark with blue. A big balance, a card chip, a QR tile, top-up and transfer tiles, a spend ring, a cashback tile and a floating glass tab bar.
- What the client likes: No ★. CATALOG: earnings hero.
- Steal (specific, transferable): The balance shows the minor part smaller and dimmer on the same baseline ("15 400" big, ".75 ₽" at about 45% of the size). For naira: "₦142,000" with the ₦ sign at about 55% size in text.secondary. The spend ring is split into segments with small gaps between them, with the value centred. Large tiles (radius about 32) with one verb each. A glass tab bar with a solid lens behind the active icon.
- Don't take: Blue. The many-coloured ring. Cashback category discs. Bank branding.
- Maps to ARENA: M09 Earnings hero. W15 Payouts. W14 revenue ring by court. FloatingTabBar.
- Token impact: Proposal: a display variant of `format.naira` that returns the symbol and the amount separately, so the symbol can be set smaller. No token change.
- CATALOG check: Confirmed.

### REF-13-22-01 · Habit tracker with a yellow block grid (phone in hand)
- What it is: A dark habit app. Date header with round icon buttons, search, a habit card with three stats, a 7 × 13 grid (weekdays by weeks), Done and Add note buttons, a flat bottom tab bar.
- What the client likes: No ★. CATALOG: activity heat grid for W14.
- Steal (specific, transferable): A grid of rounded squares: rows are weekdays, columns are weeks. Lit cells are full colour; unlit cells are the same colour at about 12% on the card. Cells about 18 pt, 4 pt gaps, radius 4. A three-stat strip inside the card on sunken tiles (4 days Finished · 15% Completed · 450 Steps). A primary button, a tinted secondary and an icon button in one row.
- Don't take: Yellow. The flat tab bar. Icons in grey boxes.
- Maps to ARENA: W14 Analytics occupancy heatmap (day × hour, lit = booked). P25 Profile activity. M09 busiest days.
- Token impact: none. Unlit cells = surface.raised, lit = green.500 (pitch green) for data, so live green stays for "now".
- CATALOG check: Confirmed.

### REF-13-22-08 · Memory card deck with a stats row and a split dock
- What it is: A dark journaling app. A stats row (35 Memories · 230 Connections · 05 Dimensions), a swipe card with a photo rendered as characters, glass buttons on the card, a gesture hint and a floating dock split into a tab pill and a separate round button.
- What the client likes: No ★. CATALOG: stats row with big numerals.
- Steal (specific, transferable): The stats row uses monospace, zero-padded numerals ("05") with labels under and no dividers. The deck shows depth with two card edges peeking 8 to 10 pt under the front card. One quiet line under the deck explains the gestures. The dock is a three-tab glass pill plus one separate glass circle for the main action, with the active tab on a lens.
- Don't take: The character-mosaic photo effect. Glass buttons on a content card. The orange active icon. Personal diary copy.
- Maps to ARENA: P25 Profile stats row ("12 games · 03 tournaments"). 06b scene 4 feed cards. FloatingTabBar (the merchant ＋ as the separate circle). P21 Live Feed.
- Token impact: Proposal only: allow two-digit zero padding for counts in profile stats.
- CATALOG check: Correction: the card is a photo card with a gradient wash, not glass. Only the three buttons on it and the dock are glass. The numerals are monospace, not big display type.

### REF-13-22-55 · "10 navigation ideas" cover: floating pill nav with a centre ＋
- What it is: A social carousel cover. A light glass pill tab bar, the active tab on a white lens, a blue ＋ in the centre.
- What the client likes: ★ in the CATALOG pattern table (merchant ＋ dock).
- Steal (specific, transferable): The lens is a solid pill the full height of the bar minus about 6 pt, and about 1.6 times wider than the icon. The centre action is a solid circle that stays inside the bar's height: no notch, no button floating above. Icons at 24 pt with generous spacing.
- Don't take: Blue. The missing labels (our tab bar keeps labels under the icons, docs/04). The "Save this / Part 4" social chrome.
- Maps to ARENA: FloatingTabBar (player). Merchant tab set with a centre ＋ quick add (M06, M07).
- Token impact: Proposal: `material.glass.tabBar.lensInset: 6`. The rest of the lens spec already fits.
- CATALOG check: Confirmed. Only one of the ten ideas is visible (the cover).

### REF-13-23-07 · Nutrition paywall with plan radio rows (lime on black)
- What it is: A paywall. A "55% off" headline over a dark-green gradient with a lime squiggle, two feature tiles, three plan rows with radios and prices, and a "Save 50%" tag.
- What the client likes: No ★. CATALOG: plan cards for the badge purchase.
- Steal (specific, transferable): The selected plan row has a 1.5 pt outline in the accent, a filled radio and a faint tint. Unselected rows are plain raised surfaces with hollow radios. Prices are right-aligned in tabular numerals. A tag sits on the row's top-right edge, half outside it. Each plan is a name plus one short line.
- Don't take: The yellow-lime hue (not our green). The neon squiggle. "55% off" urgency. The pink tag. Two-line feature blurbs.
- Maps to ARENA: W13 Badge purchase. W06 Policies (Flexible · Moderate · Strict as radio cards). P11 Checkout payment mode (pay now or pay at venue).
- Token impact: none (border.strong 1.5 exists).
- CATALOG check: Confirmed. Note the green is a yellow-lime, so only the structure transfers.

### REF-13-23-19 · "Smart activity planner" paywall (blue)
- What it is: A paywall at the end of onboarding. A stacked headline with the middle word in blue, two goal cards (Today's goal · Tomorrow's goal, the second selected), page dots, a yearly plan with a crossed-out price, a white Continue pill.
- What the client likes: No ★. CATALOG: card stacking.
- Steal (specific, transferable): Two "today / tomorrow" cards, each laid out as icon, a thin vertical divider, then eyebrow, title and one line. The selected one is filled with a check top-right. The page indicator stretches the active dot into a dash (about 16 pt against 4 pt dots). One white pill CTA at the very bottom.
- Don't take: The blue gradient. Sparkle "AI" icons. The crossed-out price and yellow "Save 40%" tag. Lowercase poster type.
- Maps to ARENA: P05 Home (Next game and "Later this week"). 06b progress indicator (ours are progress bars; the stretched dash is an alternative). P27 Become a merchant.
- Token impact: none.
- CATALOG check: Correction: this is a paywall, not a planner screen, and "card stacking" here means two separate cards, not a stacked deck.

### REF-13-23-30 · "Ctrl" crypto wallet brand collage
- What it is: A brand campaign collage. Tall rounded cards in red, yellow, blue and mint on near-black, headlines with small icon discs inside the sentence, and a column of label pills each paired with an icon circle.
- What the client likes: No ★. CATALOG: nothing to take; multi-colour.
- Steal (specific, transferable): Small icon discs set inside a headline ("Store, [icon] swap, [icon] connect"). For our public pages: "Find [pin] book [ticket] play [ball]". A label pill next to a separate icon disc, zig-zagging down a card, as an amenity list. Tall cards (radius about 40) on black as a poster grid.
- Don't take: The palette. Crypto copy. The Ctrl mark.
- Maps to ARENA: PW3 landing headline. PW1 arena page amenity list. Social and OG poster series.
- Token impact: none.
- CATALOG check: Correction: there are two transferable ideas (icon discs inside headlines, pill and icon pairs), so "nothing to take" undersells it. The colours still stay out.

### REF-13-23-40 · Liquid-glass calendar widget over a rock photo
- What it is: A home-screen widget over a desert rock photo. The left half is a clear glass panel (date, events, reminders); the right half is solid black (month grid, upcoming events).
- What the client likes: ★ in CATALOG and named in the brief as the glass quality bar.
- Steal (specific, transferable): The glass panel is nested inside a solid shell with concentric corners (inset about 12, inner radius = outer − 12). The edge is a 1 px rim that is brightest at the top-left and fades along the sides, with a faint darker edge at the bottom. It reads as a lens, not a border. The tint is light, so the photo stays recognisable (the blur looks like 12 to 16, not 30 or more). Text on the glass is bold white. Its weak spot is the quiet second line ("No Reminder"), which fails contrast. Dashed circles mark items not done; today is a filled disc in the month grid.
- Don't take: The orange today disc. Lists of text on glass. Faint secondary text on glass (our AA rule raises the tint instead). A glass panel used as a content card.
- Maps to ARENA: The `<Glass>` component (every variant), above all MapPeekCard and FloatingTabBar. DateStrip today marker. Dashed "open" circles for empty team slots (P19) and the Available ring.
- Token impact: Proposal: swap the flat top highlight for a gradient rim, dark theme `highlight` from rgba(243,241,234,0.22) at the top-left to 0.06 down the sides. Test blur 16 against 24 on the map controls only, keeping the tint at 0.58 or more for AA.
- CATALOG check: Confirmed. Add: only half the widget is glass; the other half is solid black, a good picture of glass and solid side by side.

### REF-13-24-39 · Fanned creator profile cards
- What it is: Five portrait cards cascading down and to the right. Each photo goes soft at the bottom behind an avatar, a handle and a white "Connect" pill. The front card has a "Top creator" tag and a name.
- What the client likes: No ★. CATALOG: feed fan for walkthrough scene 4.
- Steal (specific, transferable): The cascade: each card is offset about 8% right and 7% down, all the same size, with no rotation. A soft band at the bottom of each photo so the avatar, handle and one pill read cleanly. One white pill per card.
- Don't take: A blur band inside content cards (we use the ink 0 → 64% gradient). Fashion portraits. The "Top creator" tag.
- Maps to ARENA: 06b scene 4 (feed cards fan in). P21 Live Feed. Team cards in P19.
- Token impact: none.
- CATALOG check: Confirmed. Note: our walkthrough spec rotates the fan (−6°, 0°, 6°). This reference cascades with no rotation, which is calmer. Worth testing both.

### REF-13-24-45 · Event card carousel with an RSVP "Yes" chip (Russian)
- What it is: A social-events app carousel. The centre card has a photo, a small cluster of avatars, a centred title, date and place. The side cards peek in. A chip at the top-left shows a green dot and "Да" (Yes).
- What the client likes: No ★. CATALOG: tournament and game cards.
- Steal (specific, transferable): The bottom of the card fades into a solid colour, with the title, date and place on it. A cluster of three or four avatars at mixed sizes sits just above the title, so you see who is going before the name. The top-left chip shows your own reply with a dot and a word. Side cards peek about 12% of the width, scaled to about 0.92.
- Don't take: The centred text block (anti-goal). Colour sampled from the photo (we use ink). Live blur on a chip inside a scrolling card (performance rule: use the frosted solid). Stock photos.
- Maps to ARENA: TournamentCard (P18, P05 "Tournaments near you"). A "You're in" chip on joined tournaments. AvatarStack.
- Token impact: none.
- CATALOG check: Confirmed. Add: the top-left chip is the user's reply status.

### REF-13-24-56 · Event card with a calendar date tile ("Spill the tea and knit")
- What it is: A light event card. The photo fades at the bottom into solid teal, with a two-line title, a date tile (DEC band, 12, TUE), venue and address, and the time with its timezone on the right.
- What the client likes: ★ in CATALOG: TournamentCard pattern.
- Steal (specific, transferable): The date tile is about 48 × 60: the month in a tinted band on top, the day numeral big below it, the weekday small at the bottom, like a tear-off calendar. The info row is date tile, then place (name in bold, address quieter), then the time aligned right. The title is two lines, left-aligned, sitting on the fade.
- Don't take: The teal. The stock photo. A three-line address (we show area and distance).
- Maps to ARENA: TournamentCard. BookingCard date tile in P13 My bookings. The date block on MatchdayTicket. PW2 tournament page.
- Token impact: none.
- CATALOG check: Correction: the bottom is not frosted. It is an opaque colour gradient taken from the photo. That makes it easier to use: an ink gradient, no blur.

### REF-13-25-31 · Dark social feed with stadium-shaped story groups and a split glass dock
- What it is: A social feed. A header with search and notifications, text tabs, story groups as pills holding two avatars and a count, a post with its caption on the photo and an "Add comment" field on it, and a split floating dock.
- What the client likes: No ★. CATALOG: Live Feed header.
- Steal (specific, transferable): Story groups are stadium-shaped pills with two overlapping avatars and a count. The active one gets a green ring. That echoes our pin head: an arena pill like "Legends Court · 8 live" with a live ring. The tab row is text only: active in white, inactive at about 35%, no underline. The dock has a round button at each end and a "Chats" pill with a ＋ in the middle, all glass over the next post.
- Don't take: Red count badges. A glass comment field inside the post (content). The bedroom content.
- Maps to ARENA: P21 Live Feed header and arena pills. A FloatingTabBar variant. Sport filter tabs on P07.
- Token impact: none.
- CATALOG check: Confirmed. Add: the stadium-shaped story pills are the closest match to our pin head in this half.

### REF-13-25-38 · Fashion product cards with soft blurred bottoms
- What it is: An online-shop grid of portrait cards. Each photo melts into a soft blur at the bottom, with a centred name, a price and a white or black pill.
- What the client likes: No ★. CATALOG: nothing to take.
- Steal (specific, transferable): The price is the biggest text on the card and sits above the name ("$256", then the item). A MapPeekCard could test "from ₦12,500/hr" leading the card. The melting blur only for web hero images.
- Don't take: Blur inside content cards (glass and performance rules). Centred text. Fashion portraits. The two-column product grid.
- Maps to ARENA: MapPeekCard price emphasis (test only). PW3 landing hero.
- Token impact: none.
- CATALOG check: Mostly confirmed (low value). One small idea added: price-first hierarchy.

### REF-13-25-48 · Light social "Discover" and profile (orange)
- What it is: Two light screens. A stories row with a "Live" tag under one avatar, a post with a vertical rail of actions (like, share, comment with counts), a tab bar with a notched ＋; a profile with a cover, a stats row with dividers, Follow and Message pills, underlined tabs and a photo grid with view counts.
- What the client likes: No ★. CATALOG: nothing; colour.
- Steal (specific, transferable): A "Live" tag pinned to the bottom of the avatar ring, overlapping it, for a player or arena that is live right now (ours: live green, the target symbol and the word "Live"). A vertical action rail on the right of feed media, with counts under the icons. A profile stats row with thin vertical dividers.
- Don't take: Orange. The notched ＋ tab bar. Stock portraits. A red heart as the accent.
- Maps to ARENA: P21 Live Feed (stories row, FeedPost action rail). P25 Profile stats. AvatarStack Live state.
- Token impact: none.
- CATALOG check: Correction: worth keeping for the "Live" tag on the avatar and the action rail. The colour stays out.

### REF-13-25-55 · Dot-matrix clock and alarm (light grey, Nothing-style)
- What it is: Two light screens. "Unified Chat Interface" stacks dot-matrix hours, minutes and seconds on a dot grid above a dial and app tiles. "Alarm" has a large dial, alarm cards (an ON disc and a big time) and a black ruler scrubber at the bottom with a red needle (9:41 · 10:00).
- What the client likes: ★ in CATALOG: scoreboard digits.
- Steal (specific, transferable): Digits are built from round dots on a coarse grid (about 4 dots wide and 6 tall here), sitting on a much finer grid of unlit dots (about 2 pt at about 15%). Hours and minutes are lit; the seconds drop to about 35% grey, so the least urgent unit steps back. The ruler scrubber is a black pill with tick marks and a fixed needle; you drag time under the needle. Alarm cards have a small label and a big time (about 40 pt), with a status disc top-left.
- Don't take: The grey palette as a whole. The third-party app tiles. The red needle (use live green or chalk). Dot digits at small sizes (they stop reading below about 32 pt).
- Maps to ARENA: HoldTimer on P11 (dot digits, amber in the last minute). P15 Check-in distance and "opens in". 06b scene 2 price roll and scene 3 distance counter. M06 Mark in use "until" scrubber. An optional time scrubber on P10 (test).
- Token impact: Proposal: a `scoreDot` style, a 5 × 7 cell per digit (standard and easier to read than the 4 × 6 here), lit dots in text.primary, unlit dots at line.chalk (8%), last minute in status.full.fg. Only for countdowns and the walkthrough, 40 pt and up, always with a text accessibility label.
- CATALOG check: Confirmed. Add: the ruler scrubber and the dimmed seconds are worth taking too.

### REF-13-26-03 · Radial "Your morning" day planner
- What it is: A light planner. A clock face with events as curved bands on the outer ring, a red "now" hand labelled 7:15, a sunrise mark, and day chips at the bottom, each ringed by an arc.
- What the client likes: No ★. CATALOG: explore for merchant Today.
- Steal (specific, transferable): Day chips wrapped in an arc that shows how full that day is. For DateStrip, the arc can show the share of slots already booked, which tells more than a dot. A "now" hand with its time at the end.
- Don't take: Red and blue bands. The serif title. Radial as the default layout (lanes stay the default; a dial is hard to read at 1.3× text and with many courts).
- Maps to ARENA: DateStrip (P10, M04, W05). A radial Today tile in M04 as an option for style tile C only.
- Token impact: none.
- CATALOG check: Confirmed. Add: the ringed day chips are the more practical steal.

### REF-13-26-25 · Trading-bots paywall with fanned cards
- What it is: A dark paywall. Three bot cards fanned (centre forward, sides turned and dimmed), glossy 3D blob avatars, a "PRO Bots" tag, a headline, one plan row, a pastel gradient button and Skip top-right.
- What the client likes: No ★. CATALOG: glass icon tile.
- Steal (specific, transferable): The three-card hero: the centre card flat and in front, the side cards turned about ±8° behind it at about 40% brightness. A single plan row: name and one line on the left, price on the right with "/Mo" in a lighter weight. Skip as a plain text link top-right.
- Don't take: Glossy 3D blobs (anti-goal). The pastel gradient button. A frosted card as content. Trading copy.
- Maps to ARENA: 06b scene 4 (three feed cards). W13 Badge purchase plan row. P27 Become a merchant hero.
- Token impact: none.
- CATALOG check: Correction: the "glass hero icon" is a glossy 3D blob inside a frosted card, and both break our rules. The usable parts are the three-card fan and the plan row.

### REF-13-26-29 · Dotted progress ring and hour cards (video frame, phone in hand)
- What it is: A blurry video frame of a dark work-hours app. A ring made of several rows of dots, bright on the done part and dim on the rest, with "155 work hours" in the middle. Below it, a card carousel (centre card purple, "Rent 52 h €950.00"), page dots and a list row.
- What the client likes: No ★. CATALOG: check-in radar ring styling.
- Steal (specific, transferable): A progress ring built from three or four rows of dots. Progress lights dots up instead of drawing a stroke. With 13-25-55, this gives one "scoreboard dot" language for countdowns and rings. The carousel's centre card is larger, and its neighbours are cut by the screen edge.
- Don't take: The purple gradient card. Euro copy.
- Maps to ARENA: P15 Check-in radar (dots light up inward as you get closer). 06b scene 3. The HoldTimer ring.
- Token impact: Ties to the `scoreDot` proposal in REF-13-25-55.
- CATALOG check: Correction: the card is a solid purple gradient, not glass. The image is too blurry to measure sizes or spacing.

### REF-13-26-38 · Housewarming RSVP and NFT search (glass over photos)
- What it is: Two screens. An event invite with a full-bleed blurred photo, a centred title, a glass three-way choice (Going · Not going · Maybe), a glass host note and a "scroll down" pill. Next to it, an NFT search with a glass search bar, glass cards and a purple tab.
- What the client likes: No ★. CATALOG: RSVP-style Join for tournaments and open games.
- Steal (specific, transferable): A three-way choice where each option has a symbol above its label (check, cross, question mark), and the picked one becomes a solid light pill. Check and question mark already exist in our status system (Booked, Ask), so the choice matches it. A glass search bar over a photo, with the search icon on the right.
- Don't take: Glass under paragraphs (the host note). Centred text. NFT and ape art. The purple glowing tab. The blurred portrait background.
- Maps to ARENA: P19 Tournament detail (a team mate's reply to a team invite: In · Out · Maybe). P06 map search bar (glass). SegmentedControl.
- Token impact: none.
- CATALOG check: Confirmed. Add: the right-hand screen is a good glass search-bar reference.

---

