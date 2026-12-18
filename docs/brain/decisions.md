# ARENA · owner and client decisions

What the owner or client approved or rejected, with the date and their words. Add to it the same day feedback arrives. Studio assumptions (our defaults) go in `docs/DECISIONS.md` instead.

## 18 Dec 2026 · locked in the kit (MASTER_PROMPT.md §1)

| # | Decision | Their words |
|---|---|---|
| 1 | Dark-mode product. Floodlight (dark) default everywhere; Chalk (light) opt-in in Settings → Appearance | "ARENA is a dark-mode product." |
| 2 | Logo: Live Pin (4.2) with six shoulder badges; the mark never changes colour | "The mark never changes colour; only the badge changes." |
| 3 | Animated, story-led walkthrough is a hero deliverable | "This is the first impression; treat it as a hero deliverable." |
| 4 | Palette: black, dark green, pitch green, live green, chalk, mint. Live green = go or live only. Red = Closed or destructive only | as stated |
| 5 | Clean, moderate, functional glass on floating chrome only | "Clean, moderate, functional glass, like the latest iOS (Liquid Glass)" |
| 6 | Merchant mode looks different: Dugout chrome, mode pill, own tabs | as stated |
| 7 | The whole UI moves; nothing hard-cuts; 60fps on budget Android | "The entire UI moves." |
| 8 | Stack: pnpm + Turborepo, Expo + Next.js | as stated |
| 9 | Business rules from BRD v1.1 (Paystack only, NIN, courts, 10-min hold, check-in window, presets, strikes) | as stated |
| 10 | First principle | "Simplicity is the ultimate sophistication." |

## 18 Dec 2026 · Phase 0 answers

| Decision | Their words |
|---|---|
| No backend import. The prototype runs as a full demo on the mock API, built so the front-end team that consumes the real APIs can take it over without friction | "dont import any backend for now but make it work like a demo and i can hand over to the front end team responsible for consuming the backend apis later without any friction" |

What this means for the build: one typed `ApiClient` contract (zod schemas) in `packages/api`, a complete mock adapter with scenarios and fake realtime, an `http` adapter skeleton with the same signatures, and a HANDOFF.md that shows endpoint by endpoint how to switch. No screen ever calls fetch directly.

## 29 Nov 2026 · the client on the call (verified quotes, `docs/research/prior-work-audit.md`)
- "Life [Live] should always be green." (32:13)
- "Booked can be green, but it can have a tick" (32:13)
- "Full should be red and shouldn't say X" (32:13), then "we only use red if I arena has been closed" and "others orange with indicators in the colour" (34:57). Logo Book R2 p6 is the written result: Full amber, Closed red, no X.
- "our colour is green and black" (54:44) · "Gold gold is not part of our colour" (48:21)
- "Up an Android phone with an old OS, you wouldn't like how this animation come up" (42:17): animation must be tested on an old Android.
- "I thought this was only for scoreboard ... within the text of the app" (41:58): scoreboard numerals stay out of running text.

## 18 Dec 2026 · Phase 0 gate answers

| Decision | Their words |
|---|---|
| Browse before sign-up. Welcome's button becomes "Find a game"; the phone number is asked at the first booking, check-in, join or post | chose "Yes, browse first" |
| Player accounts are phone + OTP only, then first name. No password. Email optional later in Profile | chose "Phone + OTP only" |
| Ask badge is grey, as in Logo Book R2 | chose "Grey" |
| **The arena is the bookable unit.** A player books the whole arena, always. No courts, no court picker. An owner with three pitches lists three arenas (they can share an address and an owner). This changes BRD v1.1's "arena contains courts" model and must be confirmed with the BRD's author; the studio proceeds with it from Phase 1 | "Arena is a bookable unit " → asked to clarify → chose "Book the whole arena, always" |
| "Sweet" app: study both Sweat and Sweatcoin | "both " |
| The 53 earlier screens are explorations, nothing approved; ideas only | "they are all exlorations, trying to understand what we want to build" |
| Use local models for any task they can do (repeat of the 14-15 Dec rule) | "use local models for any tasks you can" |
| **Phase 0 gate approved; Phase 1 (style tiles) starts** | chose "Approved, start the tiles" |
| The tiles must be the most beautiful work possible, not a swatch sheet | "i want the most aesthetically pleasing design directions" |

## 18 Dec 2026 · the final brand book, during Phase 1

| Decision | Their words |
|---|---|
| **The brand is final and outranks the kit.** `ARENA_Brand_Identity_Final.pdf` (Prodoktiv, Dec 2026): the Live Pin on a 48-unit grid with the Signal dot always lit, seven colours (Black, Night, Pitch, Live/Signal, Chalk, Mint, Stone), Archivo Expanded 800 caps for display and Inter Tight for text, six type sizes, the six status badges, sport pins, app icon, icon rules, image containers, posters, one easing and three durations, the voice ("7 pm", "₦3,000", "court, pitch", "players"). Folded in as `docs/15_brand_final.md`, tokens v2 and the redrawn brand package. The files in `07_Final_Assets` win when they arrive | attached the PDF: "everything about the brand is here" |
| **Signal #22E27A is the main green primary colour.** The one main button in both themes (black label), the live dot, live signals, focus in dark. Pitch stays for courts and states. Never a large background | "use signal as the main green primary color" (with the Signal swatch, p 17) |
| **The type pairing is confirmed:** Archivo Expanded 800 capitals for display, Inter Tight for body and UI text, on Black and on Chalk. Every tile's type specimen shows it | "typography specimen and combination, display and body font" (with the "TAP THE GREEN DOT" sample, saved at `references/brand/type-pairing-tap-the-green-dot.png`) |
| **Apple design taste leads the UI.** The apple-design skill (WWDC fluid interfaces, materials, UI typography, the eight principles) shapes composition, materials, type and interaction everywhere. Where it asks for springs, the brand book's "one easing, no springs" stands until the owner decides (Phase 1 gate) | "apple design taste skill should haave heavy impact on the UI" |
| **No AI slop.** Every tile and screen is audited against the unslop catalogue before a gate; the brand explains " · " between items, Signal on Black, the five tabs and the type pair, so those are not tells | "keep going.. no AI slop pleasse" |
| **The bar is world-class beauty.** Every tile and screen is judged as a beautiful, finished UI against the brand posters and the best apps, not as a competent booking app | "again the goal is, a high quality aesthetically pleasing UI world class beautiful UI" |
| **ARENA is a dark-mode product.** Phase 1 tiles are dark only; light stays opt-in and unshown | "arena is dark mode" |
| **The brand's poster gallery is the first visual reference** for the product: 16 posters and 2 street mock-ups, saved in `references/brand/posters/` and read in `references/brand/README.md`. They show Night as a player ground, inverse pills, the app card, the fixture table, the badge row and the map style | "arena's own brand visual library for more inspiration.." (18 images) |

## Pending at the Phase 0 gate
- Confirm with the BRD author (Adetayo) that the arena is the bookable unit (the owner's call above).
- Which "Sweet" app the client meant.
- Where the 53 floodlight-dark screens came from, and whether anything in them is approved.

## To raise at the Phase 1 gate
- **Night as a player ground.** The kit (docs/02, docs/04 §1) reserved dark green for the merchant's Dugout chrome; the final brand book uses Night (#0F3B2B) on 7 of 16 posters as a general ground (map, cards, app icon). Studio proposal: Night is a second ground for everyone; merchant mode stays distinct by the mode pill, its own tab set and a Pitch strip. Needs the owner's word.
- **07_Final_Assets** (558 files: logos, app icon, status, pins, icons, tokens, fonts) has not been delivered. The studio redrew the pin from the book's numbers (`brand/svg/`); the files win when they arrive.

## 18 Dec 2026 · Phase 1 direction
- **Picked: tile C, Minimal, Apple-calm.** Owner, 20:15, pointing at C's home shot (full-bleed night photo, the headline over it, the arena below): "lets focus on this direction to not waste tokens". A (Faithful Floodlight) and B (Editorial, poster-led) are closed as they stood.
- **Display only as big as its job.** Owner, 20:12: "dont make the display font unnecessarily big if its not functional". Added `displayM` (Archivo 800 caps, 24 px) to tokens; home headlines, tickets and totals use it; 40 and 56 only for posters and the type specimen.
- **Save tokens; local models first.** Owner, 20:08: "try to manage usage tokens as much as possible, use ollama to perfom as much task as possible".
- **Photography.** The arena photo is now a night 5-a-side game with African players (Unsplash, sammy swae), replacing the European stand-ins. Still a stand-in for real Lagos venue photos.
- **Sora is the official typeface** (owner, 20:30): "Use sora as the official typeface now: display and body font its more interesting". Replaces Archivo Expanded + Inter Tight for all UI type. Display: Sora 700, capitals, 24/40/56. Text: Sora 400/500/600. Kept: the logo's wordmark in Archivo Expanded (a mark, not UI type), to confirm at the gate.
- **Home has more on it** (owner, 20:22): "the homepage/dashboard should be more interesting and have more tjings, not just gallery of arena.. and the gallery of arena each one should be inside a contaner with a toned down outline color". C's home now: live hero, your next game, four sport picks, "Near you" rail; every card in a Stone 28 % outline (`line.default`).
- **Simplicity, whole product** (owner, 20:40 to 20:45): "some of the screen is too busiy and not aesthetically pleasing and not well spaced out, eg the home page"; "for the near you section, each arena should be the full width of the screen like instagram home page one picture or card per page in a beautifully designed card, no too much outline"; "simplicity is the ultimate sophistication"; "apply for the entire product"; "always use refractoring ui skill before designing each screen". Home rebuilt as a feed; the sport tiles and outlines removed (supersedes the 20:22 outlined containers).
- **Quiet selection** (owner, 20:50): "tone down the white containers used for things like date, time slot selected etc, they are too loud". New token `surface.selected` (Chalk 12 % in dark); selections use it with Chalk text. The brand pill (Live) keeps its Chalk fill.
- **Tab bar is icons only** (owner, gate answer 21:03): "this should be icon only". Four tabs (Home, Explore, Bookings, Live) since Profile moved into the menu (owner, 21:00: "remove the profile icon from the main menu, and instead of icon to represent profile use avatar image").
- **Phase 1 gate answers** (owner, 21:15):
  - "leave the wordmark in archivo black, but the height of the icon and the text beside it should be balanced". Archivo Black (900), pin 1.35 × cap height, centred.
  - Night green: "use the best layout and aesthetic for this". Studio decided: Night is a player ground too (map, ticket), Black the main canvas.
  - "dark only, light for later but there should be a theme switch in the menu page". Switch in the Menu.
  - Drag gestures: "best gestures possible". Critically damped springs for drag, brand easing for the rest.

## 18 Dec 2026 · Phase 2, foundations

- **Icons by the brand rules** (owner, 20:40): "use the icon rules in the brand document to build and use any icon where needed". All icons follow docs/15 §5 (24 grid, stroke 1.75, radius 2, dots ≥ 1.25, sizes 16/20/24/32, one colour). Sports are courts from above, never a ball or a player, so the tile's ball and paddle glyphs are replaced. Explore takes the brand's Map icon. Amenities follow the brand list (tuck shop, CCTV, step-free access added).
- **Splash slides prove their line** (owner, 20:44): "make sure on the splash screens, each slide should come with a animated visual that bottresses what the slide is communicating etc". Written into docs/06b as a rule for Phase 3.

### 21:45 · The final brand book, second edition
Owner: "final brand guidelines... use any needed thing from the document and add to the project" (PDF, 69 pages, saved as `docs/source/ARENA_Brand_Identity_Final_ed2.pdf`). Folded in the same evening, listed in docs/15 §0:
- Type: Sora is the book's one typeface now. Display **Sora ExtraBold 800** in capitals; text **400** and **600** only (labels and buttons move from 500 to 600). The wordmark stays Archivo Black (owner's earlier call).
- Motion reveal timed exactly: pin 0-250 ms, wordmark 500-750 ms, dot lights at 1000 ms.
- Copy: purpose "Get more people playing"; the four pillars Find · Book · Play · Share; five notification templates; booking confirmation "Your slot is locked in"; end card "Find a game near you".
- App icon, dark and tinted icons, Android layers, splash mark and favicons built from the pin geometry (placeholders until the asset files arrive; the files win). App set to dark.
- Walkthrough scenes renamed to the pillars: Find, Book, Play, Share.
- Trademark search and registration logged as the owner's next step before launch (docs/11 #15).

### 21:25 · The wordmark is Sora
Owner: "arena logo, the word mark beside the icon is in sora". The second edition draws ARENA in Sora ExtraBold (pp 11-13). Done: the wordmark is drawn as outlines from Sora 800 at the book's proportions (5.4 C wide; mark 1.75 C, centred on the caps; 0.56 C from the dot to the A), shared by web and native; Archivo removed from both apps. This replaces the Phase 1 call ("leave the wordmark in archivo black … balanced", pin 1.35 C), which was made against the first edition.

### 21:34 · Spacing: open and mature
Owner: "the spacing accross the entire  ui design is too tight.. make the spaceing lot more open and have a breathing space, not too much but mature spacing.. spacing well done adds to a design's aesthetic apeal". Done as a system: gutter 24, named stack roles (6 · 12 · 24 · 32 · 48), roomier cards and rows, in tokens, both component libraries and both Kitchen Sinks. Details in design.md, Spacing.

### 21:38 · Dividers for grouping, toned down
Owner: "use deviders where there can be functional .. for grouping purposes.. tone down the devider color". Done: one quiet `line.divider` (Chalk 6 %, was 8 %), `Divider` and `Rows` on web and native; used between rows of a list, above totals, in tickets, games and tables, nowhere else.

