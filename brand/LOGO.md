# Brand: the **Live Pin** (final brand book, December 2026)

> "There's a game near you, and it's on now."

The owner delivered `docs/source/ARENA_Brand_Identity_Final.pdf` on 18 Dec 2026: **"everything about the brand is here."** It replaces Logo Book R2 and the kit's 64-grid redraws. The full set of rules and every delta is in `docs/15_brand_final.md`; this page is the short version for anyone drawing or placing the mark.

## The mark
Four parts, one shape that works on a map, on a phone and on a wall:
- **The head:** a stadium seen from above, 4 wide to 3 high. It makes this ARENA's pin and not any map pin.
- **The pitch:** the field of play inside the stadium, seen from the stands. A cut through the head with a bar inside.
- **The live dot:** Signal green (#22E27A), cut into the right shoulder. Someone is playing there right now. It's always this green.
- **The point:** drops the pin on the map.

**Construction, 48-unit grid** (book pp 6-7; for checking, never for redrawing once the files arrive):
stadium 36 × 27, ends r 13.5, top at y 4 · flanks tangent from each end circle to the tip at (24, 46.5) · pitch cut 24 × 14, r 7, centred (walls 6 sides, 6.5 top and bottom) · centre bar 15 × 5, r 2.5, 4.5 clear · live dot ø 8.5 at (40.5, 5.5) with a 2.25 cut ring · mark box 38.75 × 45.25 with the dot.

**Lockups** (ed. 2 p 13), in C = cap height: horizontal mark 1.75 C tall, centred on the capitals (0.37 C above them, 0.37 C below the baseline), **0.36 C** from the dot to the A (the book says 0.56 C; the team tightened it, meeting 20 Dec 2026: "tighten the spacing between the logo and wordmark"); stacked mark 2.2 C, 1 C above the caps, centred. **Wordmark: Sora ExtraBold 800, 5.4 C wide (tracking +0.040 em), drawn as outlines** (`packages/brand/src/wordmark.ts`; owner, 18 Dec 2026, 21:25). Edition 1 drew it in Archivo Expanded, 6.89 C wide. Horizontal by default; mark alone where ARENA is already named; wordmark alone only with the pin already on the page.

**Colour versions** (p 10): primary = Chalk pin, Signal dot, on Black. Then colour on Night · Chalk on Black · colour on Chalk (the light variant) · Black on Chalk · Chalk on Night · Black on Mint. On photos, a calm dark area or the Black scrim (p 11).

**Clear space** (p 12): X = the dot with its ring = 0.29 × the mark's height (mark) or 0.5 C (lockups). **Minimum sizes** (p 13): mark 16 px (below 24 px use the app icon tile), horizontal lockup 96 px wide, stacked 64, wordmark 64.

**Never** (pp 14-15): stretch, rotate, recolour or move the dot, redraw or round the head, outline, shadow or glow, gradient, type the wordmark, put a status colour on the pin, or set Night on Black.

## The six statuses on the mark (pp 23-24)
**The pin never changes. A status badge takes the live dot's place, inside its cut, with a ring in the ground colour.** In lists and cards the badge leads a pill ("Live, 8 playing").

| Status | Fill | Glyph (always Black) |
|---|---|---|
| Live | Signal #22E27A | pulse: a dot in a ring |
| Available | Pitch #1F9D63, open ring | open ring |
| Booked | Pitch #1F9D63 | tick |
| Full | #F5A524 | three rising bars |
| Ask | Stone #8A918D | question mark |
| Closed | #E5484D | bar |

Never colour alone · badges only, never on the pin, the wordmark, buttons or backgrounds · one at a time: Live beats Booked beats Available.

## Sport pins (p 25) and the app icon (pp 26-27)
- Seven sports: Football (5-a-side), Basketball, Tennis, Padel, Volleyball, Track and field, Swimming. The head, the point and the dot never change; the court, seen from above, replaces the pitch inside the **22 × 13 window**, lines **1.6 units**. Never a ball or a player. Map pins 32 to 48 px; below 32, the plain mark.
- App icon: the mark on Night with the dot lit. Chalk pin centred on its 48 grid in a 76-unit square, pin height 59.5%. iOS square master (dark and tinted too), Android adaptive inside the 66 dp safe circle, web favicons. Android status bar: the one-colour mark.

## Files
- `brand/svg/`: the studio's redraws from the construction drawing, written by `node packages/brand/scripts/build-svg.mjs`: `pin-mark-{dark,light}.svg` (Signal dot), `pin-mark-mono-{dark,light}.svg`, `pin-{live,avail,booked,full,ask,closed}-{dark,light}.svg`, `pin-{football,basketball,tennis,padel,volleyball,track,swimming}-chalk.svg`, `app-icon.svg`.
- `packages/brand`: `<Logo variant status size/>`, `<PinMark status sport dot pulse size/>`, `<MapPin sport status selected/>`, `<StatusSymbol status/>`, `<AppIcon/>`. The holes are a mask, so the ground shows through on maps and photos.
- **When Prodoktiv's `07_Final_Assets` arrives (logos, app-icon, status, pins, icons, tokens, fonts), drop the files in with the same names and keep the component API. The files win over this page and the book.**
