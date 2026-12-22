# @arena/icons: how ARENA icons are drawn

These are the rules for drawing a new icon, sport pin or empty-state drawing for ARENA. They come from the brand book (2nd edition, pp 25-29, summarised in `docs/15_brand_final.md` §5), and the team meeting of 20 Dec 2026 asked for them to live in the repo. If anything here disagrees with the brand book, the brand book wins.

One set serves both apps. Each icon is stored as path data in `src/index.ts`. The web draws it with `<svg>` (`packages/ui-web`) and the phone with `react-native-svg` (`packages/ui-native`), so you draw an icon once.

## The grid

- 24 × 24 units, with the drawing kept inside 2 to 22 (a 2-unit margin on every side).
- Stroke 1.75 (`ICON_STROKE`), round caps, round joins.
- Rectangles get radius 2 (`rect(x, y, w, h)`; 2 is the default).
- A dot has a radius of at least 1.25 (`dot(cx, cy, r)` enforces it). Dots are the only fills.
- Sizes are 16, 20, 24 or 32 (`IconSize`). For anything bigger, put a 24 or 32 icon in a tile; never scale it up.
- Use one colour, taken from the text beside the icon. Status symbols keep their own colours.

## What to draw

- **Sports:** the court seen from above, never a ball or a player. Every court uses the same outline, `court` (19 × 13, radius 2, centred). Only the lines inside it change.
- **Amenities and navigation:** simple outlines on the same grid. Look at the existing set before adding a new one. There are 9 amenities and 10 navigation icons.
- **Status:** the six status symbols (Live, Available, Booked, Full, Ask, Closed) live in `@arena/brand`, not here. Each one always appears with its word, never colour alone.
- **Utility** (back, close, check, chevron…): drawn the same way.

## Sport pins (map markers)

- The head, the point and the dot never change. The court replaces the pitch inside the pin's **22 × 13 window**, with lines **1.6 units**.
- Map pins are 32 to 48 px. Below 32 px, use the plain mark.
- Files come in Night, Black and Chalk, and on a Night tile (`brand/svg/pin-*-*.svg`).

## App icon

- The mark on Night with the dot lit. A Chalk pin, centred on its 48 grid, in a 76-unit square; the pin is 59.5% of the icon's height.
- **iOS:** 1024 px square with no corners, plus dark and tinted versions.
- **Android:** 108 dp adaptive icon, inside the 66 dp safe circle.
- **Web:** favicon 16 to 48 px, 180 touch icon, 192 and 512.

## Empty-state drawings

- Five small court-line drawings, shared by web and phone, in `src/empty.ts`: pitch, court, pin, map and bracket.
- Same stroke and caps as the icons, drawn in the quiet `line.strong` colour.
- An empty state uses one drawing, one sentence-case reason and at most one action (`EmptyState art=…`).

## Sign-in marks (`src/providers.ts`)

- The ways in besides a phone number and password (owner, 22 Dec 2026: no codes; "social media (fb, x, IG, Tiktok)"): Apple and Google as full-width buttons (`MAIN_PROVIDERS`), then Facebook, X, Instagram and TikTok as one row of round buttons (`SOCIAL_PROVIDERS`).
- They are other companies' marks, so they keep their own shapes: Apple in one colour (the button's text colour), Google's four-colour G (Google asks for it), and the four social marks in one colour (Chalk on our dark buttons), which their brand rules allow. The paths for Facebook, X, Instagram and TikTok come from Simple Icons 16.41.0 (CC0-1.0). The one-colour and grid rules above don't apply to them.
- Use each only on the button that signs in with that company: 20 px beside "Continue with …" on a full-width button, 24 px alone on a round one (with "Continue with …" as its accessible name). Never recolour, outline, box or redraw them, and never use them as decoration.
- Before a store build, check each company's current button rules.

## Adding an icon

1. Sketch it on the 24 grid inside 2 to 22. Check it at 16 px: if it turns into a blob, cut detail.
2. Add it to `ICONS` in `src/index.ts`, in its group, built from the helpers: `p(d)` for a stroked path, `dot()`, `rect()`, `circle()`. Use one `IconPart` per stroke. Set `fill` only on dots. `dash` is for the ticket's tear line and similar.
3. If it's a sport or amenity, map it in `SPORT_ICON` or `AMENITY_ICON`.
4. Show it in the design system the same day (owner's rule, 22 Dec 2026: "always update the design system as we add new components"):
   - the phone kit (`apps/mobile/src/dev/KitchenSink.tsx`, Icons section)
   - the web kit
   - then rebuild and redeploy Floodlight (`scripts/build-design-site.mjs`, then `scripts/deploy-netlify.mjs`)
5. Check that the stroke weight matches its neighbours at 16 and 24 px, nothing is filled except dots, and the icon isn't standing in for a word the screen needs.

## Don't

- Mix in icons from another set unchanged (Lucide, Phosphor and others). Redraw them to these rules.
- Use emoji as icons.
- Put icons in tinted boxes for decoration.
- Use more than one colour in an icon.
- Show a ball or a player for a sport.
