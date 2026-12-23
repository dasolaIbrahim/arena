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
| ~~Player accounts are phone + OTP only, then first name. No password. Email optional later in Profile~~ **Replaced 22 Dec 2026, 14:10:** "sign up flows for both users should have different options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP" (then about 14:21, "social media (fb, x, IG, Tiktok)", and about 14:54, Google before Apple and a phone number or email in one field). See the 22 Dec entries below | chose "Phone + OTP only" (18 Dec) |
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
| **The type pairing is confirmed:** Archivo Expanded 800 capitals for display, Inter Tight for body and UI text, on Black and on Chalk (replaced by Sora at 20:30 the same day). Every tile's type specimen shows it | "typography specimen and combination, display and body font" (with the "TAP THE GREEN DOT" sample, saved at `references/brand/type-pairing-tap-the-green-dot.png`) |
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
  - "leave the wordmark in archivo black, but the height of the icon and the text beside it should be balanced". Archivo Black (900), pin 1.35 × cap height, centred (replaced at 21:25: the wordmark is Sora ExtraBold).
  - Night green: "use the best layout and aesthetic for this". Studio decided: Night is a player ground too (map, ticket), Black the main canvas.
  - "dark only, light for later but there should be a theme switch in the menu page". Switch in the Menu.
  - Drag gestures: "best gestures possible". Critically damped springs for drag, brand easing for the rest.

## 18 Dec 2026 · Phase 2, foundations

- **Icons by the brand rules** (owner, 20:40): "use the icon rules in the brand document to build and use any icon where needed". All icons follow docs/15 §5 (24 grid, stroke 1.75, radius 2, dots ≥ 1.25, sizes 16/20/24/32, one colour). Sports are courts from above, never a ball or a player, so the tile's ball and paddle glyphs are replaced. Explore takes the brand's Map icon. Amenities follow the brand list (tuck shop, CCTV, step-free access added).
- **Splash slides prove their line** (owner, 20:44): "make sure on the splash screens, each slide should come with a animated visual that bottresses what the slide is communicating etc". Written into docs/06b as a rule for Phase 3.

### 21:45 · The final brand book, second edition
Owner: "final brand guidelines... use any needed thing from the document and add to the project" (PDF, 69 pages, saved as `docs/source/ARENA_Brand_Identity_Final_ed2.pdf`). Folded in the same evening, listed in docs/15 §0:
- Type: Sora is the book's one typeface now. Display **Sora ExtraBold 800** in capitals; text **400** and **600** only (labels and buttons move from 500 to 600). The wordmark stays Archivo Black (owner's earlier call; replaced at 21:25 by Sora ExtraBold).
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

## 19 Dec 2026

### 00:01 · Menu icon: four dots
Owner: "replace the hamburger icon on the homepage to the 4 dots menu icon, its more aesthetically pleasing". Done: `menu` in `@arena/icons` is four filled dots, 2 × 2 (centres 7.5 and 16.5, radius 2.25 on the 24 grid), so every menu button on web and phone changes with it; tile C's Home too.

### 00:01 · Book as yourself or as a team
Owner: "one important thing to note you can book a slot both as an individual and as a team". Recorded as a business rule (docs/00 · Business rules; docs/screens/player.md P11 and P12). In the API contract: `Booking.bookedFor` and `Hold.bookedFor` (`{ kind: "me" }` or `{ kind: "team", team }`), `User.teams`, and `bookings.hold(slot, bookFor)`; the mock books for either. Assumed until the owner says otherwise: the person who books pays and checks in; cost splitting is an open question.

### 00:20 · Local models, again
Owner: "use local models on my system to perform some tasks". Tonight: Whisper (small) transcribed the six explainer videos; qwen2.5-coder:14b drafted the Netlify deploy script (corrected by hand: dotenv import, missing auth header, no rate-limit back-off); qwen2.5:14b drafted the video notes (too thin; rewritten from the frame notes).

### 00:35 · The design-system site gets a side menu
Owner: "the design system site should have a side menu". Done: a fixed side menu with the pages; on a phone a drawer behind the four-dot menu button.

### 00:45 · Each page gets a secondary menu
Owner (with a shot of the side menu): "each of them should have a scondary menu (top nav bar sticks at the top) and users can switch between sub categories within that menu". Done: every page has a fixed app bar with its title and a row of sub-category tabs; one sub-category shows at a time; the choice sits in the URL hash (`/design-system/web/#booking`). Foundations: Colour · Type · Spacing · Radius and dividers · Motion · Logo · Icons and glass. Web components: the twelve Kitchen Sink groups. Phone components: eleven groups, and the tabs switch the phone itself (postMessage into the Expo frame, which loads once).

### 00:55 · Built like a light web app
Owner: "the design system should be built like a web app lightweight". Done: an app shell. Side menu and app bar are fixed, only the content pane scrolls, switching is instant (no reloads), the components load only on their page, the phone loads only on its page. Static files on Netlify, 12 MB in all, most of it the phone bundle.

### 01:05 · A name, and the brand book as a module
Owner: "Give the design system a brand name and add the brand identity document as a 5th module or menu where it opend the brand identity in web ui.. using everything in the final brand identity document" · "you can do things simultanbeously with multiple agents". Name chosen by the studio, open to the owner: **Floodlight**, the project's own concept word (docs/02), the thing that lights every court the same way so the game can go on. The Brand page lays out docs/15 (second edition) as web UI, built by a parallel agent.

### 00:10 · The explainer videos, watched
Owner (21:58): "WATCH THE FOLLOWING VIDEOS". Six films in Downloads, watched frame by frame and transcribed locally; notes in `references/videos/NOTES.md`. What carries over: the two ways to book (a spot in a game, or the whole court split between a team), the Find · Book · Play · Share storyboard for the walkthrough, a notification opening every story, eleven components the library lacks, and the copy lines. The films' light backgrounds do not carry over; the app stays dark.

### 01:30 · "how about arena itself" · 01:35 "yes,"
Owner asked about the app itself after the design-system site. Status given: foundations done, the only screens are the tile C mock-ups, the product screens start in Phase 3. Approved: a second Netlify site for the ARENA app (the phone app's web build at the root, in a phone frame on wide screens), updated at every gate.

### 01:38 · "lets build the aui, for the 2 user groups"
The build of the product UI starts, players and arena owners together, on the phone first. Studio plan: a navigation shell (routes, store, query client) by the lead, then four builders in parallel: the walkthrough (Phase 3), the player core loop P02–P12 (Phase 4), the player's after-booking, social and account screens P13–P27 (Phases 5–6), merchant mode M01–M10 (Phase 7). Each screen is shot at 390 × 844 and critiqued before it counts. Shared brief: `studio/briefs/ui-build-2026-12-19.md`.

### 01:45 · "deploy all in vercel... and when we are done, i want to be able to put the entire project in github, and a beam member can collect it and clone it and continue with consuming apis on their own system without breaking anything" · 01:52 "not vecel... i meant netlify"
Hosting stays on Netlify (two sites). Repo made clonable: README with setup and run, `.env.example` per app, `HANDOFF.md` (every client call → proposed endpoint, where fixtures stand in, how to switch with one variable), CI on every push, the session token sent to a real backend, local-only outreach files ignored, no machine paths in tracked files.

### 01:50 · "the design system site is secondary, the app ui itself is the main thing"
Priority order from now: the app UI first. Floodlight is updated after, when components change. The Brand page build continues in the background.

### 02:10 · "brand identity module design, use this, the code is already in the cloud sessions" (link to the artifact "ARENA brand identity")
Floodlight's Brand page now shows that brand book exactly as published, inside the shell, with its chapters as the app-bar tabs. It replaces the studio's own web-UI version of docs/15. One fix made in our copy: on narrow screens each page stopped 39 px short of the right edge (also true in the published artifact). Deployed 19 Dec 07:24.

### 07:38 · "continue building the app" · 07:45 "build the interfaces one batch after another"
The app is built in batches, one at a time: each batch is reviewed, committed, put on the app site and shown before the next starts. Order: 1 walkthrough (done) · 2 player core P02–P12 · 3 player P13–P27 · 4 merchant mode M01–M10 · 5 the owners' web dashboard W01–W16. The builders for 3–5 were paused with their work on disk and resume in turn.

### 07:57 · "on the homepage plus wherever arena library is.. use endless scroll istead of each arena card sliding on eachother as we scroll" · "also put each arena should have a visible container the color of the card used to show the container very very subtyly"
Done 08:05. Home and Explore's list load arenas page by page as you scroll (8 at a time, from the API's `next` cursor; HANDOFF.md documents `cursor` and `limit`), with no staggered entrance, so cards no longer slide over each other. Each arena card sits in a very quiet container one tone up from the canvas, the photo inset inside it with a matching corner. The map keeps every pin. Saved arenas stays a short list of rows.


### 08:40 to 09:00 · Home's poster shelves, round 2
- 08:40, with twelve photo posters: "use the ones i just attached". The gallery's branded cards are the brand's photo posters (pin, circle, arch, rounded rectangle, the app card on a photo, the bracket, the map, the giant pin), filled with the player's own facts. The line-drawn posters are out.
- 08:41: "the 7pm text is too huge". The folded card's time is a 24 figure.
- 08:50: "the posters on the homepage and gallery should not have supporting text to make the ui breathe and simplicity". Posters show the headline and one pill only.
- 08:52, with KICK-OFF IN 20 MIN in Night and Chalk: "add these ones to the list". It is the card for your next game.
- 08:54: "mix between light mode and dark mode posters". Chalk cards take turns with Night and Black.
- 08:56: another section "showing their activities month after month like apple music", and "both sections should not come after each other". "Month by month" sits after Near Yaba, apart from "Made for you".
- 08:58: "live now section should come before made for you".
- 09:01: "the avatar and its container is too ugly". The player's avatar is a clear, whole face from the owner's own poster photo, in a plain circle at 48, no ring.
- 09:12: "put an outline green toned down around the avatar". The avatar wears a 2 pt ring in green 600 with a 2 pt canvas gap; Signal stays for the live dot only.
- About 09:15, on the KICK-OFF card: "only booked should be in the badge at the top right corner, the location \"Surulere\" etc should be on top of the \"kickoff\" text at the bottom as a support text description in light grey". The pill says Booked (or Live) alone; the area sits above the headline in caption size, the ground's muted grey. Any poster may carry this one grey note.
- About 09:18, on the walkthrough's scenes: "they should all be black (dark mode)". The walkthrough stage is Black, not Night green: streets in the strong line tone, its three cards (the hour, the ticket, the result) on the raised surface. The Explore map keeps Night until the owner says otherwise.
- 09:25, on the black walkthrough map: "tone down the dolor of the lines". Streets use `line.default`, not `line.strong`.
- About 09:31: "yes black" for the Explore map. The Explore map is Black with `line.default` streets. (The arena page's small map and the check-in radar are still Night.)
- About 09:36: "for the OTP page allow user enter random numbers for now". Any six digits sign you in on the demo; the wrong-code state is the `otp_wrong` scenario. (Superseded 22 Dec 2026: codes are gone, see 14:10 and about 16:40.)
- About 09:40, on the Become a merchant header: "add background visuals to this, and use the bright green". The owner's exception to "Signal is never a large background": this hero is Signal, with Black type and the Black one-colour pin. Behind it, top right and clear of the words, a pitch in faint Black lines with three quiet pins. Signal stays off other large grounds.
- About 09:45: "the hero image for arena profle should cover 65% of the screen". The arena page photo is 65 % of the screen height (was ¾ of the width).
- About 09:50: "no way to see the rest of the pictures". The arena photos get previous and next arrows on the web (a mouse can't swipe); phones keep the swipe. The "1 of 3" counter follows any scroll.
- About 09:55: "text broken" (the booking bar's ₦16,500, digits sitting below the ₦). The rolling number now moves each character on its own value; on the web the old entrance left the digits out of line after a slot pick. Money stays on one line.
- 09:54: "the modals are supposed to popup on the phone not the entire webpage screen". On a wide browser every sheet opens inside the phone frame and only the phone dims; a click outside the phone closes it. Phones are unchanged. The arena photo arrows fade as the page scrolls.
- About 09:56: "add tournament menu to the main menu on the homepage". Tournaments is the first row of the Menu's first group, above Your teams; it opens the Tournaments list.
- 10:01: "most buttons accross the user app isnt woeking" (worked on after "resume", about 13:15). Every control on the player side must do something on the web too. Back falls back to a screen (Home, or the list the page came from) when there is no history; Share copies the text and shows "Link copied" where a browser has no share sheet; rows that had no screen yet open a sheet with real content (personal info, payment history, your reviews, help, terms, all reviews). No row may have an empty handler.
- About 13:38: "on the onboarding flow, there should be a last interactive step to collect player preferences.. they can skip it and do it within the app". Sign-up has four steps: phone, code, location, then preferences (sports, how you play, when you play). Nothing is chosen for you; Done stays off until you pick, and "Skip for now" always moves on. In the app, "Your game" in Profile and the Menu reopens the same screen to edit; Profile's sport chips show what you saved.
- About 14:12: "this hompage for merchants is too busy" (the merchant Today with three pitches' lanes). Today leads with what needs the owner, then one row per pitch, then the next three games; the hour-by-hour lanes stay behind "See the full day". The merchant demo is pinned to the showcase evening (5:20 pm) so the fixtures read true.
- About 14:30: "there should be a login screen for general users interface". Players get Log in beside Sign up: the same phone and code (the locked Phase 0 decision; no passwords), no step bar, straight back to where they were. The two screens link to each other; the walkthrough's "I have an account" opens Log in.
- About 14:42: "on my phone, the powered by netlify is showing on the main menu, so i cant see the rest of the nenu and click". The badge is Netlify's free-plan mark; we do not hide it. The app leaves room for it on phones (the bottom safe area grows by its height while it is on the page). A paid Netlify plan removes the badge, and the room with it; that is the owner's call.

## 22 Dec 2026

Work resumed at 09:00 when the weekly usage limit reset (it had paused everything at 19 Dec 14:55).

### Carried from 19 Dec 14:55 · "on general users interface.. add things like standings, player stats, team stats etc for tournaments"
Every tournament now has a Stats screen with three views: Table (the standings, your team's row stepped up in tone), Players (a ranked list by Goals or Points, Assists, Clean sheets for football, Player of the match; ties share a rank; "· You" after the signed-in player) and Teams (position, record, five form dots; tap a team for its sheet: captain, standings line, played, goals or sets, form, squad). The tournament screen shows the top three scorers with an "All stats" row; Your tournaments gets a Stats tab with your team's line and your own numbers; Profile gets a Tournaments row. Pairs sports (padel, tennis) have no player metrics, so they show Teams only; a tournament with no games yet says "Stats appear once the games start". Numbers are mock data until the API lands. Live 22 Dec 11:36 (ae989f9).

### 11:18 · "spawn multiple agent"
Agents run in parallel wherever their files do not collide, one writer per area: the merchant web build (batch 5a), a first-load performance pass on the phone app, and a read-only QA audit of the live app started together; the tournament stats were built directly in the main session.

### 11:19 · "On the general user's interface, add the tournament as a icon on the main menu"
Tournaments is the second round icon in the Menu's quick row (trophy), after Book. The Tournaments list row (added 19 Dec 09:56) and the "Join a game" icon were removed so the row stays at four and nothing is listed twice.

### 11:21 · "also uuse ollamma on my system"
Local Ollama models (qwen2.5:14b, qwen2.5-coder:14b, qwen3:14b, gemma3:12b) take every bounded task they can: copy reviews against the voice rules, first drafts of brain and critique notes, fixture data, summaries. Used from this pass on (the stats copy review found the plural and "Sets" label fixes; the design note below started as its draft) and written into every new agent brief. Earlier rule, same intent: 14 to 15 Dec in the memory notes.

### About 11:55 · First load on a phone (from the "spawn multiple agent" pass)
The live app showed nothing for a long time on a first visit. It now shows the Live Pin on Black within a second and fades into the app; fonts and the first screen's code download in parallel, and hashed files stay cached. Measured on a throttled phone profile: blank 21 s became the pin at 0.7 s; Home 23.3 s became 19.6 s. No lazy loading was added (routes were already split). Live 22 Dec 11:58 (ce5f177).

### 12:00 · "emove it from here .. add it to the bottom nav main menu"
Tournaments is a tab: the bottom bar has five tabs now (Home · Explore · Tournaments · Bookings · Live), Tournaments in the middle, its list the tab's root. This reopens the locked "four tabs" decision at the owner's word. The trophy that went on Home's top bar at 11:58 ("you havent added tournament menu to the homepage main menu") came off again; Home's top bar is bell and menu. Live in the next deploy (fda4b47, 12:02).

### 12:02 to 12:32 · Merchant Today's stats
- 12:02, "the stats section … should have a better layout using actuall stats cards, and can be expanded to see other stats and colapsed and you see the most important 1 or 2 stats". One lead card shows the day's takings; "More stats" opens four more (To collect · Hours booked · This week · Pending payout) and the choice is remembered.
- 12:15, "the stats still looks ugly, and the color is also not interesting". The six equal green-tinted boxes went. The lead card got a strip of the day's open hours (booked hours in Pitch, the Signal dot on the hour now). It was Chalk at first.
- 12:20, "the section should be dark mode and infused with background pattern", and 12:21, "the entire stats section should be black also". The card turned dark with court lines behind it, and the green band behind the stats went: **the Dugout green now stays only on the header row** (arena pill and +). This is the owner's override of the Dugout chrome for this section only.
- 12:26, "The background of the arena card is too loud both in terms of color and simplicity.. also there should be a devider beteren the stats section and needs you section". Stripes and the full pitch went; one faint centre circle and halfway line in the divider grey remain. A divider separates the stats from Needs you. (cdaf57f, 12:32)

### 12:03 · "The need you section each action should be in a card"
Each Needs you item (a late player, money to collect) is its own card: a title, one short line, its buttons. Still swipeable. (57d78df)

### About 12:06 · "for the open tournament each tournament should have an image within the card, icon, title and one badge at the top, image in the middle, and other details after the image"
Tournament card, top to bottom: the sport tile, the title with one badge under it (Open · Few spots · Full · Live · Finished; under the title so long names don't cut), the arena's photo at 16:9, then dates, fee and spots. (57d78df)

### About 12:06 · "always update the design system as we add new components"
Standing rule. Every new or changed component goes into Floodlight the same day: its section in the phone kit (`apps/mobile/src/dev/KitchenSink.tsx`, which Floodlight shows), its page on the site where it has one, then a rebuild and redeploy. Written into CLAUDE.md's working rules.

### 12:18 · "Your turnaments layout should be netter and more interesting arcodion layout"
"Your tournaments" on the Tournaments tab is an accordion. Folded: a card with two tucked edges behind it (a stack) shows the one thing that matters now (the live score, your next game, your place, or a trophy when it's over) with your form dots. Opened: one row per tournament, each opening that tournament. New kit part: `StackedCard` and `StackHeader`. (cdaf57f)

### 12:22 · "the add arena flow on web should be categorized into steps instead of endless scroll"
With the owner's "Add awardee" example: a steps rail on the left (each step a name and one short line), the current step's form in a panel on the right, Back and Continue. The merchant web Add arena form (W03) is being built that way by the batch 5b arena-form agent.

### 11:52 · "we have too much links for general users mobile app... delete the rest and consolidate into omne link … create a page like the one i attched … upon click the link should open in a new tab.. designed with arena worldclass branding"
One site, one link per audience. The root of arena-design-system.netlify.app is a hub ("Pick your side"), after the owner's scholarship example (title, one line, a card per audience with a two-tone foot). Players → /phone/home, arena owners on the phone → /phone/today, arena owners on the web → /m/; each card opens a new tab. Floodlight keeps /design-system/ (a quiet link at the foot of the hub). The old app site, arena-app-fae7, is not deleted: every path on it redirects to the same path under /phone, so links already shared keep working. Deleting it waits for the owner's word. (0b997f2)

### 12:46 · "add 2 more cards for website and coming soon page .. and one empty card to balance the layout" · 12:48 "stick with the size of the current cards"
The hub gets a second row at the same card size: the website (spec PW3, never built until now; it lives at /website/ because / is the hub) and a coming-soon page (new: the page before launch, with a phone-number waitlist, demo only), then one empty card for balance. A builder agent makes both pages; the hub cards go live with them. The old app site arena-app-fae7 now redirects every path to the same path under /phone (12:50).

### 12:56 · "delete old arena app site"
arena-app-fae7.netlify.app is deleted on Netlify (12:56; Netlify answered 204, the address now returns 404). Links to it no longer work; the one link for players is arena-design-system.netlify.app/phone/home. The scripts that built and redirected it are gone; the phone app's splash and preloads live on in `scripts/app-shell.mjs`. The web dashboard's "Open the app" now goes to /phone/today on the same site.

### 12:56 · "also general users can create and manage their own mini tournaments.. usecases includes coleagues in a workplace, group of friends, schools or colleges etc"
Players can start and run a small tournament of their own. Defaults (until the owner says otherwise): a four-step start (who's playing: Workplace · Friends · School · College · Other, and a name; sport and format: League or Knockout, 3 to 16 teams; where and when: an ARENA arena or "decide later"; joining: invite only by default, free by default or a fee per team through ARENA), then an invite link for WhatsApp. The organiser adds teams, starts it (fixtures from a round robin or a knockout bracket), enters scores and the table follows; ending or cancelling asks first. Specs P28 and P29 in docs/screens/player.md. Being built from 13:02.


### About 13:10 · the team meeting notes (Google Doc, two meetings, 20 Dec) · about 13:12 "do all the action items"
Done by the lead:
- **Logo gap.** The lockup gap went from the book's 0.56 C to **0.36 C** from the dot to the A, after comparing five options (0.56 · 0.44 · 0.36 · 0.28 · 0.2 C) at 64 and 28 px. Anything tighter crowds the dot into the A at header size. `LOCKUP.gapC` is shared, so web, native and the splash follow.
- **Icon rules.** They're in `packages/icons/README.md`. The repo has no GitHub remote yet, so they're ready to push once one exists.
- **Welcome options.** The welcome now offers **"Sign up"** and **"Continue as a guest"**. A guest browses Home, and sign-up comes when they book. Log in stays one tap away on Sign up.

Done by builders:
- **Empty states.** Every screen that can be empty has one, using five shared drawings (24 cases on the phone, 18 on the web).
- **Bracket.** The web dashboard's bracket can be expanded and shared.

Still building: notifications (research and designs), the sponsored format, and the phone's bracket.

Noted with no change: the brand line is now "Find, book, play and share". Three topics were discussed, and each keeps the current choice until the owner decides:
- a 300 ms motion maximum (ours stays at 150 · 250 · 400)
- more search filters
- more sign-in methods (phone + code stays)

### 13:11 · "this flow should start from the very begining, fresh user, walkthrough screen then onboarding flow" (on the hub's Players card)
The Players card opens `/phone/?fresh=1`. That clears every saved `arena.*` key once, before anything reads it: an inline script in the exported page (`scripts/app-shell.mjs`), and `store.ts` on the dev server. The address then drops `?fresh`, so a reload mid-flow keeps the user's progress. The card's picture is now the walkthrough's first scene. The owner cards will do the same once the owner start exists.

### 13:14 · "on the arena merchant mobile UI, make the calender a beautifully designed accordion, make the calender arcodion come immediately after needs you"
On merchant Today, the calendar sits right after Needs you, as a fold.
- **Folded:** "Calendar", one line ("13 hours booked · next at 6 pm"), and a thin strip per pitch across the day.
- **Opened:** the lanes, as before.
- **The strip uses one tone for every booking** and a thinner bar for a held hour, because status is never colour alone. The symbols and words stay in the lanes.
- The fold stays as the owner left it, like the stats.

### 13:16 · "also the merchant onboarding flow for both mobile and web is no where to be found, also i cant fint add arena in merchant mobile ??"
What I found:
- **Phone:** the owner's sign-up existed (P27, then M02's four steps, then M03), but it was reachable only from the player Menu. The hub's owner card skipped it by opening Today.
- **Web:** the dashboard had no sign-up.
- **Phone:** there was no way to add an arena.

Two builders are on it:
- **Phone:**
  - The owner start runs P27 → sign up or log in → business → NIN → ID photo → your first arena → in review → Today.
  - Add arena is in steps, like the web, and opens from Today's ＋, More's "Your arenas" and the arena chooser.
  - A new owner's Today shows their own arena in review, not someone else's day.
- **Web:** the owner start lives at `/m/start/`, a focused page without the sidebar. When it finishes, Overview shows the setup list with real progress, and a new arena appears as "In review".
- **Hub:** the owner cards will open these starts.

### About 13:33 · "arena owners doesnt need initiator and authorizer.. so creating arena or anyother form doesnt require sending for review"
No maker-checker for owners. Nothing an owner creates or submits waits for ARENA:
- A new arena is live as soon as it's published.
- A tournament publishes at once, verified owner or not.
- The NIN is checked with NIMC on the spot, so the sign-up ends verified, or with a fix to make right there. There is no "We're reviewing your details" wait.

This replaces the brief's "Unverified owners need admin approval" and drops the admin queues A03 and A04 (admin keeps suspend). It is now a locked decision in CLAUDE.md.

What it changes:
- **The Verified badge** no longer gets anyone past a review. Its benefit is the Verified label on the arena and its tournaments. The owner may want to say what else it gives.
- **The owner's approval of teams** registering for their own tournament stays. That is the owner's choice, not ARENA reviewing the owner.

Applied by three builders: the phone owner start and Add arena; the web owner start and the arena form; the web tournaments (W08/W09) and badge (W13).

## 22 Dec 2026, 13:41 to 13:50: the bracket, read whole, after two posters
- 13:41, on the expanded results of a league (Matchday 2 cut off at the right): "this expanded view is supposed to show the entire thing at a glance".
- About 13:50, two posters: WNBA Playoffs '24 and the Davis Cup Final 8, Bologna 2025, with "tournament bracket reference for arena tournaments".
- Approved direction: the bracket is a tree read left to right, an elbow joining each pair to the game its winners meet in, each round's name stepping down with its column, the trophy under the final. The expanded view fits the phone's width: no sideways scroll. A league's expanded view is every matchday's results, one line a game.
- 13:42, also: "remove the \"Scenerio\" badges from all UI" (done) and "delete the public site for now" (asked: the website page only; done, the hub is two rows of two).

## 22 Dec 2026, 14:10 to 14:21: every account uses a password; Apple, Google and the social networks
- 14:10: "sign up flows for both users should have different options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP".
- About 14:21: "continue, social media (fb, x, IG, Tiktok)".
- Approved: players and owners, on the phone and the web, get the same ways in. A phone number with a password is the primary action. Apple and Google follow as full-width buttons. Then one row of round buttons: Facebook, X, Instagram, TikTok. No codes anywhere: a forgotten password is reset by a texted link.
- **This replaces the Phase 0 decision "Player accounts are phone + OTP only… No password"** (the Phase 0 gate answers, 18 Dec, above) and the 19 Dec log-in "same phone and code".
- Assumptions to confirm: people who sign in with Apple, Google or a social network use that company's password and don't make a separate ARENA one. Instagram's own sign-in API serves business and creator accounts since Meta closed its personal-account API (Dec 2024), so the backend team should confirm Instagram before launch.
- The marks are each company's own (Simple Icons, CC0, for the four social ones), in one colour except Google's G.

## 22 Dec 2026, about 14:13 to 14:35: the awards are solid 3D objects, a shape and design per category
- About 14:13, with three Apple Fitness award screenshots (`references/badges-2026-12-22/`): "badges reference... blend whatever badges has been designed with this".
- About 14:15: "the badges / award should be 3d solid award rendered... use the 3d renderer i used in redington hospital website in prodoktiv previews".
- About 14:16: "i want the award to be solid awrd not meshes".
- About 14:18: "if the tool cant work.. look for skills on github, or engines on github or hugging face to do the job and render high quality awards 3d".
- Approved direction: solid, polished awards rendered to images. A silver rim, an enamel face whose colour comes from a playing surface (pitch green, clay, hardcourt blue, parquet amber, pool aqua; never purple, pink or red), a metal numeral, ARENA's lit dot and three court lines. One shape per family. Locked badges are the same object as a dim, unpainted cast. Rendered with the Reddington engine's studio lighting (no slice lines, no glass, nothing mesh-like). If that can't reach the quality: three.js PBR, then Blender Cycles if it's already installed, then GitHub and Hugging Face, open licences only.
- About 14:35: "just like apple awards categrory reference, each award category should have different shape and different design". Every category has its own silhouette and its own design (motif, composition, material accents), tied together by one rim metal, one light and the medal colours. Proposed mapping: games, a hexagon with GAMES engraved on the bevel; habits, an upright capsule with lane lines; explore, the Live Pin with a street relief; squad, a shield with the dot and court lines; tournaments, a round medal on a ribbon tab with bracket elbows; accolades, a rosette with the glyph raised.

- Built the same day by the gamification build: the cabinet takes the reference's layout (a title per family, three across in a raised panel, names under each, the shelf of three with See all) and shows each render through `medalArt()`, falling back to the flat drawing until the renders land. The unlock moment turns the medal in once. No medal tokens were added.

## 22 Dec 2026, about 14:31 and 14:33: the week in Past games; the player card redone
- About 14:31, with a shot of the This week card and the Trophy cabinet: "these stats should also be part of the history module". Read as Bookings → Past games: the week card and the trophy shelf sit above the list, and stay where they are too.
  Built the same day: Past opens with the week card, then the trophy shelf (only once a badge is earned), then "Past games" over the list. Loading shows both skeletons; a new player keeps the empty state under the week at zero.
- About 14:33, on the player card shot: "this player card layout is too ugly and boring". Direction: the matchday poster you carry. A collectible portrait card with a sense of thickness and a finish per level tier, a full-bleed photo, the rating large, the name in display capitals, three headline stats, a flip to the back for the rest, and a tilt with a light sheen. ARENA's poster language, never a FIFA-style card.
  Built the same day: a portrait card with a finish per tier (New Black, Rookie graphite, Regular Night, First team with a Pitch floodlight, Star player brushed silver, Legend black with Signal at the edges), the player as a cut-out standing on the card's material over court lines (a photo without one runs full bleed, the rating on a cut of the card), the rating 56 with the tier word and the sport's icon, the name in display capitals, three numbers; the back with all six, the form, the three best awards, the favourite arena and the best streak. A tap or the turn button flips it, a drag tilts it, reduce motion crossfades; Share opens the share sheet with the card's front. Studio calls, open to the owner: 5:7 grows to about 1.46 so the back's three awards fit; the demo player's card photo is cut from brand poster 06, since the 256 px avatar can't run full bleed. design.md, "The player card, redone".

## 22 Dec 2026, about 14:36: every share carries its design
- "also apply everywhere: whenever user, merchants etc share anything from arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)".
- Approved approach: one designed share card per kind, built from the same components the app shows. Two sizes: a 1200×630 link preview and a 1080×1920 story. The site build renders them with Playwright; a public page per shared item sets og:image so WhatsApp, X and iMessage previews show the card. The share sheet shows what will be sent before it goes. In production the backend renders cards for items made after a build (GET /s/:kind/:id and its og.png). A standing rule in CLAUDE.md.

## 22 Dec 2026, about 14:49: the awards are simple: shape, colour, outline, icon
- Owner, on the render agent's first sheet (seven medals with stacked layers, engraved court and lane lines, numerals, a lit dot, a ribbon loop, a beaded rosette): "the awards are too complex: only the icon in the middle, the container and the color and outline... strip of anything ellse. simplicity is the ultimate sophictication".
- So every award is exactly four things: the category's solid container shape, one flat face colour by tier, one bevelled outline, one centred icon from the brand set. Nothing engraved, no text or numerals, no lit dot, no ribbon, no rosette beads. The silhouettes stay distinct and plain: games a hexagon, habits a capsule, explore the Live Pin outline, squad a shield, tournaments a circle, accolades a rounded square. The medium stays: solid 3D with studio lighting; locked is the dim unpainted cast.

## 22 Dec 2026, 14:45: a referral screen on both interfaces
- Owner: "add a referal screen to both interfaces". Built for players (the phone) and for arena owners (the phone's owner mode and the web dashboard).
- The programme rules are not in the brief, so these are the studio's defaults, to confirm with the owner: a player's friend who signs up with their code gets ₦1,000 off their first paid game, and the player gets ₦1,000 credit when that game is played (not at sign-up), taken off the next booking at checkout; an owner who refers another owner gives them a month with no ARENA fee, and earns a fee-free month when the new arena's first booking lands. One code per new account.
- The invite goes out as its designed card (the 14:36 rule), never a bare link; the screen shows the code, three figures (invited · played · earned), who joined and what each is worth, and a place to enter a code for a player who has none.

## 23 Dec 2026, about 01:57: referral history on every refer screen
- Owner: "show referal history in the refer screens". Built on the player's Invite and the owner's Referrals on the phone and the owner's Referrals on the web: who was invited, where each one stands (invited · joined · booked or arena live · earned · expired), the date, and the reward.
- Studio calls, to confirm with the owner: an invite nobody uses expires after 30 days (the terms say so); the middle figure became Pending (invited, joined or booked) in place of Played or Arenas live, because earned was already shown; an owner's reward shows as free days ("30 free days"), not naira, because the programme gives owners a free month, not money; Remind is offered only on an invite nobody has used and re-shares the invite card; "No one yet" has no second Share button because the one in the bar (phone) or the code panel (web) is the invite action.
- **"ok" (owner, 23 Dec 2026, 02:23)** to the referral history's four studio defaults: an invite lasts 30 days, Pending is the middle figure, an owner's reward shows as free days, and no second Share button when no one is invited yet.

## 22 Dec 2026, about 14:51: the awards' finish is ARENA's own, not Apple's
- Owner: "i dont know how you want to do it, but dont make it look too much like apple awards, in terms of the fihisning, so that people dont easily remeber the apple awards when they see it".
- So the Apple signature goes: no chrome bezel, no glossy candy enamel, no bright specular highlights. The studio's answer is a floodlit matte cast: a thick solid slab of one brand colour with a satin, ceramic-like surface, the outline a band of the same material in a darker or lighter tone, the icon cut cleanly into the face, lit by one cool floodlight from high above on a Night ground, as a pitch at night. The shapes per category (14:35) and the four-part rule (14:49) stand.

## 22 Dec 2026, about 14:54: Google before Apple; phone or email in the one field
- Owner: "for signups, google before apple.. also for the phone input user should be able to switch between the phone or to email within the input".
- So on every chooser Google is first, Apple second, then Facebook · X · Instagram · TikTok, then the phone row. The number field holds a small Phone · Email switch at its trailing edge: the label, keyboard and check follow it, typing an @ in phone mode switches to email by itself, and an email with a password signs up, logs in and resets the password everywhere a phone number does (the reset link is emailed instead of texted). The API's sign-up, log-in and reset take a phone number or an email address (`SignInId` in `packages/api`).

## 22 Dec 2026, about 14:58: every award in a brand colour, one per category
- Owner: "for arena, all the badges should be in our brand colors, each categroy per shape and brand color".
- So the tier palette (orange, blue, gold) goes. Each category has one shape and one brand colour: games a hexagon in Pitch, habits a capsule in Mint, explore the Live Pin outline in Chalk, squad a shield in Night, tournaments a circle in Signal, accolades a rounded square in Stone. The icon is Chalk on the dark faces and Black on the light ones. A tier shows only in the outline band, a lighter step of the same colour family. Locked stays the dim cast.

## 22 Dec 2026, 15:07: the awards' direction approved; more depth
- Owner, on the sheet of six shapes in brand colours (flat matte faces, floodlit): "nice... but give it more depth". So the shapes, the colours per category, the four-part rule and the matte finish are approved; the objects get thickness: a slab about twice as thick, seen at a slight tilt so the side wall shows, the face a step below the rim with a soft shadow inside the rim, the icon and numerals carved deeper, a stronger key light with a gradient down the walls and a longer soft contact shadow. Still no chrome or gloss.
- The studio's call, open to the owner: count milestones in one family (10 · 25 · 50 · 100 games) carry the number in Sora ExtraBold as their centre glyph instead of the family icon, so four medals in a row are told apart.

## 22 Dec 2026, 15:11: depth is detail, not shadow
- Owner, on the thicker, heavily shaded games medal: "wheen i say depth i dont mean shadows.. i mean the details in each award.. the shadows shouldnt be too much so it doent look weird or too much".
- So shading goes back to the first look (straight-on, a light contact shadow, no dark rim shadow) and the richness moves into the object: a two-step rim profile with a hairline inner ring and a finely reeded edge on the top tier, the icon as a raised inlay with its complete glyph detail, a fine matte grain and a gentle dome on the face. Still four parts, still matte, still brand colours per category.

## 22 Dec 2026, 15:12: the awards' visual rules
- Owner: "award: visual rules... focal point, supporting element, element of surprise, balance heierchy etc, and finishing touches".
- The rules, as the studio reads them, inside the four parts: **focal point**, the icon or numeral, largest and highest-contrast, at the optical centre, 45–50% of the face; **supporting elements** in descending weight: the rim band, the hairline inner ring, the tier mark on the edge; **element of surprise**, one per category and small, always the lit Signal dot or a Signal line, so the surprise is the brand (games: the pitch's centre spot; habits: the calendar's tick; explore: the pin's dot where the logo has it; squad: the lead figure's head; tournaments: the trophy node as a Chalk inlay on the Signal face; accolades: a Signal line under the star); **balance and hierarchy**: equal margins, one band width across the set, one dominant colour and two tones at most beside the accent; **finishing touches**: the satin edge highlight, the fine matte grain, crisp bevels, the hairline ring, a light short shadow. These rules go into docs/brain/design.md's awards section when the renders land.

## 22 Dec 2026, 15:14: the surprise need not be the brand
- Owner: "ok, the surprise doest always have to come from the brand itself". So the Signal dot is one option among several. Each category's surprise is one small deliberate detail a player notices on the second look, from brand, craft or play: a cut-through (the pitch's centre circle open to the canvas), breaking the frame (the calendar's tick past its frame; the bracket's final line running over the rim), an overlap (a squad figure crossing the hairline ring), the brand (the pin's lit dot), or a finish contrast (the one satin-polished star against the matte face). Never more than one, never a fifth part.

## 22 Dec 2026, about 15:25: the awards rendered
- Built to the owner's lines from 14:13 to 15:35 (above): all 23 awards, earned and locked, at three sizes, in `apps/mobile/assets/medals/`, served by `medalArt()`. Details in design.md, "The awards in 3D"; shots in `studio/shots/awards-2026-12-22/`.
- The render agent's calls, open to the owner: the capsule's icon takes 62% of its narrow face so it weighs as much as the others · the floodlight's surprise is its beam running out of the lamp · the pitch's corner arcs are left out (they merge at the brand stroke) · "25" has no closed counter, so it has no cut-through · the reeding is coarser at the small sizes so it never shimmers.

## 22 Dec 2026, about 14:36: every share carries its design
- Owner: "also apply everywhere: whenever user, merchants etc share anything from arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)".
- So nothing leaves ARENA as bare text: an arena, a booked game, a team or tournament invite, a bracket or results, an award, the player card, a payment link, a referral invite and a post each go out as a designed card drawn from the app's own components, as an image where one can be sent, and as a link whose preview (og and twitter tags) is the same card. Built 22 Dec: details in design.md, "Sharing: every share carries its card".
- The studio's calls, open to the owner: the link preview is 1200 × 630 and the story 1080 × 1920; the demo's cards are drawn at build time from the phone app (production renders them on request, HANDOFF §3); nothing private goes on a public card (no booking code, phone number, payer's name or distance); a thing made after the build shows its kind's card until its own exists; the owner's invite headline is GET BOOKED ON ARENA (fits two lines and every sport).

## 22 Dec 2026, 15:41: the month's challenge medal
- The gamification agent flagged that the monthly challenge card still drew a flat "DEC" disc beside the 3D awards. The render agent closed it with twelve month medals (`month_jan` to `month_dec`, cell size), served by `monthArt()`.
- The render agent's call, open to the owner: the month medal is a **games award, not a seventh category**. The challenge is about playing games, so it takes the games hexagon in Pitch, with the month's letters cut in like the counts, in the chalk band the card already used. If the owner wants the challenge to be its own category, Black is the one brand colour left and it would need its own shape.

## 22 Dec 2026, about 15:46: no gradients anywhere; the player card again
- Owner: "remove gradient layout on the player card.. no gradient layout anywhere please" and "and still the player card now even looks uglier" (on the redone card of 14:33, seen with its graded green ground and the floodlight behind the player).
- Rule, whole product: no gradient of any kind, on any surface, in any medium: no graded grounds, no glows, no fades of a photo into its ground, no scrims over photos, no fading masks on the web, no sheen. Depth comes from solid tone steps (the surfaces stepping up), from a hairline, from the photo itself. Text over a photo sits on a solid surface. Striped (hatched) fills for blocked slots stay: they are stripes, not a gradient.
- About 15:52, with the First team card of 14:33 open: "This player card makes sense". So the layout stands (rating and tier top left, the player large on the right, the name in display capitals, the area and year, three numbers, the pin) and only the gradients go: the graded ground becomes two solid tones per tier, the ground the player stands on and a darker panel that carries the words, the player standing behind the panel instead of fading into the ground; the floodlight glow, the photo fade and the sheen are removed; the edge is one even hairline, doubled on Legend as the medals' top tier has its reeded rim. Done the same hour: design.md, "The player card, redone", the flat note.
- Applied across the product by about 16:20: the home photo cards and the sponsored stage put their words under the photo, or on an inset Night panel where the picture fills the frame; the web slot lane lost its fade mask; `PhotoScrim` is gone (design.md, "No gradient anywhere"). Studio calls, open to the owner: the sponsored square keeps its 1:1 photo with the offer on an inset Night panel so it stays the height of the arena card beside it; the tall cards went from 3:4 to 2:3 so a shelf stays level with the words under the photo; the Phase 1 studio tiles (not on the site) keep their old scrims as archive.

## 22 Dec 2026, about 16:40: the last of the codes removed
- Follows the owner's 14:10 rule ("all uses passeword .. no OTP") and the 13:33 rule (nothing an owner submits waits for review). Out of the tree (606e0f0): the deprecated sendOtp and verifyOtp calls and their routes, the otp_wrong error and scenario, the code field on the phone and the web with its kit rows and copy ("We'll text you a 6-digit code", "Enter the code", "Send a new code"), the merchant_pending scenario and the pending verification state ("We're reviewing your details"). The chooser's button says "Continue with phone or email" now (the field took an email already, since 14:54).
- Found on the way: in Floodlight the secondary button's fill is the same token as `surface.raised`, so a secondary button inside a raised row has no shape. The web owner start's "Couldn't reach NIMC · Try again" row is flat now, like the badge's NIN check (W13). Studio call, recorded in design.md.
- The web kit's "pending" banner demo said a NIN was being checked (a review wait that no longer exists); it shows the offline-queue line bookings really use.
- Live 16:36 (the deploy before it, with the flat card, the no-gradient sweep and the share system, went out at 16:28 from 7c278d4).

## 22 Dec 2026, 19:02 to 19:03: four studio calls confirmed; Netlify's paid plan dropped; GitHub at the end
- Owner, on the list of open calls: "continue with these" (the referral programme rules, the four renderer calls on the awards, the Legend card's double hairline, the sponsored square's inset panel and the 2:3 tall cards). All four stand as decided:
  - Referral rules: a friend's first paid game is ₦1,000 off and the player gets ₦1,000 credit when that game is played, off the next booking by itself; a referred owner pays no ARENA fee for a month and the referrer earns a free month when the new arena's first booking lands; one code per new account; codes are the first name or the business's first word in capitals plus three digits (TOBI284, LEGENDS284).
  - The awards: the capsule's icon at 62% of its face, the floodlight's beam as its surprise, no corner arcs on the pitch glyph, no cut-through on the 25 (it has no zero).
  - The player card: Legend wears a double Chalk hairline, never a Signal rim.
  - Photos: the sponsored square keeps its 1:1 picture with the offer on an inset Night panel; tall cards are 2:3.
- "forget about neetlify": the paid plan is off the table. The free plan's badge stays on published pages and the app keeps leaving room for it (BadgeRoom); deploys carry on on the one site.
- "and we will do github when done with the projejct": the push waits until the project is done; the repo stays GitHub-ready.

## 22 Dec 2026, 19:10 to 19:17: Phase 11, the Admin console, the hub, the handover PDF, Ollama
- 19:10: "run phase 11 pass". The master prompt's polish-and-proof phase: motion, copy, accessibility and performance passes, a final critique of every screen, HANDOFF.md, then the final gate. Six read-only auditors started at once (motion, copy, accessibility, performance, a critic for the phone, a critic for the web); fixes follow their reports.
- About 19:11: "do this: … Phase 9, the Admin console, was never built …". Build it: A01 team sign-in (Google Workspace SSO only), A02 overview, A05 moderation, A06 strike disputes, A07 Paystack reconciliation, A08 people, A09 reports; A03 and A04 stay dropped (no review for owners). Dark only, laptop-first, keyboard-first (⌘K, j/k, enter, a/r/e, x, ?), on the same design system as the owner's dashboard; a builder started 19:15.
- About 19:13, on the hub: "add admin portal to this and an empty card for the website... 3 card on a row". The hub becomes two rows of three: Players · Arena owners (phone) · Arena owners (web) / ARENA team (Admin portal) · Website (an empty card, "Coming later.", not a link) · Coming soon.
- About 19:17: "also when done with everything.. put the handover in a PDF.. everything you already have in the havndover doc, plus steps to clone to their own git hub, and then enter their claude code and load the project from there and start consuming APIs and plugging in the APIs into the app prototype … how the project is broken down... also the master prompt that started the whole project and Arena Studio kit that was used to start the project". A designed handover PDF closes the project, after the Admin build and the Phase 11 fixes.
- About 19:17: "use ollamma to do some tasks like writing, proffreading, QA etc". The standing rule is widened from reading and drafting to writing, proofreading and bounded QA, wherever a local model can do the work; the copy pass and the handover PDF use it.
- 19:32, on the handover PDF's draft: "the dev doesnt need the master prompt, since the prototype we have built is the outcome of the master prompt.. the master prompt is just added to the project so that they can know how to create studio level products from scratch bythemselves, without the UI looking like AI slop". So the master prompt and the kit are a guide to the method, not a step: they sit after the work parts, under "Build the next product the same way".

## 22 Dec 2026, 19:45 to 23:55: the handover's first tasks, the team's Netlify link, token use

- 19:45: "add to the arena handover PDF new things they might want to staert with when they finally able to run it on claude code... is to create light mode for players, create light mode for merchants mobile etc". Done as Part 5, "What to build first in Claude Code": light mode as the first new work (the theme switch, players, owners on the phone, the web dashboard and the admin console, Floodlight in both themes), each with a prompt to paste, then the known gaps. The team's first commit updates the "Dark-mode product" line in CLAUDE.md. Left for the owner: do share cards follow the sharer's theme or stay in Floodlight (the studio suggests Floodlight)?
- 19:45: "also add how they can always push t netlify.. using my own netlify account... so everyone in the team has a uniform link they can always test with which i already created, but they can always update as the latest builds are published there". Done as Part 4 and `.github/workflows/deploy.yml`: GitHub Actions builds and publishes https://arena-design-system.netlify.app on every merge to main, with the owner's Netlify personal access token in the repository secret `NETLIFY_AUTH_TOKEN` (the workflow skips until the secret exists); `scripts/deploy-netlify.mjs` also reads the token from that variable now. The laptop route stays (a token in an env file outside the repo). The owner does the one-time setup: make the token, add the secret.
- The handover's order: 1 how it is put together, 2 GitHub, 3 Claude Code, 4 the team's Netlify link, 5 what to build first, 6 the APIs, 7 the contract, 8 the method, then Appendices A (the master prompt) and B (the kit).
- 23:55: "you are burning through tokens too fast.. optimize token usage". The phone and web critics were stopped; the accessibility and performance audits wrote up from the data they had; only the Admin build kept running. From now on: one or two Claude agents at a time, no screenshot-heavy rounds unless the owner asks, local models first.

## 23 Dec 2026, 00:09 to 00:45: go-ahead, the Admin console, the Phase 11 fixes, push notifications

- 00:09: "go ahead.. and publish when done, and update the handover doc". Done: the Admin console (Phase 9) and the Phase 11 fixes committed (ac97fa9) and published 00:28; the push prototype (c77d3bc) published 00:42; the handover updated and the final PDF rebuilt.
- Admin console calls the builder made, kept: no top bar (search and shortcuts live in the rail); Moderation and Disputes show the case beside the list instead of drawers (secondary buttons stay off raised rows); every decision stamped with who and when, with Undo; decisions fail offline because they must reach the server. In the Admin console "Review" (moderation) and "Pending" (payments) stay: the copy patch's "Check" and "On its way" are owner words.
- The owner's arenas table on the web folds the area under the arena name and drops the Area column, so it fits at 1280 px (the page is already scoped to one venue).
- 00:26: "this page is supposed to be a 3 card per row.. add the push notification prototype to the last card". Read as: the empty placeholder card becomes the push notification prototype, last; Coming soon moves up. Built at /push: players' five alert types (the Profile switches; offers off by default) and owners' five (new booking, cancellation with the exact refund, payout, players checked in, new review), each opening its screen in the phone app; one alert per event; quiet from 10 pm to 7 am unless the game is within the hour.
- Still the studio's suggestion, not the owner's choice: share cards stay in Floodlight when light mode comes (handover Part 5).

## 23 Dec 2026, 00:50 to 01:05: the website, a sponsored section, the hub's third row, a scroll cue
- About 00:50, owner: "act as a worldclass design studio, i want to create arena website.. a comming soon page to harvest email and add them to wait list … then an official website.. the website should have loader screens … pages for each user groups … a menu page beautiful visual layout, instead of menu on top nav, beautiful big logo at the footer animated … text reveal … also add a help/guide page with guies … categorized by user group", with 46 Framer sites and 10 coming-soon pages as inspiration, and the experiment site arena-theta-plum.vercel.app. Then "spawn multiple agents for the website and coming soon design" and, at 00:54, "spawn multiple agents".
  - Studio calls: the inspirations give patterns (motion, layout, hover, text reveal), rebuilt in ARENA's own code and brand; none of their code, images, fonts or text, and the no-gradient rule holds. The website lives at /website/ on the same Netlify link (/ is the hub), with pages for players, arena owners, tournaments and about, a help centre by user group, and a privacy page. The waitlist takes an email (with an optional "I play" or "I own an arena") through Netlify Forms, which needs form detection switched on for the site; it never shows a success it didn't get.
  - Order of work: research and direction, the content and the coming-soon page in parallel (agents started 00:53), then the website shell and pages, then the help centre.
- 00:54, owner: "add a sponsored section just like the top rated section, the sponsored should have its own unique animation.. let it come after made for you" (with a shot of Top rated near you). Studio call: the same full-width card as Top rated, always labelled, after Made for you; its motion is a pitch-side board, where sponsored arenas turn in one slot the way stadium perimeter boards do. It pauses when touched, stops after one cycle and is swipe-only with reduced motion. An arena in this section is not also the paid card in Near you.
- 00:54, owner: "add one more row to this: https://arena-design-system.netlify.app website card should come before coming soon page, the last 2 empty cards one should contain the design system and the last one should be left empty for now". The hub becomes three rows of three, ending Push notifications · Design system · an empty card; the Website card comes back before Coming soon and is not a link until the website ships.
- 01:04, owner: "add an indicator that shows that you can scroll: https://arena-design-system.netlify.app". Built as `ScrollCue` (ui-web): a "Scroll" pill in the control glass at the foot of the window while more waits below, gone once the page moves; on the hub and in the kit.
- About 01:06, owner, with a shot of the hub's Coming soon card: "replace this card with the new coming soon when done". The card's picture is reshot from the new page when it lands.

## 23 Dec 2026, 01:10 to 01:23: the API list, the map, the coming-soon redesign, ID and photo, teams, sign-up order
- 01:10, owner: "add a list of needed apis categorized by user group to the handover document.. and data endpoints needed and reupdate the document and replace the one in downloads folder". A new handover part (Part 8) lists the outside services and data endpoints per user group, read from the code; the method part becomes Part 9.
- 01:13, owner: "there is no way to hide or colapse this card back on the Arena map". The peek card gets a grabber (swipe down), a close button, map tap and Escape. 01:18: "You should be able to swipe, pinch, and expand the map": pan with momentum, pinch and double-tap zoom, clusters that split as you zoom in; pins keep their size.
- 01:16, owner: "coming soon page layout is too ugly"; 01:17: "just 2 sections in coming soon page, the hero section and one other section". The first version (c8dcf14, a split hero with feature lists) is not published. Studio call for the redesign: ARENA's own posters, alive. The hero is a photo in the pin shape with the Signal dot switching on, the headline at poster scale under it, one email pill. The second section is two living posters (players with the night-map animation, owners with the lanes), a marquee of sports and areas, and the giant lockup at the foot. Poster-scale type (up to 120 px) is a website-only call the owner can cap at 56.
- 01:23, owner, answering the content questions: "keep ID and photo" (the NIN check and the ID photo step both stay; CLAUDE.md updated); "yes" to players creating and editing teams (who pays when a team books was not answered; the studio default stays the booker pays); "signup page signup with phone/email should come before other options since its the primary button" (this reverses the 22 Dec order of Google, then Apple, then the rest; CLAUDE.md updated).
- 01:26, owner: "yes" to the direction's three questions: the website's hero headline may go to poster scale (up to about 120 px on desktop, 56 on phones; CLAUDE.md updated); the owner has real Lagos photos of players and pitches (asked where they are; licensed stand-ins until then); the public site gets a "Try it in your browser" link to the phone prototype at /phone.
- Built about 01:43, for 01:13: "there is no way to hide or colapse this card back on the Arena map" (shots of the "3 arenas here" card over Explore). The map's peek card, one arena or a cluster, is put away by swiping it down by a grabber, by tapping the empty map (or the same pin again), or by a 44 pt Close button on its title row; Android Back and Escape close it; the pin's highlight clears and focus goes back to the pin. The cause on the phone was also that the controls row and the card's padding took taps over the empty map: they are box-none now.
- Built about 01:43, for 01:18: "You should be able to swipe, pinch, and expand the map". The Explore map pans with momentum, pinches about the fingers, double-taps in, two-finger taps out (the wheel and trackpad pinch on the web); clusters split and merge by screen distance as the zoom changes; pins keep their size; a re-centre control appears only when the map is away from home.
- About 01:44, owner: "Tone down this green" (a shot of the become-an-owner head, "FILL YOUR ARENAS", on a Signal panel). Moved to Night: Chalk headline, Mint line, the pin in colour with its lit dot, court lines in Pitch. Signal stays for the one main button and the live dot, never a large ground (CLAUDE.md; docs/15 p 10).
- About 01:47, owner: "you should be able to use ypur own pictures here also" (the arena photo sheet showed only the app's samples). The sheet's first square, "From your phone", opens the device's own pictures (several at once, scaled to 1080 px, about 130 KB each) and adds them already picked; on iOS and Android it waits for expo-image-picker (TODO in `apps/mobile/src/lib/pickImages.ts`).
- About 01:49, owner: "remove the section option because users can weaponize it" (Rules, How players pay). Read as the second option: pay at the arena goes; every booking is paid online through Paystack when it is made. Being built.
- About 01:51, owner: "the modals are suposed to be scrollable when contents overflow" (the Share sheet ran past the screen). `BottomSheet` now scrolls its body between the fixed head and footer, up to 90% of the screen; every sheet gets it.
- 02:03 to 02:05, owner, on the coming-soon v2 (photo in the pin, posters, giant footer logo): "the coming soon page looks ugly"; asked what bothers them: "everything"; direction: "Clone my references" (the 10 Framer coming-soon links); then "the hero section for V1 makes more sense", "remove the section section", "and tjhe logo at the footer". v2 is not published. v3 is v1's hero alone (the headline and form beside the app playing), polished on the references, with no second section and no footer logo.

## 23 Dec 2026, 01:33 to 02:00: 11-a-side, search for any arena
- 01:33, owner, with a shot of the Sport chips (5-a-side · Basketball · Volleyball · Padel · Tennis): "add 11 a side to the list of sports, it should come after 5aside". `football11`, "11-a-side", its own `pitch11` icon, after 5-a-side in every list; two invented 11-a-side arenas at the end of the arena list; squads of 11 to 20 in the owner's tournament form. Studio calls: the Home sport row scrolls (five circles do not fit); 11-a-side grounds are grass and turf.
- 01:36, owner, with shots of Create a tournament step 3: "add a way to search for new arena if either they have never booked an arena or they dont want to use any of the arena on their list". A "Find another arena" row opens a search sheet, and a player who has never booked sees the search on the step at once. Studio call: "booked before" is per sport, so a sport the player has not played (11-a-side for the demo player) also leads with the search. No other player picker limits to booked arenas; owners keep picking only their own.

## 23 Dec 2026, about 01:59: the owners' web opens on its own splash
- About 01:59, owner: "arena ownsers web should start from its own splash screen https://arena-design-system.netlify.app/m/start/". /m/start opens on ARENA's own splash (the brand book's reveal: pin 0–250 ms, wordmark 500–750 ms, dot lit at 1000 ms and one pulse), once per visit, 1.6 s in all. Studio calls: the hand-off lands the splash's lockup on the start page's own lockup (top left) while the ground fades and the page lifts in, because the start's one fixed landmark is that lockup; the dot's pulse is 400 ms (inside the brand's 800 ms) so the 1.6 s holds; a tap, click or key skips it; `?splash=1` plays it again and `?splash=0` skips it (for reviews). `Splash` and `SplashStage` in @arena/ui-web are the one component, reused by the website's loader (coordinator, same night: a `storageKey` per page, `onDone`, `landOn` for the shared lockup).

## 23 Dec 2026, 02:13: payouts every day, the money held in escrow

- **Approved (owner, 02:13): "Payout should happen everyday.. holding the money in escrow".** It replaces the studio default of payouts every Monday for the week before. The model, with the studio's defaults marked:
  - Every payment goes to ARENA first and is held in escrow: a booking, a payment link, a tournament entry.
  - A booking's money is released when its game ends; a tournament's fees when the tournament ends (default). A disputed game stays held until ARENA decides (default).
  - Every day, ARENA pays each owner what was released the day before, by Paystack Transfer to the payout account (default: it lands the next day). This answers docs/11 #4: Transfers, because a split payment settles to the owner by itself and can't be held.
  - Refunds come out of escrow, so an owner never pays anything back. The tournament rule "fees already paid out to you are taken back from your next payouts" goes.
  - Owners see Held (games not yet played), Next payout (tomorrow) and Paid out. Players see one line at checkout: ARENA holds the payment until the game is played.
- **"ok" (owner, 02:20)** to the model as the studio described it, with its two calls: tournament fees held until the tournament ends, and a disputed game held until ARENA decides.
- **"the owner absorbs the fees" (owner, 02:37)**, asked whether Paystack's fees come off the owner's share in the payouts: yes, as the dashboard, the payout breakdown and the payout email already show. Unchanged: the player's service fee at checkout, and refunds, where whoever cancels pays the Paystack fee.

## 23 Dec 2026, 02:24: the owners' web walkthrough, after the splash
- 02:24, owner: "add walkthrough screen after the splash screen https://arena-design-system.netlify.app/m/start/". /m/start now plays the splash, then a four-scene walkthrough, then the start page. The studio's calls:
  - **The story is "one arena, four moments" on one stage**, mirroring the players' walkthrough (docs/06b): LIST YOUR ARENA (live the moment you publish, no review) · GET BOOKED ONLINE · PAID EVERY DAY · RUN YOUR DAY. Scene 3 states the owner's 02:13 decision: ARENA holds the money until the game is played, then pays the bank the next day.
  - **Who sees it:** a new owner, once per browser (`localStorage`, `arena.m.walkthrough.v1`), set when they leave it. Not a returning owner with a saved sign-up, not `?mode=login`, not `?step=`. `?walkthrough=1` replays it and `?fresh=1` (the hub's owner card) clears the flag, so the whole sequence plays.
  - **It lives in the start's own Frame**, so the splash's lockup lands on the walkthrough's lockup and stays exactly there when the start page takes over (checked: the same box, to the pixel); there is only ever one `data-splash-land`.
  - **Controls:** Skip, quiet, top right; Back and Next; four progress segments that also jump; about 3.2 s a scene (3.2 / 3.6 / 4.2 / 3.6); ← → Enter Esc; the last scene's Next becomes the one Signal button, "List your arena", with a quiet "Log in" above it. Autoplay waits for hover, for keyboard focus on a control and for a hidden tab. On a phone the buttons sit at the bottom of the screen.
  - **Studio calls:** the web stage is state-driven CSS (one `data-scene`, transform and opacity only), so a swipe steps a scene rather than scrubbing as the phone's does; no map streets on the stage (when in doubt, remove); the three money figures are illustrative multiples of the arena's hourly price (Held 4 hours, Next payout 7, Paid 8) until the payment agent's payout fixtures are wired in. Reduced motion: no autoplay, a 150 ms cross-fade, each scene's end state.

## 23 Dec 2026, 07:01: coming-soon v3 and the owners' walkthrough go live; the website build starts

- **"publish" (owner, 07:01)**, after seeing coming-soon v3 (localhost and two shots) and the owners' walkthrough (localhost and five shots): both live at 07:04 (4ed116f, 87a4eaf). The build no longer holds the old coming-soon page back; it builds HEAD as it is.
- **"status of website and coming soon page" and "the spawned agents stopped working why" (about 07:02 and 07:03).** Nothing had failed: all six agents had finished their jobs and their work was live or waiting for the owner's word. The website build started 07:03 with two agents (the frame and home; the help centre, privacy and terms); the players, owners, tournaments and about pages follow once the owner has seen the frame, so a change of direction doesn't cost the whole site.

## 23 Dec 2026, 07:11 to 07:15: "you are obviously not using" the references

- **Owner, 07:11:** "for the coming soon page;, the backround effect is low quality... look at the platora of creative references i sent... you are obviously not using it... also the display text should be this: Find, book, play and share local sport. use something else as supporting page". The display text becomes their words (in the display capitals, their punctuation kept); the supporting line becomes "Lights on in Lagos soon. We'll email you the day we open." (studio's pick, changeable).
- **Owner, about 07:13:** "also i had told you all the aesthetic and creativity rules long time ago". Their rule (website request, 22 Dec 23:43 UTC): "clone everything (movements, mouse clicks, animations, background effect, hover, text reveal, gallery, layout etc)". The research had narrowed it to "patterns only" and banned canvas and WebGL to save weight; that was the studio's budget, not the owner's rule, and it is lifted. Effects are reproduced closely in our own code; the owner's no-gradient rule and the legal line (never their code, images, fonts or text) still hold.
- **Owner, about 07:14:** "also the brandned loader screen before the coming soon pagee opens is missing". Probed live: the first visit plays it from the first paint; a reload in the same tab skips it (once per visit). On the coming-soon page it now plays every time the page opens; /m/start stays once per visit.
- **Owner, about 07:15:** "go through the references properly for the website also...". The website agent opens all 46 references live and reproduces the strongest effects in the frame and home, naming the source of each.

- **Owner, 07:17:** "the references are not for playing, the are real high quality studio website with beautiful layouts, background effects, movements, transitions, animations etc" (with the 46 website links again) · "the rule on the website should be for each section focal point, supporting element, structure and balance, element(s) of surprise, and finishing touches, background etc" · "simplicity is the ultimate sophistication". Studio rule from now on: every website and coming-soon section is designed, and shown, as six parts: **focal point · supporting element(s) · structure and balance · element(s) of surprise · finishing touches · background**, each traced to the reference it comes from, at the craft level of those studio sites; nothing gimmicky; simplicity first. 07:20: "ok" to the plan (each section shown with its six parts and sources; the coming-soon backgrounds faithful to named references, gimmicks dropped).

## 23 Dec 2026, 07:29: the help centre, privacy and terms (built by the help agent)
- **The asks.** 00:45, owner: "also add a help/guide page with guides … categorized by user group", and "spawn multiple agents for the website". 07:17, the rule for every website page, this one included: "the rule on the website should be for each section focal point, supporting element, structure and balance, element(s) of surprise, and finishing touches, background etc" and "simplicity is the ultimate sophistication". The pages: `/website/help/` (search, two groups, Start here, a way to a person), `/website/help/players/` and `/website/help/owners/` (a group's guides), `/website/help/<group>/<guide>/` (30 guides, every one drawn at build), `/website/privacy/` and `/website/terms/`.
- **Studio calls (defaults, for the owner to overrule).**
  - **30 guides, not 32:** 15 for players and 15 for arena owners, as the content file has them. Counts on the pages are read from the data, never typed.
  - **A step links to the live prototype, in a new tab**, instead of a captured screen in a sticky phone (the capture script is not built). Two routes in the copy name a thing rather than a fixture and point at the nearest real one: `/m/tournaments/<id>` → `/m/tournaments/t_1`, `/phone/tournaments/<your tournament>` → `/phone/tournaments/mine`. Any other route with a `<placeholder>` would have no link.
  - **No WhatsApp button yet:** the support number is in no source (`site.contact.whatsappNumber` is null), so only "Email us" (help@arena.ng) is drawn. The WhatsApp pill appears by itself when the number is set.
  - **"Open it in the app" is not drawn:** it would promise an app that is not in the stores, and every step already opens the prototype.
  - **Privacy and terms carry one quiet line**, "A draft, waiting for a legal review" with an info symbol, as the owner asked. The copy's own "To confirm …" and "To write …" notes (the privacy date, how to delete your data, the owners' terms) are the studio's reminders and are never drawn; a guide's `toConfirm` lines are likewise never read.
  - **Search is client-side over titles and summaries only:** a word matches the start of a word, a trailing "s" is forgiven, every word must match; titles rank first. No match says `Nothing matches "…". Try another word.` and keeps the page under it.
  - **The Signal button is not used:** a help page has no main action, so its one button is a Chalk pill.
  - **The guides list is not numbered:** the order is reading order, not a sequence; only a guide's steps are numbered.
- **The six parts, by section** (focal point · supporting element · structure and balance · surprise · finishing · background): the table is in design.md, "The help centre".
- **Open for the owner:** the support WhatsApp number; the privacy page's date, deletion route and retention; the owners' terms; a designed share card per guide (the owner's rule that anything shared goes out as its card; not built yet).

## 23 Dec 2026, 07:43: visual cards in the help centre
- **Owner, 07:43**, with two shots of the help centre (the "Pick your guide" cards and the guide list rows): "introduce the use of visual cards, aesthetically pleasing.. label, icon, title, image, other elements etc".
- **Plan.** Every guide is shown as a visual card: a picture of the real ARENA screen it covers (captured from the prototype and set on a solid ground, with no stock photos, gradients or scrims), a label with the guide's topic and its icon, the title, the one-line summary and the step count. The two group cards get a picture and a label too. The card's hover and reveal are copied from a named reference. Search results stay a compact list for scanning, with the icon added. Built by the help agent; it goes live with the website frame once the owner has seen it.

## 23 Dec 2026, 07:44: the dot-matrix background is out
- **Owner, about 07:44**, of coming-soon v4's work-in-progress shot (a white dot-matrix field over the hero): "this type of background is weird and looks like AI slop".
- **Rejected, with v3's floodlight beams ("low quality", 07:11):** dot, halftone, pixel, LED and particle fields as a background, in any strength. The brand book already lists pixelated photos among its photo don'ts.
- **Next (studio call):** the brand book's own night photography (floodlit courts), in the brand's photo frames (pin, arch, circle, rectangle), moving the way the lit-stadium reference (extended-moment) does. Words sit on Black, never on the photo. One strong option, shown before anything is published.

## 23 Dec 2026, 08:15: the website's frame and home (built by the website agent)
- **The asks.** 00:45, owner: "act as a worldclass design studio … an official website … loader screens … several pages … a menu page … beautiful big logo at the footer animated … text reveal", and "spawn multiple agents for the website". 01:26: "yes" to a headline above 56 px and to a "Try it in your browser" link to /phone. 07:11 to 07:20: "go through the references properly for the website also..."; "the references are not for playing, the are real high quality studio website with beautiful layouts, background effects, movements, transitions, animations etc"; the six-part rule; "simplicity is the ultimate sophistication". About 07:44, of coming soon: "this type of background is weird and looks like AI slop".
- **Built:** `/website/` with the header, the full-screen menu, the bank between pages, the footer's lockup, the first-visit loader and the 404 ("That page is offside"), and the home in nine sections. The help centre, privacy and terms (the help agent) sit inside this frame. Not deployed; the coming-soon page stays the front door.
- **Studio calls.**
  - All 46 references were opened live and their motion recorded (timings, distances, order). The moves the frame and home use are cloned closely in our own code and named in `docs/website/direction.md` §19.4: the two-layer wipe from joyful-studies, the label roll from oko and nightfold, the per-letter menu and the menu pill from milastone, the scroll-painted words from halvorne, oko and negativesplit, the depth layers from nightfold, the held product block from sabi-yoga and sarofinance, the curtain footer and rising wordmark from joyful-studies, spinn and cursr, the label cursor from extended-moment.
  - No floodlight beams (`Ground`), night-map stage, mown stripes, Glass, or dot or particle field. The backgrounds are the brand book's night photographs in the poster rectangle, Arch and Pin frames, with the words beside them, never on them.
  - The hero is a poster headline over a wide floodlit court with the Live Pin landing on it, not the night map. "Lights on" carries content instead: the pin landing, the statuses lighting on the courts, the footer's dot lit last.
  - The headline reaches 118 px on a laptop (the owner's yes at 01:26) and 56 on phones.
  - Depth stays at the brand's ±16 px until the owner says 32; native scroll, no Lenis.
  - Visual cards (owner, 07:43) carry the money section: a bare icon, a title, and real sums that roll. The audit (unslop) took out the tinted tiles behind the icons, the Paystack line that repeated its chips, and a marquee size 6 px off the section titles.
  - The website is noindex until launch.
- **Open for the owner:** real Lagos photographs (the brand book's stand in); the Lenis glide; 32 px depth; share images (not built: a capture route and one step in the share-image script); the Players, Owners, Tournaments and About pages (the menu shows the 404 for them until they exist).

## 23 Dec 2026, 08:20: the coming-soon headline in three lines at most
- **Owner, about 08:20**, of v4's four-line headline: "the character length for the display text is too long.. 3 lines max".
- **Done:** FIND, BOOK, / PLAY AND SHARE / LOCAL SPORT. at every width, sized to its widest line (8.85 em): 59 px at 1440, 38 at 390, 34 at 360. The rule holds for the website's display text too: three lines at most.

## 23 Dec 2026, 09:25: the hero text in the Globus format
- **Owner, about 09:25**, with our coming-soon headline and their own Globus hero ("Globus / Visa Card / is back", the last word in a tilted red label, a small globe as the full stop): "Redo the hero text in this format".
- **Studio calls:** sentence case, as the reference sets it (the brand book's display capitals give way here, at the owner's word); the label is Chalk with Black words, tilted 3°, because a Signal label would read as a second main button next to Join the waitlist; the full stop is the Live Pin with its lit Signal dot, the brand's own mark standing where Globus puts its globe.
- **Owner, 09:27:** "the how it works section on the website each step should be a card" (on the home page's "From phone to pitch" steps).
- **Owner, 09:30:** "clone this for the landing page: https://sherbet.framer.website". Read as the website's home page; sherbet is cloned closely (structure, layout, motion, hovers, reveals, transitions) in ARENA's content and brand. The brand book still wins on easing and durations, and the standing bans hold (no gradients, Signal only for the main button and the live dot). The step cards go inside it.
- **Owner, about 09:33:** "clone animations and the section wherfe the components are moving in a circular movement around the phone https://okayish.framer.website"; then "the stats section and the animation also makes a lot of sense: https://okayish.framer.website". Added to the landing page: sherbet stays the base structure; okayish gives the animations, the orbit of components round the phone (ARENA's own components) and the stats section (real numbers only, sourced; nothing invented).
- **Owner, 09:34:** "the pages for each user groups, their hero sections should look like this", with the janeb hero (profile pill, hand-drawn note and arrow, a two-line headline mixing light and bold Sora words with live controls between them, a short line, faint large shapes behind). The Players and Arena owners pages get that hero with ARENA's own controls; the note is set in Sora with a drawn arrow (the brand has one typeface).
- **Owner, 09:37:** "see what you can pick from this site also: https://bungee.framer.website"; then "the menu page is interesting, blend the menupage layout with images showing when you hover over each menu label... instead of numbers before the menu use icons before the menu, the backgrould should be glassmorphism just like our design system". The menu: bungee's layout, a picture on hover and focus, icons in place of numbers, on the design system's Glass (allowed: the menu is floating chrome).
- **Owner, 09:59:** "add all this skill to the file that will be published on github so that whoever is working on the project dont have to start looking for it". The design skills now ship in the repo (`.claude/skills/`, 31 skills, each with its licence) and `docs/SKILL_MAP.md` says which to load for which work. Not published: refactoring-ui (it paraphrases a paid book) and four that came with no licence; the map says where to get them.
- **Owner, 10:04:** "the font is sora not archivo". Every working doc says Sora (display ExtraBold 800 in capitals; text 400 and 600). The handover's original master prompt carries it as a noted correction; dated history lines are marked as replaced, not rewritten.
- **Owner, about 10:07:** "add a please note banner in red to the arena kit page, that the kit should not be used again since it is what was used to build the pproject which is already in github.. also that the only reason why i added the kit is so that they understand what i fed to claude to build the solution, and the arena kit was generated using claude (normal chat interface), with some prompts in my own words coupled with the project documentation". Appendix B opens with a red Please note banner (red.700 with white text, 6.6:1) in place of the "copy its shape" note, and the method part says how the kit was made. The master prompt stays framed as the template for the next product, as the owner set it earlier ("the master prompt is just added to the project so that they can know how to create studio level products from scratch").
- **Owner, 10:17:** "yes", to adding Refactoring UI if the GitHub repo is private to the team. So the repo is private, and `refactoring-ui` ships in `.claude/skills/` with a notice to delete it before the repo is ever made public.
- **Owner, 10:21:** "publish coming soon page". Coming soon v4 went live at 10:26, built from a clean copy of 5ac9b4c without the website pages, which the owner hasn't approved to publish yet: `/website/` stays unpublished and the hub's Website card shows "no link yet" until then.
- **Owner, about 10:30:** "use the greendot as full stop instead of the logo". The coming-soon headline ends on the Signal dot, sized as Sora's own full stop; republished 10:36.
- **Owner, 10:37 to 10:39, on the website home:** no hierarchy in the hero; no top menu (every link in the menu page); the hero headline in the words-and-status-pills format; a stats title that explains the numbers; every icon tile dark; the browser link kept but relabelled "Try the app demo" (it's the only way to try the app before launch); no "Launching in Lagos" in the footer; "© 2026 ARENA · Nigeria"; menu labels without supporting text. With the landing-page agent.

- **Owner, 10:42 to 10:44, three shots:** "this looks weird because of the orphan A in the middle, fix everywhere" ("JOIN OR START / A / TOURNAMENT"); "FIx this" (the two ₦1,000 figures in "Bring your people" run into each other); "fix this" ("Host a tournament" runs behind the bracket card, and long team names push the scores out of their cells). The rule, product-wide: no word alone on a line, no text under a visual, no figures colliding. Headlines balance their lines (`text-wrap: balance` on h1 to h4 and the display and title classes, `pretty` on reading text, in globals.css; the app's `T` uses Android's balanced breaks and iOS's push-out for display and title type). A short word at a line end ties to the next with a no-break space, and display sizes fit their column. The pages agent fixes the three sections and checks every page at six widths.
- **Owner, about 10:45:** "whenever a product screenshot is displayed accross the entire website, make sure the screen is animated.. simplicity is key here". One pattern for the whole site, `LiveScreen` (`apps/web/features/site/LiveScreen.tsx`): 2 or 3 stills of one flow from the prototype, played the way the app moves (a 2.4 s hold, a tap mark, the next frame pushing in over 400 ms on the brand easing, then back to the first). Two loops each time it comes into view, then it rests. It stays still under reduced motion and save-data, and then the extra frames aren't fetched. Stills rather than video because of the low-data rule (no video autoplay on cellular). Both agents put every product shot through it, and Floodlight's Website page shows it.
- **Owner, about 10:46:** "add core values to about us page". The pages agent adds them, taken only from the brand book and the locked decisions.
- **Owner, about 10:47:** "Website and coming soon page is supposed to have a animated loader screen with percentage loading animation under the logo". The shared Splash takes `progress`: a percentage under the logo (label type, tabular numerals, secondary text, 24 under the mark). It follows the clock to 90% and reaches 100% as the dot lights once the page has loaded (fonts and the window's load), so a quick page keeps the 1.6 s reveal; a slow page holds no longer than 2.4 s. An inline script counts from the HTML before the JavaScript arrives. It is on for the website and coming soon; the owners' start keeps the plain reveal. (Slower, with a bar and the pitch, from 11:13: below.)
- **Owner, about 10:48:** "this green circle is weird and too big" (the Night dome under the ring of tiles in the home hero). It goes, and the phone and the tiles stand on Black.

- **Owner, 11:13:** "the loader is too fast.. and the loader animation should have a progress bar.. the loader screen should have a simple background effect elemengt of surprise". The loader now runs on a linear clock to 100% in 2.4 s (held at 90% until the page has loaded, 4 s at most), with a hairline progress bar the lockup's width over the count. Behind it the pitch's centre circle and halfway line draw in, faint, in the dark. At 100% the floodlights strike on (the lines catch twice and settle lit), and the splash leaves after a beat: about 3.6 s in all. The surprise is the design system's own idea, Floodlight. In this mode the splash's failsafe waits 6 s.
- **Owner, about 11:14:** "the rotating icon should still remain in better quality, properly executed, no card showing under a transparent one... use glass for the icon containers". The ring of icons around the hero's phone stays, and every tile container is the shared `Glass` material: the owner's word overrides the floating-chrome-only rule for these tiles. No tile ever shows under another.
- **Owner, about 11:14:** "The padding for each batch is too tight/small making it look weird" (the hero's Live, 7 pm and Booked pills). The padding is set in em: about 0.3em on the icon side, 0.42em after the word and 0.16em between.
- **Owner, about 11:16:** "increase the spacing between each menu" (the menu page's rows), and "add a switch to the landing page hero also" (the Players hero's switch, among the home headline's words).
- **Owner, about 11:19:** "the rest of the display texts accross the rest of the landing page of arena website should also have some interesting elements". Every display headline on the home page takes the hero's grammar: one or two inline elements that mean something (a pill with a real figure, a chip, the switch, the live dot), never decoration.

- **Owner, about 11:35:** "perfect", with the live coming-soon link. The floodlight loader (the bar and count, the pitch drawing in, the lights striking on at 100%) is approved as it is live from c4b807a.

- **12:34, the four group pages land (0551125, built by the pages agent):** Players, Arena owners, Tournaments and About, each with the janeb hero (the light words in Sora 400, since the brand has no lighter weight; the switch lights the floodlights instead of janeb's pinwheels). The three faults of 10:42 to 10:44 are fixed on them, every headline fits its column, 262 short words are tied, and all 33 product shots play through LiveScreen. About shows six core values drawn only from the locked decisions (No surprises · Paid online · Held until played · Live at once · One clear action · Fair by design), awaiting the owner's word. Studio calls to confirm with the owner: the Players hero's pill shows the prototype's player on a brand-book photo of a real person; the closing's 160 px Signal circle became the one-line Signal pill (a large Signal fill was against the rules), so its headline "Tap the green dot" is being replaced with "Be there when it's on"; "Launching in Lagos" stays as the closing's note (the owner removed it from the footer only); there is no public WhatsApp number, so About's contact pill points to Help & support in the app. LiveScreen's first frame now sits in flow so the component has a picture's intrinsic width (the Host section's screen had collapsed). The website stays unpublished.

- **12:57, the website's home lands (8fd1fe1, built by the landing agent):** sherbet's structure and motion (the pinned hero, the row of phones, the bento, the stacked moments, the plans, the questions, the closing marquee), okayish's ring of components and number pops, bungee's menu, all in ARENA's content with none of their code, pictures, fonts or words. Every note from 10:37 to 12:35 is in: hierarchy, no top menu, the words-and-pills hero with the Players hero's switch, "Booking rules, in numbers" with sourced figures, dark icon tiles, "Try the app demo", "© 2026 ARENA · Nigeria", bare menu rows, the dome out, the ring on `Glass` with no tile over another, pill padding in em, wider menu rows, a meaningful element in every headline (₦12,875 back · phone and pitch chips · the app tile · 0.8 km · Full · 2 spots left · the live dot), the closing on "Be there when it's on". Testimonials, ratings, logos and counts are left out because none exist. Studio calls to confirm with the owner: the hero is in sentence case like the Players hero, not the brand's capitals; "near you" moved from the hero's first row to its line so the row fits a 360 px phone; the menu's full-screen glass is denser and grey so the page's greens don't show through; the phone chip is a handset because the icon set has no smartphone. Owner, 12:55: "the icons are supposed to be rotating": the ring stood still (a 40 s lap, and it stopped whenever the switch was off); being fixed.

- **Owner, 12:55:** "the icons are supposed to be rotating" (the hero's ring of glass tiles). It had a 40 s lap, stood still until the switch's intro flip and stopped whenever the switch was off, so it read as still. Now it turns from the first frame at a 24 s lap, and only a visitor turning the switch to Closed stops it (b73248a).
- **Owner, 12:59:** "the core value section is ugly... core values should be 4.. based on arena brand attribites". About's values are four cards in the home's number-card language (the okayish cards): Live, Trusted, Communal and Competitive, from the brand book's feels (p 4); Effortless is left out as the one that says least on a card. One shared size for the four names (69 px at 1440, 37 px at 390), a 2×2 grid, each card a tone step (Night, Chalk, raised, Mint) with its glyph (b73248a). Studio call, open to the owner's word: which four of the five feels.
- **13:07, the handover PDF rebuilt** (owner 11:55: "update handoveer PDF when done"): the breakdown, first tasks and deploy parts cover the website, its loader and LiveScreen, and how the website is held back and published (d63ea79). **13:09, Floodlight and the coming soon republished from b73248a:** the kit now carries the website pages and the LiveScreen and loader specs; `/website/` stays 404 until the owner's word.

- **Owner, 13:17:** "publish", answering the offer to put the website on the live link. The website is live at https://arena-design-system.netlify.app/website/ since 13:19, built whole from 16284ad: 41 pages (the home, Players, Arena owners, Tournaments, About, the help centre and its articles, privacy, terms, the 404), the hub's Website card linking to it, the coming soon kept as the waitlist page every Get the app button points to. Live checks at 1440 and 390: every page 200, no broken images, no sideways scroll, no console errors; the loader leaves at about 3.2 s on a first visit. The publish no longer strips `/website`; the handover docs and PDF say so (1670651). The site's root still shows the hub, and the website has no domain of its own yet: both are the owner's call.

- **Owner, 13:42:** "go ahead", answering "Say the word if the website should be the front door". Live at 13:49 (6b9e638): the website is the root of the live link, its pages at `/`, `/players/`, `/owners/`, `/tournaments/`, `/about/`, `/help/…`, `/privacy/` and `/terms/`; the hub moved to `/hub/` (its Website card opens `/`; the emails and push pages go back to `/hub/`); every old `/website/…` address redirects (301) to its new one, so links shared since 13:19 still land; a missing address anywhere on the site shows the website's offside page with a 404 status (a root `not-found.tsx`, exported as `404.html`; the `/website/[...missing]` catch-all is gone). The photos and screens stay under `/website/photos` and `/website/screens`. Still the owner's call: a domain of its own for the website, and lifting the noindex (the layout's robots rule and the `_headers` X-Robots-Tag) once it has one. The second part of that message, the open design points (which four feels, the player's name in the Players hero pill, the sentence-case home hero), stays as built.

- **Owner, 14:07:** "pit the code on github, add the link to the handover document... and show me the link here"; 14:11 "lets connect to github". The code is at https://github.com/dasolaIbrahim/arena (private, the owner's account, main as default, 275 commits) since 15:29. How it got there: no GitHub credentials existed on the Mac, so the GitHub CLI (v2.108.0, checksum-verified) went into `~/.local/bin` and the owner signed in from the browser with two one-time codes (the second added the `workflow` scope, which pushing `.github/workflows` needs); the owner's fine-grained token in `~/.config/arena/github.env` could push but not create a repository (GitHub's rule), so it is no longer used and can be revoked. A single 600 MB push failed (401 after the upload) and 180 MB slices timed out (408), so the history went up in slices of at most 25 MB over HTTP/1.1, oldest first. The link is in the handover (parts 1 and 2), the README and the PDF; the repository's homepage field points at the live site. Before the push, a studio-only queue entry came out of the committed queue (31bb718); studio-only files were never tracked. Next for the team's deploy route: the owner adds the Netlify token as the repository secret `NETLIFY_AUTH_TOKEN` (handover part 4), until then the Deploy workflow skips itself.

- **Owner, 15:56:** "set netlify secret". The Netlify token is the repository secret NETLIFY_AUTH_TOKEN on github.com/dasolaIbrahim/arena (set from the owner's env file at 15:56, never printed). Route 1 of the handover is live: a push to main builds the whole site in GitHub Actions and publishes it to arena-design-system.netlify.app; the Deploy workflow no longer skips (first run 51362310034, 16:01, success). A docs-only commit can carry [skip ci] in its message so it doesn't republish. The laptop route (the local build and the permitted deploy command) still works for a publish without a merge.

- **Owner, 16:04:** "update", answering the offer to move the workflows' actions off Node 20. Both workflows use actions/checkout v7, actions/setup-node v7 and pnpm/action-setup v6, all on Node 24 (303b429). Inputs stay as they were: pnpm pinned at 9.15.9 to match packageManager (pnpm/action-setup v6 still takes an exact version; only its successor, pnpm/setup, needs pnpm 11), Node from .nvmrc, and pnpm caching set explicitly, so setup-node's automatic-caching changes don't apply. CI and Deploy passed with no annotations.

- **Owner, 18:06:** "make it public ill return to private when they are done", after hearing that the repository holds the brand book, the client reference images and the design skills agreed for a private repository only (10:17). Public since 18:07, so the engineers clone it without invitations; the owner switches it back when they are done. Checked first across every commit: no keys or tokens, only the two .env.example files, no studio-only files, no personal email. Copies and forks made while it is public stay public after it returns to private. **18:07:** "change this link in github to the hub link": the repository's website link is https://arena-design-system.netlify.app/hub/, since the root address opens the website.
