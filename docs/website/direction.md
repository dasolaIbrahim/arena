# ARENA website · studio direction

Studio art direction, 23 Dec 2026, for the builders of `/website/*`, `/website/help/*` and the menu page. Read `inspiration.md` for where each pattern comes from and what it measured. Copy and the page list are in `content.md`; this file does not rename any page. Where this file and a skill disagree with the brand book or the owner's rules, the brand and the owner win (dots between list items, a Black canvas with Signal green, capitals for display, no gradients, one easing).

**Status (23 Dec 2026, 08:15).** The frame (header, menu, the bank, footer, loader, 404) and the home page are built at `/website/`, and the help agent has built the help centre, privacy and terms inside that frame. §0.1 is the section rule every page follows. §19 says what was built, which reference each effect was cloned from, and where the build now differs from this file; where §19 and an older section disagree, §19 wins. Anything marked **Question** is for the owner; the build goes ahead on the stated default.

## 0 · The brief in one paragraph

An official ARENA website that feels like a night game at a floodlit pitch in Lagos: black, quiet, real, then something switches on. Loader screens, one page per user group, a full-screen menu page instead of a top nav, a big animated logo in the footer, and motion everywhere (transitions, hover, click, text reveal), all smooth, all on the brand's single easing. A help centre with a guide per feature, grouped by user group. A separate coming-soon page (another agent) stays the front door until launch.

## 0.1 · The section rule: six parts in every section

The owner, 23 Dec 2026, 07:17: "the rule on the website should be for each section focal point, supporting element, structure and balance, element(s) of surprise, and finishing touches, background etc", and "simplicity is the ultimate sophistication". With it: "the references are not for playing, the are real high quality studio website with beautiful layouts, background effects, movements, transitions, animations etc".

Every section of every page is designed as these six parts before it is built. The header, the menu, the footer, the loader and the page change count as sections. Each part is traced to a named reference from `inspiration.md` or to the brand book, and the reference's move is cloned closely (its timing, distance and order) in our own code, with ARENA's words, tokens and photos.

| Part | What it is | How to check it on the render |
|---|---|---|
| Focal point | The one thing the eye lands on first: a headline, a photo, a sum, a button | Squint: one element wins, and it is the one meant to |
| Supporting element(s) | What explains or backs the focal point: a line, a list, a screen, a caption | Take one away and the section loses meaning; add another and it competes |
| Structure and balance | The grid and the weights: columns, alignment, the space between groups | Edges sit on the 1200 content box; more space between groups than inside them |
| Element(s) of surprise | One move that rewards looking: a reveal, a scrub, a hover, a click | It comes from a named reference and carries content (a status, a price, a screen), never decoration |
| Finishing touches | Focus rings, press scale, label rolls, hairlines, alt text, the reduced-motion path | Keyboard, touch and reduced motion reach the same content |
| Background | What the section sits on: Black, Surface base, one Night panel, or a brand-book photo in a brand frame | No gradient, glow, blur, scrim, beam, or dot, halftone, pixel, LED or particle field; words never sit on a photo |

Simplicity first: one focal point, one surprise and one action per section. A part that cannot be traced to a reference or to the brand book is left out. When the work is shown, each section's six parts are listed with their sources (§19.3 has the frame and the home).

## 1 · The signature

**The idea: Lights on.** ARENA is the moment the dot comes on. The site is a night pitch: everything starts dark and still, and motion means something is switching on, never something performing. The brand book says it already: "motion is the live dot coming on". We turn that sentence into the whole site. It also continues the coming-soon page, whose headline is "Lights on in Lagos soon": the waitlist page says the lights are about to come on, the website is the lights coming on.

**One gesture, three bookends.** The dot lights three times, and nowhere else is the site allowed to flourish.
1. **The loader.** The brand reveal: pin up (0 to 250 ms), wordmark in (500 to 750), the Signal dot comes on (1000). The dot lights when the page is truly ready, not on a timer.
2. **The signature moment: the city lights up.** At the end of the home hero's pinned scroll, the night map goes still, every pin on it shows Available (an open Pitch ring), and then the Live badges come on, in order of distance from the visitor, 20 ms apart, 12 at most, 250 ms each (the map markers' own stagger, docs/05). One shared pulse (1 → 1.3 over 800 ms) runs once across all of them, in sync, like stadium lights settling. The headline lines land with it: "There's a game / near you / It's on right now" (the Welcome lines the app already uses). This is the one big flourish on the site. It reuses `Stage.tsx`, the streets, the pins and the camera; what is new is only the Available-to-Live step.
3. **The footer.** The lockup rises, and the Signal dot lights last. The visitor leaves on the same gesture they arrived on.

**Why it belongs to ARENA and nobody else.**
- It is the brand's own mechanic (the Live Pin's dot), not a borrowed effect.
- Lagos sport is played at night under floodlights; the product's whole point is "there's a game on, now"; Signal green means live and nothing else.
- It needs no glow and no gradient, which the owner banned. Light is shown by contrast and by the photo itself (real players under real floodlights), never by a halo.
- Most pages of the 46 inspirations say "premium" with blur and gradient. This one says "live" with a dot and a bank of solid lamps, and cannot be mistaken for a template.

> **Built differently, 23 Dec (§19.2, points 3 and 5).** The night-map stage is not on the website: the hero is a poster headline over a floodlit court with the Live Pin landing on it, and the six statuses light on the courts from above as their words paint in. Each of the bank's columns is two solid lamps, Night leading and Black 60 ms behind.

**The supporting shape: the bank.** Six solid Black columns, side by side, are the site's transition shape: they cover and uncover the page, and they open the menu. Six is the token's maximum stagger (`stagger.list`: 30 ms, at most 6 items), so the bank is the token made visible, a row of lamps coming on one by one. Page transition, menu and the loader's exit all use it, so the visitor learns one move.

**Rules the signature lives by.**
- The Signal dot is the only thing that is ever Signal-coloured on the move. It never changes size outside the 1 → 1.3 pulse, which runs at most once every 2 s and only while something is live.
- The pin never changes shape, colour or angle. Only opacity and a few pixels of position move.
- Never more than two ambient animations on screen (the marquee and one live dot count).
- Reveal on scroll is the exception, not the default. A fade-and-rise on every section is the commonest tell of a generated page; use `Reveal` for content blocks and `TextReveal` for headlines, and leave pictures, rows and footer parts to the moves named below.

## 2 · Motion language

Every duration, curve and distance maps to a token. No raw numbers in components.

### 2.1 Tokens in use

| Token | Value | Website use |
|---|---|---|
| `easing.brand` | `cubic-bezier(0.22, 1, 0.36, 1)` | Every move except marquees and progress lines |
| `easing.linear` | linear | Marquee, progress hairlines, scroll-scrubbed values |
| `duration.feedback` | 150 ms | Press, hover tone step, focus ring, cursor dot |
| `duration.change` | 250 ms | Label roll, row hover, menu row hover, header hide and show, photo cross-fade, cursor disc scale, bank column (one) |
| `duration.enter` | 400 ms | Text-line rise, `Reveal`, gallery snap, menu rows, page content settling after the bank |
| `duration.reveal` | 1000 ms | The loader's brand reveal and the footer logo's reveal. These two only |
| `duration.pulse` / `pulseEvery` | 800 / 2000 ms | The Live dot, once per 2 s at most, nothing else |
| `stagger.list` | 30 ms, max 6 | Rows, cards in a row, the six bank columns, the menu rows, the six statuses |
| text-line stagger | 75 ms (half of feedback; what `features/site/motion` already uses) | Lines of a headline, five footer letters |
| `pressScale` | 0.97 | Every pressable, within 100 ms |

Longer sequences come from staggering, not from slower moves. Nothing on the site is slower than 400 ms except the two 1 s reveals and the scroll-scrubbed values.

### 2.2 Distances

One short scale, so rises look related: **8 px** (a label, a chip, a caption), **16 px** (a content block, `Reveal`, equals `space-4`), **mask 110 %** (a headline line rising out of its own mask, equals the line's own height), **12 px** (a row's title shift on hover), **4 px** (a card lifts), **1.04** (the most a photo grows inside its frame on hover). Scroll-linked parallax travels at most **±32 px** per frame (a site-only extension of "a few pixels"; it is scroll-linked, so it never moves on its own). Rises that start from more than 24 px are not used.

### 2.3 Springs: for drags only

The brand allows no spring and no bounce in time-based motion. Drags are the one exception: they follow the finger and carry release velocity on a **critically damped** spring (damping ratio 1, no overshoot), the same as the app (`spring()` in `packages/ui-web/src/spring.ts`, `omega = 22`).

- **Gallery drag.** 1:1 with the pointer, grab offset kept. On release the spring starts with the pointer's velocity; the resting slide is chosen from the **projected** end point (`project(v) = v/1000 · 0.998 / (1 − 0.998)`), then the spring settles on it. At the ends it rubber-bands with constant 0.55 (resistance grows with the pull) and settles back critically damped.
- **Cursor disc.** Follows the pointer on the same spring (it is a drag, in effect).
- **Smoothed scroll values.** The scroll position that drives scrubbed effects goes through the same spring (about 180 ms to settle), so effects feel smooth without taking over the scroll.
- **Not used:** springs for hover, reveal, menu, transitions or anything the visitor did not grab.
- **Interruptible.** Any drag can be grabbed mid-settle: the new drag starts from the live on-screen value, never from the target.

### 2.4 Scroll-linked effects

| Effect | Driver | Range and numbers | Reduced-motion version |
|---|---|---|---|
| Hero stage scrub (exists) | `progress` 0 → 4 from the pinned section's scroll (`Hero.tsx`) | Find · Book · Play · Share, then the lights-on climax. Scenes keep their `SCENES` times; the climax is new (§1) | Each scene is a still end frame, one after another, no pinning. The pins are lit, the dot is lit and still (the existing `StillHero`) |
| Photo depth | scroll progress of the frame through the viewport | Depth factors **0.10 / 0.25 / 0.45** (far / mid / near), travel ≤ ±32 px, photo settles 1.08 → 1.0 | No parallax; the photo is at 1.0 |
| Pinned "How it works" | the section's scroll progress | A phone stays; four steps change beside it; the screen in the phone cross-fades (250 ms) between the four real screens | The steps stack as four rows, each with its own phone image |
| Statement paint | per-word scroll thresholds | One statement on Home. Each word steps Stone → Chalk as it passes the middle of the viewport (a solid colour step, 150 ms, never a gradient fill) | All words Chalk from the start |
| Footer reveal | scroll progress of the footer's uncovered height | The lockup's letters rise, scrubbed (§6) | Static lockup, dot lit |
| Header | scroll direction | Hides (translateY −100 %, 250 ms) after 80 px down, returns on any upward scroll or when focus is inside it | Always visible |
| Progress hairline on a guide | page scroll | A 2 px Chalk hairline, `scaleX` from 0 to 1, linear | Still shown (it is information, not decoration) |

### 2.5 Reduced motion, in one table

Every effect above has a calmer twin. `prefers-reduced-motion: reduce` means: **no parallax, no pinning, no marquee, no cursor effects, no scrub**; slides become 150 ms fades; the loader is skipped (the page fades up in 150 ms); the bank becomes a 150 ms fade; the Live dot stays lit and still, with its "Live" label; nothing is hidden before it can be read (the existing `useReveal` already guarantees that). The site is also calm with **Save-Data on** (no video, 480 px images only) and on **touch** (no hover or cursor effects).

## 3 · Look

- **Canvas.** Black `#0A0B0A` everywhere. Night `#0F3B2B` for panels and one ground band at most per page; Pitch `#1F9D63` for courts, the Available and Booked states and nothing large. Chalk `#F3F1EA` for type, the logo and pill surfaces. Stone `#8A918D` for secondary text on Black only (6.1:1). Signal for the one main button per view, the live dot and live badges. No Chalk section, no light mode (owner: dark only; the Dark mode switch is the app's menu, not the website's).
- **Type.** Sora only. Display Sora 800 capitals, six words or fewer, no full stop. Sizes 56 · 40 · 24 · 20 · 17 · 14; reading text 17, never below 14, captions only for metadata. Tabular figures for money and times. **Question 1** is about sizes above 56.
- **Space.** Gutter 24 (`layout.screenGutter`), content max 1200 (`webMaxContent`), between sections 80 on desktop (`space-20`) and 48 on mobile (`stackSection`), between blocks 32, inside groups 12, a title and its line 6. More space between groups than within them. One idea per screen; no section carries more than one message and one action.
- **Surfaces.** Cards step up in tone (`surface.raised`, `surface.selected`), not outlines. Dividers only to group, in `line.divider`. Radii: pill for buttons and chips, 16 cards, 24 panels, 36 heroes.
- **Imagery.** Real night-game photography from `/tiles` (WebP at 480 and 960), in the brand's containers: **Pin** (the photo inside the head, once per layout, large), **Arch** (places), rounded rectangle (everything else). Text over a photo sits on a solid band beneath or beside it; never a scrim. Photos are warm and unedited, never tinted or duotoned. The tiles are Unsplash stand-ins (`public/tiles/PHOTOS.md`); real Lagos photography replaces them before launch.
- **Lines are the only illustration:** court lines, streets, brackets, at hairline weight, drawn with `DrawIn`.
- **One texture, the mown stripes.** Alternating bands of two close solid tones, 96 px tall, like a cut pitch, used only behind the hero's lower edge and in the footer. Never a gradient, never a grain layer.
- **Glass** only on floating chrome: the Menu pill and the header's "Get the app" pill may use the one `<Glass>` component. The menu page, cards, forms and the footer are solid.
- **Now, 23 Dec (§19.2, points 2 and 11):** the pictures are the brand book's own night photographs in the poster rectangle, the Arch and the Pin; no mown stripes and no Glass (blur is out), so the header takes a solid ground once the page moves; no dot, halftone, pixel, LED or particle field.

## 4 · Loaders

Three loaders, one grammar.

### 4.1 The first-visit loader (the brand reveal)

When: the first page view in a browser session (`sessionStorage`), on any `/website/*` route, never on an in-site navigation, never twice. Reduced motion, Save-Data and `?noloader` skip it. Click, any key or Escape skips it at once.

Black full-viewport layer, `z-index` above everything, content already rendered beneath (so SEO, LCP and no-JS work). It is a layer, not a gate.

| t (ms) | What happens |
|---|---|
| 0 | The Live Pin (Chalk, centred, 96 px tall) fades up 0 → 1 and rises 8 px |
| 250 | Pin set |
| 500 | The wordmark slides in beside it (opacity and 16 px of x), the pair sits as the horizontal lockup |
| 750 | Wordmark set |
| 750 to 950 | The line "Find · Book · Play · Share" rises out of its mask under the lockup, Sora 600, 17 px, Stone, four words 30 ms apart (the content agent's `words` beat) |
| **1000, or when ready** | **The Signal dot lights** (opacity and the one 1 → 1.3 pulse, 800 ms) and the label "It's on" lands (the content agent's `on` beat). "Ready" is: Sora loaded, the hero photo or stage painted, and the first route's data in hand. Cap: 2000 ms, whatever is not ready |
| ready + 250 | The lockup shrinks and travels (FLIP, transform only, 400 ms) to the header's Pin slot |
| ready + 250 | The bank lifts: six columns, 250 ms each, 30 ms apart, Black going up and away |
| ready + 650 | Layer removed from the tree; focus goes to `#main`; hero text lines rise (`TextReveal`, `on="load"`) |

About 1.65 s on a fast connection, never more than 2.65 s. This is deliberately shorter than the 1 to 1.5 s template loaders plus their 1.1 to 1.2 s hero delay, because the brand reveal is the loader and the hero starts as it goes.

**Where it differs from `content.md`.** The content draft says the pin "draws itself in chalk line". Do not stroke-trace the pin: the logo book lists outline versions as misuse. The pin fades up as the book's reveal says. The four words and "It's on" stay.

**Truthful.** No counter, no fake percentage. The dot lights when the page is ready, which is the only honest "loading" signal ARENA has.

**Accessibility.** The layer has `role="status"` and `aria-label="Loading ARENA"` (the content agent's label); it is `inert` for assistive tech when done and removed from the tree; it cannot trap focus (it is not a dialog); a visible "Skip" is not needed because any key skips, but the layer carries a Skip link for switch users.

### 4.2 The route loader (the bank)

Between pages the bank covers the screen while the next route renders (§7.1). While covered, the small Live Pin mark (72 px, Chalk, dot lit) sits in the centre for 120 ms and the destination's name appears under it in Sora 800 capitals at 24 px (the content agent's "Between pages the short loader says ARENA"; we show the page's name: PLAYERS, HELP, ABOUT). It waits for the new route's first paint, never for a fixed time.

### 4.3 The inline loader

Forms and search: a three-dot Chalk pulse inside the button (width kept), as the app does. The help search shows skeleton rows (opacity shimmer 1.2 s, off with reduced motion). No spinner anywhere.

## 5 · The full-screen menu page

The site has no top nav. The header is two things: the **Live Pin** (top left, links Home) and a **Menu** pill (top right, 44 px tall, label "Menu", two hairlines). A second pill to its left, "Get the app", is Signal and links to the waitlist. On scroll the header hides and returns (§2.4); it is the only persistent chrome.

**Opening.** Click or press the Menu pill: the **bank** rises from the bottom, six solid Black columns, each 250 ms, 30 ms apart (about 400 ms in all), anchored to the trigger's side. Then the six page rows rise out of their masks, 30 ms apart, starting at 250 ms. The photo panel fades in (250 ms). The Menu pill becomes "Close" (label roll, 250 ms) and stays where it is, above the layer, so the same button opens and closes.

**Closing.** Reverse, faster: rows drop (150 ms), the columns go back down (250 ms, 30 ms apart). Escape, the Close pill, a click on a link, or the Pin closes it.

**Layout (desktop).**
- Left, 7 of 12 columns: the six pages as big rows in Sora 800 capitals at 56 px, hairline between rows, a one-line description under each in Stone 17: **HOME** (Start here) · **FOR PLAYERS** (Find, book, play) · **FOR ARENA OWNERS** (Fill your arena) · **TOURNAMENTS** (Join or start one) · **ABOUT** (Why ARENA) · **HELP** (Guides for everyone). The current page shows its Live dot.
- Right, 5 of 12 columns: a Night panel with one real night photo in a rounded 24 frame that cross-fades (250 ms) to the photo of the row in focus (hover or keyboard). Under it, **Pick your side**: two rows, "I play · Find a game near you" and "I run an arena · Fill your arena", each a 56 px target with an arrow.
- Bottom strip: the Help centre line, the Signal **Get the app** button (waitlist), "Launching in Lagos", the footnote "© 2026 ARENA · Lagos". Social links only when the owner supplies handles (the content agent has none).
- Mobile: one column; photo panel dropped; rows at 40 px; "Pick your side" under the rows.

**Hover and focus.** A row's title shifts 12 px right and its arrow slides in (250 ms); the other rows drop to Stone, a solid colour step. The same on keyboard focus, with the visible 2 px focus ring.

**Behaviour and a11y.** `role="dialog" aria-modal="true" aria-label="Site menu"`; focus moves to the first row on open and returns to the Menu pill on close; Tab and Shift+Tab are trapped (the page behind is `inert`); `Escape` closes; scroll is locked without layout shift (scrollbar gutter kept); links are real `<a>`s, so without JavaScript the footer, which lists every page, does the menu's job. Rows are ≥ 44 px. Reduced motion: one solid Black panel fades in, 150 ms, no columns, no photo cross-fade.

## 6 · The footer's big animated logo

The real lockup from `packages/brand`: the Live Pin plus the Sora ExtraBold wordmark, **as the shipped outline paths** (`WORDMARK.d`, never live text), in the book's geometry (`LOCKUP`: mark 1.75 C tall, 0.36 C from the dot to the A, wordmark 5.4 C wide, total 7.26 C). At a 1200 px content box one cap height C is about 165 px and the lockup stands about 289 px tall, which is the brand's own cover scale, not a type size. On 390 px phones it is about 82 px tall, still above the 96 px minimum width.

**Why not trace it as an outline.** The logo book lists outlined (stroke-only) versions as misuse. The word "outlines" here means vector shapes, as in the brand's own file. We animate the solid logo only.

**Structure.** A footer `position: sticky; bottom: 0` under the page (the page above slides over it and uncovers it, a curtain reveal with no transform). Over the logo: the link columns from `content.md` (Play · Run an arena · ARENA · Contact), then the lockup across the full content width, then the legal line.

**Glyphs.** `glyphs.ts` splits `WORDMARK.d` at its `M` subpaths by x into five groups, keeping each letter's counter with it: A `[0, 896)`, R `[896, 1676)`, E `[1676, 2308)`, N `[2308, 3168)`, A `[3168, end)` (font units, the path is 3 942 wide and 730 tall). Each group is its own `<path>` inside its own clip box with `overflow: hidden`, so a letter can rise from the line.

**Sequence** (scrubbed by the footer's uncovered height `p` from 0 to 1; if `IntersectionObserver` fires first on a short page it plays by time):

| p / t | What happens |
|---|---|
| 0 → 0.25 | The pin fades up and rises 8 px (the book's reveal, pin first) |
| 0.2 → 0.7 | The five letters rise out of their masks, translateY 110 % → 0, 75 ms apart in time terms (`p` offsets 0.06) |
| ≥ 0.85, then by time | **The Signal dot lights** (opacity and one pulse, 800 ms). It lights last, always |

The scrub value goes through the critically damped smoothing, so there is no jitter. Total on a normal scroll: about the 1 s of `duration.reveal`.

**Pointer.** The letter under the pointer lifts 12 px, its neighbours 5 px, 150 ms, and they settle on leave (pointer devices only, off with reduced motion). The whole lockup is a link labelled "Back to top": click scrolls to the top (`scrollTo` smooth, instant with reduced motion). Its target is huge, so it is also reachable by keyboard (`Enter`), with the focus ring drawn as a 2 px Chalk rounded rectangle around the lockup.

**Never.** No stroke trace, no recolour, no shadow or glow, no moving the dot, no rotation, no outline version, no typed text. Chalk lockup with the Signal dot on Black.

**Reduced motion.** The lockup is simply there, dot lit and still. A small court-line `DrawIn` behind it (a pitch in `line.divider`) draws once on view and is drawn already with reduced motion.

## 7 · The other effects

### 7.1 Page transitions: the bank

`TransitionLink` replaces `next/link` on the site. On click: (1) the bank covers (six columns, 250 ms each, 30 ms apart, Black, translateY 100 % → 0 from the bottom); (2) the route changes behind it and scroll goes to the top; (3) the destination name and the small Pin show for 120 ms; (4) the bank lifts away the same way (top to bottom); (5) the new page's hero lines rise (`TextReveal`). About 0.9 s (400 cover, 120 hold, 400 lift). The corner Pin and the Menu pill sit above the bank, so they never move. Focus goes to the new `<h1>` (`tabIndex={-1}`) and a polite live region announces the new title. Modified clicks (⌘, Ctrl, middle) and external links go through normally. If the destination is the same page, only the hash scrolls. No JavaScript: plain navigation. Reduced motion: a 150 ms fade.

Why not the View Transitions API: its default is a cross-fade, and a shaped wipe needs `clip-path`, which we do not animate.

**Built, 23 Dec (§19.2 point 5):** there is no `TransitionLink`; one click listener in `features/site/shell/Transition.tsx` takes every internal `/website` link, and the bank is two-toned.

### 7.2 Text reveal

- **Hero and section headlines:** `TextReveal` (exists): each line rises out of its own mask, `duration.enter`, 75 ms apart. Hero on load, others on view.
- **One statement per site** (Home) painted word by word on scroll (`StatementPaint`).
- **Nothing else.** Body text, captions and help guides do not animate. People are reading.
- Whole text keeps its accessible name; split pieces are `aria-hidden`.

### 7.3 Scroll reveal

`Reveal` (exists) for content blocks (16 px rise, `duration.enter`, `index` × 75 ms inside a row). Not for photos, rows, the stage, the menu or the footer: those have their own moves. Photos arrive with the depth effect (§2.4). Count: at most one `Reveal` group per screen height.

### 7.4 Hover

Pointer devices only (`@media (hover: hover)`); everything hover can do, focus can do.
1. **Label roll** on nav links, text buttons and menu links: two stacked copies, the label slides up one line height and the copy arrives, 250 ms (`LabelRoll`).
2. **Buttons:** a solid tone step, 150 ms. The Signal button steps to its pressed tone; no glow.
3. **Cards:** the card lifts 4 px; the photo inside its frame grows to 1.04; 400 ms. The frame never changes size.
4. **Rows** (menu, help list, sports): the row's hairline fills left to right (`scaleX` 0 → 1, origin left, 250 ms), the title shifts 12 px, an arrow slides in.
5. **Status chips** and the Live dot never react to hover.

### 7.5 Click

1. **Press:** scale 0.97 within 100 ms and back (150 ms). Every pressable.
2. **Chalk ring:** on primary buttons and the gallery only, one hairline ring grows from the click point (scale 0.4 → 1.4, opacity 0.6 → 0, 400 ms) and is gone. Pointer devices only. No confetti, no sound.
3. **Menu button** turns into Close (label roll, 250 ms).
4. **The refund dial** (Players page): choosing Flexible, Moderate or Strict re-prices a real example; the digits roll (translateY 180 ms, 20 ms apart from the right), as docs/05 §10 says.
5. **Waitlist forms** keep the coming-soon page's behaviour (another agent); reuse, do not rebuild.

### 7.6 Cursor (pointer devices only)

The system cursor stays everywhere. A custom cursor appears only inside regions that opt in with `data-cursor`:
- `data-cursor="drag"` (galleries): a 72 px Chalk disc with a Black "Drag" label replaces the pointer; it scales in from 0.17 in 250 ms and follows on the critically damped spring.
- `data-cursor="view"` (photo cards that open a page): the same disc, label "View".
- Links elsewhere: no follower. A 12 px Chalk dot may trail on links only if QA finds the site flat without it.
- The dot is Signal only over a Live element.

Off, entirely, for touch (`pointer: coarse`), for reduced motion, and while a keyboard is in use. Never `cursor: none` on `body`, text, forms or buttons. `Magnetic` (exists, `pull` 0.2) leans the main buttons.

### 7.7 Backgrounds

Black, Night bands, the mown stripes (two places), court lines drawn on. The night map in the hero is the one rich background and it is a drawing. No video, no WebGL, no particles.

**Replaced, 23 Dec (owner, 07:11 and 07:44; §19.2 point 2):** no night map, beams or mown stripes, and no dot, halftone, pixel, LED or particle field in any strength. The rich grounds are the brand book's night photographs in the brand's frames, moving only with the scroll (±16 px); words never sit on a photo and there are no scrims. Canvas and WebGL are allowed where they earn their weight; none is used yet.

## 8 · Page by page (headlines and sections are in `content.md`)

- **Home.** Hero (the pinned stage, lights-on climax) · From phone to pitch (pinned phone, four steps) · Green means it's on (the six statuses, symbol + label, one Live dot) · Play tonight (Pin container photo) · Fill your arena (Night panel with the real `/m/` screen) · Join or start a tournament (bracket line art drawn on) · Whatever you play (the sports marquee) · See what you pay (the refund dial) · Tap the green dot (waitlist button) · footer.
  - **Built, 23 Dec:** §19.2 point 8 has the order as built and what changed (the hero photo, the status board on the courts, visual cards for the money).
- **Players.** The same hero language, smaller; find, book, pay (Paystack), check in, team, **See your refund first** (the dial from the owner's experiment: the best idea in that file), tournaments, invite, questions (accordion), call to action.
- **Arena owners.** Seventeen sections in `content.md`: group them into four stage-sets (Run it · Get paid · Grow · Trust) so the page has a rhythm: one sticky phone or dashboard frame per set, and the owner-side motion language is the same but with the Night ground. The sponsored loop (`motion.sponsored`) can be shown once as the "Promote your arena" demo: paid listings move, unpaid stay still.
- **Tournaments.** Brackets drawn with `DrawIn`; a spots-left meter (`scaleX`, linear); join and host paths.
- **About.** Calm: text, one photo in an Arch, no stat rows.
- **Help.** §11.
- **Privacy and Terms.** Plain text pages: no reveal, no motion beyond the shell. A guide-style progress hairline is allowed.

## 9 · Galleries

Real app screens, not mock-ups. Every section of `content.md` names the prototype screen to show (`/phone/<route>`, `/m/<route>`). They exist as pages and as captures in `studio/shots/`.

**Capture, once, by script** (`scripts/capture-website-screens.mjs`, new, owned by the build): Playwright against the built `/phone/` at 390 × 844 (device scale 2) and `/m/` at 1280 × 800, with the mock clock fixed (the app already has one), writing `apps/web/public/website/screens/<name>-480.webp` and `-960.webp` (quality 80). The routes are the ones in `content.md`. Re-run it after any app screen changes, so the website never shows a stale screen. Frames: a phone frame in `surface.raised` with a 36 radius and a hairline (no shadow), or a desktop frame with a hairline.

**The track (`Gallery`).**
- Horizontal, slides 1 per 1.5 viewport widths on desktop, 85 % on mobile, 24 px gap, snap to start, the current slide at scale 1, the others at 0.94 (a transform tied to distance).
- Pointer devices: drag with the spring and projection of §2.3, the "Drag" disc cursor, rubber band at the ends.
- Everyone: 44 px **Previous** and **Next** buttons, `←` `→` keys when the track has focus, `scroll-snap-type: x mandatory` as the base layer, so touch and no-JS work natively.
- A 2 px hairline progress track under it (`scaleX`, linear). Captions are real text under each screen, never on the picture.
- Reduced motion: no spring, instant snap, no scale difference, no cursor.
- `role="region"`, `aria-roledescription="carousel"`, each slide `role="group"` with "3 of 7". Off-screen slides `aria-hidden` only if not focusable.

**Where galleries appear.** Home "From phone to pitch" (the pinned phone, not a track); Players "Every screen" (a track of 6 to 8 phones); Owners "Run it" (a desktop `/m/` frame with a small phone beside it); Help guides (a single screen per step, no track).

**Photo galleries.** The arena photos are a short grid, not a track: Pin, Arch and rounded containers, one Pin per layout. Hover gives the 1.04 growth; there is no carousel of photos.

## 10 · Marquees

- **Sports marquee** (Home "Whatever you play"): 5-a-side · Basketball · Tennis · Volleyball · Padel · Track · Swimming, each with its court-from-above icon, Sora 800 capitals at 40 px, a Stone dot between items. 40 px/s, linear, `translateX(0 → −50 %)` on a duplicated list, left. A second row, **Find · Book · Play · Share**, runs the other way at the same speed in Stone (decorative, `aria-hidden`).
- **Rules.** The duplicate set is `aria-hidden`; the visible set is the real list for screen readers, as a plain `<ul>`. Paused when off screen (`IntersectionObserver`), on hover and on focus within. Reduced motion: no animation, the items wrap into a static row. It counts as an ambient animation (at most 2 on screen with the Live dot).
- **Never** results, partners, press or counts in a marquee unless they are real and come from the product.

## 11 · The help centre

URLs and copy are in `content.md`: `/website/help/` (index), `/website/help/players/` and `/website/help/owners/` (group lists, added by the content agent), `/website/help/<group>/<guide>/` (30 guides).

- **Help is the calm part of the site.** The same shell, menu and footer, but quieter: no pinning, no marquee, no cursor effects, only `TextReveal` on the page title and `Reveal` on lists. People come here to get something done.
- **Index:** a title, a big search field (44 px+, Sora 17, filters the 30 guides as you type, results rise in 30 ms apart; empty state "Nothing matches …"), two group doors (Players, Arena owners), "Start here" (six guides), "Talk to a person" (WhatsApp and email). No numbers of "articles" unless exact.
- **Group page:** the group's name, a list of its guides as rows (the row hover of §7.4), grouped by the content agent's categories (Get started · Find an arena · Book a slot · …).
- **Guide page** (the template that repeats 30 times): breadcrumb (Help / Players / Book a slot) · title · one line · "5 steps" · a two-column body: steps on the left (numbered because the order matters, Sora 600 titles, 17 px text), the **real screen** for each step on the right in a sticky phone frame that cross-fades (250 ms) as each step reaches the middle of the viewport; tips; related guides; Previous and Next; the "Still stuck? Talk to a person" band. A 2 px progress hairline at the top. On mobile the screen sits under each step. The "Open it in the app" button points at the waitlist until the app is in the stores.
- **A guide screen is one capture per step**, taken by the same script (§9).
- **Access.** Headings in order (one `<h1>`, steps are `<h2>`), steps in an `<ol>`, images have alt text that says what the step shows, search has a label and a live result count (`aria-live="polite"`).

## 12 · Sitemap

The studio baseline holds; the content agent's additions (the two help group lists, Terms, 404) are right. Nothing is renamed.

```
/coming-soon/                         separate page (another agent), the front door until launch
/website/                             Home
/website/players/                     For players
/website/owners/                      For arena owners
/website/tournaments/                 Tournaments
/website/about/                       About
/website/help/                        Help centre (index, search, two groups)
/website/help/players/                group list (added)
/website/help/owners/                 group list (added)
/website/help/<group>/<guide>/        one guide per feature, 30 in all
/website/privacy/                     Privacy (needs a lawyer's review)
/website/terms/                       Terms (added; needs a lawyer's review)
(overlay)                             the full-screen menu, on every page
(not found)                           404, "That page is offside"
```

**Pages I think are missing.**
1. **A designed share image for every page** (and every guide): `og:image` at 1200 × 630, built from the same components (the Pin, a Night panel, the page's headline in Sora 800 capitals), because the owner's rule is that anything shared goes out as its designed card. Without it a WhatsApp link to a guide is a bare link. Generate them at build, one per route.
2. **`sitemap.xml`, `robots.txt` and the 404 as a static file.** The site is a static export on Netlify; `404.html` must exist.
3. **No separate menu page.** The menu is an overlay; for no-JS and crawlers the footer already lists every page, which is enough.
4. **Not needed:** a contact page (email and WhatsApp live in Help and the footer), a press page (we never invent press), a pricing page (no fees to state), a blog.

## 13 · Wireframes

Desktop at 1440 unless stated. `▒` is a solid Night panel, `█` is a Black bank column, `●` the Signal dot, `◉` a lit Live Pin, `○` an Available pin (open ring), `┄` a hairline.

### 13.1 Home

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [pin]                                     [Get the app ●]  [ Menu ≡ ]   │ floating header, hides on scroll down
│                                                                         │
│  THERE'S A GAME                  ┌──────── night map (the stage) ─────┐  │ pinned: 4 screens of scroll
│  NEAR YOU                        │  ╲  streets draw on                 │  │
│                                  │     ○ pin drops   ○   ◉(live)       │  │
│  Find, book, play and share.     │   ◉        ●you        ○       ○    │  │
│  Starting in Lagos.              │        ┌─────────────────────┐      │  │
│  [ Get the app ]  See how it works     │ Yaba Court · Live · 8    │      │  │ peek card (the prototype's mock arena)
│                                  │        └─────────────────────┘      │  │
│  ▬▬▬▬  ▭▭▭▭  ▭▭▭▭  ▭▭▭▭  Find · Book · Play · Share         scroll ↓   │  │
│  ░░░░ mown stripes (two close tones) along the bottom ░░░░░░░░░░░░░░░░  │
└─────────────────────────────────────────────────────────────────────────┘
   climax of the pin: every ○ becomes ◉ in order of distance; "IT'S ON RIGHT NOW"

┌─────────────────────────────────────────────────────────────────────────┐
│  FROM PHONE TO PITCH           ┌───────────────┐   1  FIND               │ pinned phone, steps change beside it
│  Everything a game needs.      │  ┌─────────┐  │      Every court near   │
│                                │  │ screen  │  │      you, the live ones │
│                                │  │ (cross- │  │      lit.               │
│                                │  │  fades) │  │   2  BOOK ┄┄┄┄┄┄┄┄┄┄    │
│                                │  └─────────┘  │   3  PLAY ┄┄┄┄┄┄┄┄┄┄    │
│                                └───────────────┘   4  SHARE ┄┄┄┄┄┄┄┄┄    │
├─────────────────────────────────────────────────────────────────────────┤
│  GREEN MEANS IT'S ON                                                    │
│  ◉ Live   ○ Available   ✓ Booked   ▮▮▮ Full   ? Ask   ▬ Closed          │ six statuses: symbol + label, 30 ms apart
├─────────────────────────────────────────────────────────────────────────┤
│  ╭───────────╮  PLAY TONIGHT, NEAR YOU        ▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒▒ │
│  │  (Pin)    │  A game tonight, not next      ▒  FILL YOUR ARENA        ▒ │
│  │  photo    │  week.   [ For players → ]     ▒  EVERY NIGHT            ▒ │
│  ╰───────────╯                                ▒  [owner screen /m/]     ▒ │
├─────────────────────────────────────────────────────────────────────────┤
│  JOIN OR START A TOURNAMENT   ┄ bracket draws on ┄          [ See → ]    │
├─────────────────────────────────────────────────────────────────────────┤
│  WHATEVER YOU PLAY                                                      │
│  5-A-SIDE · BASKETBALL · TENNIS · VOLLEYBALL · PADEL · TRACK · SWIMMING ▶  │ marquee 40 px/s
│  ◀ FIND · BOOK · PLAY · SHARE · FIND · BOOK · PLAY · SHARE · …          │
├─────────────────────────────────────────────────────────────────────────┤
│  SEE WHAT YOU PAY   [ Flexible | Moderate | Strict ]   you get back ₦…  │ the refund dial
├─────────────────────────────────────────────────────────────────────────┤
│  TAP THE GREEN DOT                     [ Join the waitlist ]            │ the one Signal button
│  Launching in Lagos                                                     │
├─────────────────────────────────────────────────────────────────────────┤
│  columns: Play · Run an arena · ARENA · Contact                         │ the footer, sticky, uncovered by the page
│  ┌─┐                                                                    │
│  │▲│ A  R  E  N  A ●   ← the lockup, full width, letters rise, dot last │
│  └─┘                                                                    │
│  © 2026 ARENA · Lagos                                                   │
└─────────────────────────────────────────────────────────────────────────┘
```

### 13.2 A user-group page (Players; Owners follows the same skeleton)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [pin]                                   [Get the app ●]  [ Menu ≡ ]     │
│  PLAY TONIGHT,                          ┌─────────── Pin container ──┐   │
│  NEAR YOU                               │      night-game photo      │   │ one Pin per layout
│  Find a court, book a slot,             │   ┌───────────┐ ◉ Live 8   │   │ the photo sits inside the head,
│  check in and play.                     │   │ solid band│            │   │ caption on a solid band under it
│  [ Get the app ]  See how it works      └───┴───────────┴────────────┘   │
├─────────────────────────────────────────────────────────────────────────┤
│  FIND A GAME NEAR YOU      Map · List · Sport · Distance · Price · …     │ section = headline + line + items
│  ┌───────────┐  Every court near you, the live ones lit.                 │ + the real screen in a phone frame
│  │ /explore  │                                                           │
│  └───────────┘                                                           │
├──────────── (BOOK · PAY · CHECK IN · TEAM: the same band, phone on alternate sides) ───┤
│  SEE YOUR REFUND FIRST                                                   │
│  [ Flexible ] [ Moderate ] [ Strict ]   a ₦ example, digits roll         │ the dial: a real control
│  ┄ a hairline timeline: when you cancel → what you get back ┄            │
├─────────────────────────────────────────────────────────────────────────┤
│  EVERY SCREEN   ◀ [phone][phone][phone][phone] ▶   ━━━━━━━━━ progress    │ Gallery, "Drag" disc cursor
├─────────────────────────────────────────────────────────────────────────┤
│  QUESTIONS   ▸ Do I pay upfront?  ▸ What if I miss a game?  …            │ accordion: the panel opens at once,
│  TAP THE GREEN DOT   [ Join the waitlist ]                              │ its text fades and rises 8 px, 250 ms
│  footer                                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### 13.3 The menu page (open, desktop)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [pin]                                                    [ Close ✕ ]    │ both stay put above the bank
│                                                                         │
│  HOME                    Start here           ┌────────────────────┐   │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄    │  ▒ night photo ▒   │   │ cross-fades to the row in focus
│  FOR PLAYERS  ●          Find, book, play     │  ▒ (rounded 24) ▒  │   │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄    └────────────────────┘   │
│  FOR ARENA OWNERS        Fill your arena      PICK YOUR SIDE            │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄    I play        Find a game →  │
│  TOURNAMENTS             Join or start one    I run an arena Fill it →   │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄                                │
│  ABOUT                   Why ARENA                                       │
│  ┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄                                │
│  HELP                    Guides for everyone                             │
│                                                                         │
│  Help centre · Guides for players and arena owners                      │
│  [ Get the app ● ]   Launching in Lagos              © 2026 ARENA · Lagos │
└─────────────────────────────────────────────────────────────────────────┘
 (● marks the current page with its Live dot; the rows rise 30 ms apart)
```

### 13.4 The help-centre index

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [pin]                                                    [ Menu ≡ ]     │
│  HELP FOR EVERY GAME                                                    │
│  Guides for players and arena owners.                                   │
│  ┌──────────────────────────────────────────────────────────────┐      │
│  │ Search the guides                                        ⌘K  │      │ 56 px field, label, live result count
│  └──────────────────────────────────────────────────────────────┘      │
│  PICK YOUR GUIDE                                                        │
│  ┌──────────────────────────┐  ┌──────────────────────────┐            │
│  │ PLAYERS                  │  │ ARENA OWNERS              │            │ two Night cards, the lift on hover
│  │ Find, book, play, share. │  │ Run your arenas, bookings │            │
│  │ 15 guides            →   │  │ and payouts.  15 guides → │            │
│  └──────────────────────────┘  └──────────────────────────┘            │
│  START HERE                                                             │
│  Book a slot ┄┄┄┄┄┄┄┄┄┄┄┄┄ Pay and refunds ┄┄┄┄┄┄┄┄┄┄┄┄┄ …   (6 rows)  │
│  TALK TO A PERSON      [ Chat on WhatsApp ]  [ Email us ]               │
│  footer                                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

### 13.5 A guide page

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ━━━━━━━━━━━━━━━━━━━━━━ progress hairline (scaleX, linear) ━━━━━━━━━━━━━━ │
│ [pin]                                                    [ Menu ≡ ]     │
│  Help / Players / Book a slot                                           │
│  BOOK A SLOT                                                            │
│  Pick a time and pay.   5 steps                                         │
│                                                                         │
│  1  Pick your arena                      ┌─────────────┐               │ the phone is sticky;
│     Open Explore and tap an arena.       │  ┌───────┐  │               │ its screen cross-fades as
│  2  Choose a day and a slot  ← in focus  │  │screen │  │               │ each step reaches the middle
│     Slots in free tones…                 │  │ for   │  │               │
│  3  Check the price                      │  │ step 2│  │               │
│  4  Pay with Paystack                    │  └───────┘  │               │
│  5  You're locked in                     └─────────────┘               │
│                                                                         │
│  TIPS  · …                    RELATED GUIDES  → Pay and refunds  → …    │
│  ◀ Previous guide                                   Next guide ▶        │
│  STILL STUCK?  Talk to a person.   [ Talk to us ]                       │
│  footer                                                                 │
└─────────────────────────────────────────────────────────────────────────┘
```

## 14 · Components

**Reuse first.** Another agent is building the reusable motion pieces in `apps/web/features/site/motion/` for the coming-soon page right now: `Reveal`, `TextReveal`, `Magnetic`, `DrawIn`, `useReveal`, `useReduceMotion` and `motion.module.css`. **The website reuses and extends those; it does not start a second set.** New motion pieces below are added to that same folder and exported from its `index.ts`, so the coming-soon page can use them too. `features/website/` holds composition only: the shell, the loader, the menu, the footer logo, the transition, the sections and the help pages. Existing site parts to reuse as they are: `features/site/Stage.tsx`, `Hero.tsx`, `anim.ts`, `scenes.ts`, `Roll.tsx` (the digit roll), `Waitlist.tsx`, `StoreLinks.tsx`, `Faq.tsx`, `AppPreview.tsx`; `@arena/brand` (`Logo`, `LOCKUP`, `WORDMARK`, `MapPin`, `StatusSymbol`); `@arena/ui-web` (`Button`, `StatusBadge`, `Icon`, `Glass`, `spring()`); `@arena/copy` (`en.site`, the content agent's `site.ts`).

**Names.** The primitives the brief names (`TextReveal`, `Reveal`, `Magnetic`, `Marquee`, `Gallery`, `Cursor`) live in `features/site/motion/` and are re-exported from `features/website/motion.ts`, with `PageTransition` from `features/website/transition/`, so website code imports from one place.

**One timing rule for all of it.** Components read `motion` from `@arena/tokens` (or the CSS custom properties `--duration-*`, `--easing-brand`); no raw milliseconds or curves. Each has a reduced-motion path in its CSS module.

### 14.1 Already built (in `features/site/motion/`), used as they are

| Component | What it does | Props |
|---|---|---|
| `TextReveal` | A headline whose lines rise out of their own masks, 75 ms apart | `lines: readonly string[]` · `as?` · `id?` · `on?: "load" \| "view"` · `delay?: number` (steps) · `className?` · `lineClassName?` |
| `Reveal` | A block that rises 16 px and fades in on view | `as?` · `index?: number` (stagger step) · `className?` · `children` |
| `Magnetic` | A control that leans toward the pointer, pointer devices only | `pull?: number` (0.2) · `block?: boolean` · `className?` · `children` |
| `DrawIn` | Court lines that draw on when scrolled to (`stroke-dashoffset`) | `viewBox` · `preserveAspectRatio?` · `className?` · `children` (shapes with `pathLength={1}`) |
| `useReveal` / `useReduceMotion` | Scroll-reveal state; the reduced-motion setting, safe through hydration | none |

### 14.2 New motion primitives (add to `features/site/motion/`)

| File | What it does | Props |
|---|---|---|
| `Marquee.tsx` | A linear, looping row on a duplicated list; pauses when off screen, hovered or focused; static and wrapped under reduced motion | `items: ReactNode[]` · `speed?: number` (px/s, 40) · `direction?: "left" \| "right"` · `separator?: ReactNode` (Stone dot) · `gap?: string` (token) · `ariaLabel?: string` |
| `Gallery.tsx` | The gallery: drag with a critically damped spring, velocity projection and rubber band, with scroll-snap as the base layer, buttons, keys and a progress hairline | `children: ReactNode[]` · `ariaLabel: string` · `slideWidth?: "viewport" \| number` · `gap?: string` · `cursorLabel?: string` ("Drag") · `onIndex?: (i: number) => void` |
| `Cursor.tsx` | The one custom cursor: a Chalk disc with a label, shown only inside `[data-cursor]` regions, pointer devices only; mounted once in the shell | none. Regions set `data-cursor="drag\|view"` and optional `data-cursor-label` |
| `useScrollProgress.ts` | Scroll progress 0 → 1 of an element through the viewport, passed through the critically damped smoother | `ref` · `{ start?: number; end?: number; omega?: number }` → `MotionValue<number>` |
| `ScrollDepth.tsx` | The photo parallax: moves its child by `depth × travel`, capped at ±32 px, with the 1.08 → 1.0 settle | `depth: 0.1 \| 0.25 \| 0.45` · `max?: number` (32) · `settle?: boolean` · `children` |
| `StatementPaint.tsx` | One statement whose words step Stone → Chalk as the scroll passes them | `text: string` · `as?` · `className?` |
| `LabelRoll.tsx` | The hover and focus label roll for links and buttons | `children: string` · `className?` |
| `useChalkRing.ts` | The click ring on `[data-chalk-ring]` elements, pointer devices only | none (delegated listener, mounted once in the shell) |
| `Mask.tsx` | A single clip box (`overflow: hidden`) used by `TextReveal`, the footer letters and the menu rows | `as?` · `className?` · `children` |
| `Frame.tsx` | The brand's picture containers: Pin, Arch, rounded; takes a `/tiles` name and emits `srcset` at 480 and 960 | `shape: "pin" \| "arch" \| "rounded"` · `tile: TileName` · `alt: string` · `sizes: string` · `priority?: boolean` · `caption?: ReactNode` (set on a solid band) · `depth?: 0.1 \| 0.25 \| 0.45` |
| `ScreenFrame.tsx` | A captured app screen in a phone or desktop frame (hairline, no shadow) | `screen: ScreenName` · `device: "phone" \| "desktop"` · `alt: string` · `priority?: boolean` |

### 14.3 The website itself (`features/website/`)

```
features/website/
  index.ts
  shell/
    WebsiteShell.tsx     the layout every /website route sits in
    Header.tsx           Live Pin + Get the app pill + Menu pill; hides on scroll down
    SkipLink.tsx         "Skip to content", first tab stop
    RouteAnnouncer.tsx   polite live region + focus to the new <h1>
  loader/
    Loader.tsx           the first-visit brand reveal (§4.1)
    useLoaderGate.ts     once per session, skip rules, the "ready" signal
  transition/
    PageTransition.tsx   provider + the bank overlay (§7.1)
    TransitionLink.tsx   the link every internal anchor uses
    Bank.tsx             six Black columns; also used by the menu and the loader exit
  menu/
    MenuPage.tsx         the full-screen dialog (§5)
    MenuButton.tsx       the Menu / Close pill
    menu-data.ts         the six rows, the two sides, from `en.site`
  footer/
    Footer.tsx           the link columns, the legal line, the sticky curtain
    FooterLogo.tsx       the big animated lockup (§6)
    glyphs.ts            splits WORDMARK.d into the five letters
  sections/              Hero, HowItWorks, StatusWall, DoorPanel, RefundDial, SportsMarquee,
                         ScreensGallery, SideBySide, Faq (wraps site/Faq), WaitlistCta, ClimaxStage
  help/
    HelpIndex.tsx · GroupList.tsx · GuidePage.tsx · GuideSteps.tsx · HelpSearch.tsx · ProgressHairline.tsx
  website.module.css     page-level layout only; no colours, sizes or durations of its own
```

| Component | What it does | Props |
|---|---|---|
| `WebsiteShell` | Mounts the skip link, `Loader`, `PageTransition`, `Header`, `MenuPage`, `Cursor`, `<main id="main" tabIndex={-1}>` and `Footer` around every `/website` route | `children` |
| `Header` | The only persistent chrome. The Menu pill may be `Glass variant="control"`; the Signal pill is the page's one main button, so it is hidden when the page already shows one in view | `showCta?: boolean` (true) |
| `Loader` | §4.1. Black layer over rendered content; sequence by time with the ready gate; skip by key, click or Escape | `minMs?: number` (1000) · `maxMs?: number` (2000) · `ready?: Promise<void>` · `once?: "session"` |
| `PageTransition` | §7.1. Provides `usePageTransition()` → `{ go(href, label), covering }` | `children` |
| `TransitionLink` | An anchor that runs the bank before navigating; passes through modified clicks and externals | `href: string` · `label?: string` (destination name shown while covered) · anchor props |
| `Bank` | Six solid columns that cover or uncover, 250 ms each, 30 ms apart; transform only | `state: "covered" \| "open"` · `from?: "bottom" \| "top"` · `onDone?: () => void` |
| `MenuPage` | §5. Dialog with focus trap, `inert` page behind, scroll lock, six rows, photo panel, sides, Get the app | `open: boolean` · `onClose: () => void` · `items: MenuItem[]` (`label`, `line`, `href`, `tile`) · `sides: Side[]` · `help: { label: string; line: string; href: string }` · `getApp: { label: string; href: string }` |
| `MenuButton` | A 44 px pill that reads Menu or Close with the label roll | `open: boolean` · `onToggle: () => void` · `controls: string` (dialog id) |
| `FooterLogo` | §6. The lockup across the content box, letters rise from masks, dot lights last, pointer lift, back to top | `className?` · `onTop?: () => void` |
| `Footer` | Sticky curtain footer: columns from `content.md`, `FooterLogo`, the legal line | `columns: FooterColumn[]` · `legal: string` |
| `Hero` (sections) | Wraps `features/site/Hero` (the pinned stage) with the lights-on climax and the headline | `headline: string[]` · `line: string` · `ctas: Cta[]` |
| `StatusWall` | The six statuses, symbol and label, one Live dot; staggered 30 ms | `items?: Status[]` |
| `RefundDial` | The refund control: three policy buttons (radio group) re-price a real example; digits roll | `policies: Policy[]` (from `@arena/mocks`) · `price: number` (naira, from the mock arena) |
| `DoorPanel` | A big link panel to a group page (photo in a `Frame`, headline, arrow) with the card hover | `href` · `tile` · `title` · `line` · `cta` |
| `SideBySide` | A text block and a `ScreenFrame` or `Frame`, alternating sides on desktop | `flip?: boolean` · `title` · `line` · `items?: string[]` (shown with " · ") · `children` |
| `SportsMarquee` | The two-row sports and pillars marquee | `sports: Sport[]` |
| `ScreensGallery` | A `Gallery` of captured screens with captions | `screens: { screen: ScreenName; caption: string }[]` · `ariaLabel: string` |
| `HelpSearch` | A labelled search over the 30 guides with a live count and a "Nothing matches" empty state | `guides: GuideMeta[]` |
| `GuidePage` | The guide template: breadcrumb, title, steps beside a sticky phone, tips, related, previous and next, "Still stuck?" | `guide: Guide` (steps with `screen`, `title`, `body`) · `group: "players" \| "owners"` |
| `ProgressHairline` | A 2 px linear progress line of the page's scroll | none |

## 15 · Performance and accessibility budgets

The site is a static export on Netlify and runs on mid-range Android over mobile data (docs/05: a Moto G or Tecno Camon class phone). These are budgets to build against, not measurements.

**Speed.**
- **LCP ≤ 2.0 s** on desktop broadband and **≤ 2.5 s** on a Moto G on Fast 4G. CLS 0. INP ≤ 200 ms. Lighthouse ≥ 95 on mobile for Performance, 100 for Accessibility and SEO (the landing spec, PW3).
- The LCP element is the hero headline or the stage's first frame, in the server-rendered HTML, under the loader layer. The loader never gates it.
- **JavaScript:** home ≤ 180 KB gzipped on first load (the stage and gallery chunks load after the headline paints, via dynamic import), a guide page ≤ 120 KB, text pages ≤ 100 KB. Use `LazyMotion` with `domAnimation` and the `m` component for everything except the stage; do not add GSAP, Lenis, Three or a Lottie player.
- **Images:** from `/tiles` as **WebP at 480 and 960 wide**, `srcset` and `sizes` on every one, `loading="lazy"` and `decoding="async"` except the single hero image (`priority`). Measured sizes today: 480 px files are 10 to 37 KB, 960 px files are 35 to 131 KB. Budget: hero photo ≤ 60 KB, any other ≤ 40 KB on mobile, home total ≤ 1.2 MB over the wire. Captured app screens follow the same 480 and 960 rule at WebP quality 80 (about 20 to 60 KB each). Width and height on every image (no shift). No video; no animated GIF.
- **Fonts:** Sora variable through `next/font`, Latin subset, only the 400, 600 and 800 weights in use, preloaded, `display: swap`. The logo is paths, so it needs no font.
- **Animation cost:** transform and opacity only; `will-change` set only while something moves; no more than two ambient animations on screen; `IntersectionObserver` pauses off-screen marquees and the stage's idle pulse; the Live dot uses one shared animation value.
- **Save-Data and weak devices:** no cursor, no marquee, no parallax, 480 px images only, the stage as stills. The check is `navigator.connection.saveData` or a low `hardwareConcurrency`/`deviceMemory`, and it degrades to the reduced-motion version.

**Accessibility.**
- **A skip link** ("Skip to content") is the first tab stop on every page and moves focus to `#main`.
- **The menu is a dialog:** `role="dialog"`, `aria-modal`, a focus trap, the page behind `inert`, Escape closes, focus returns to the Menu pill, scroll locked without shift.
- **Cursor effects are off on touch and with reduced motion** (and the system cursor is never hidden outside opted-in regions).
- **Focus is visible** everywhere: the 2 px ring with a 2 px offset, never removed, never hidden behind the header (scroll padding top 96 px).
- **Targets ≥ 44 px**, body text ≥ 16 px (we set 17), contrast AA (Chalk on Black and Night is AAA; Stone only on Black; Black on Signal for buttons; Signal text only on Black).
- **Status is symbol plus label,** never colour alone. Every icon-only control has a name.
- **Route changes** are announced and move focus to the `<h1>`; headings run in order; landmarks are `header`, `nav` (the footer's), `main`, `footer`; the menu overlay is a labelled dialog.
- **Motion:** `prefers-reduced-motion` honoured by every piece (see §2.5); the carousel and marquee have pause controls via hover, focus and the static fallback; nothing flashes.
- **Text splits** keep an accessible name; decorative duplicates are `aria-hidden`.
- **Language and metadata:** `lang="en"` (Nigerian English spelling in copy is the content agent's), one `<h1>`, titles and descriptions from `content.md`, share images per page.

## 16 · Build order

1. **Foundations.** `WebsiteShell`, `Header`, `SkipLink`, `MenuPage`, `Bank`, `TransitionLink`, `Footer` with `FooterLogo`. The menu, transition and footer first, because every page needs them and they carry the signature shape.
2. **Primitives.** `Marquee`, `Gallery`, `Cursor`, `useScrollProgress`, `ScrollDepth`, `Frame`, `ScreenFrame`, `LabelRoll`, `Mask`, `StatementPaint`, `useChalkRing`. Add each to the kit page (`apps/web/app/design-system/`, Floodlight) and redeploy it in the same piece of work (owner rule, 22 Dec).
3. **Screen capture script** and the first set of screens.
4. **Home** with the stage and the lights-on climax, then **Loader**.
5. **Players** and **Owners**, then **Tournaments**, **About**.
6. **Help:** index, group lists, the guide template, search; then the 30 guides from content.
7. **Privacy and Terms,** 404, share images, `sitemap.xml`, `robots.txt`.
8. **QA:** reduced motion, touch, keyboard-only, a Moto G profile for the stage and the footer, no-JS. Audit every page against the unslop catalogue and `refactoring-ui` before the gate. Shoot to `studio/shots/website-<date>/` with the loader at 0, 300, 1000 and 1650 ms.

## 17 · Questions for the owner

1. **Display type above 56 px.** The 46 inspirations set headlines at a median 95 px; ARENA's six sizes stop at 56, and the footer logo is a drawing, not type. The brand book's own poster scale reaches 112 px (leading 0.94, tracking −1.2 %). **Proposal:** allow 112 px for the one hero headline on Home and the one on each group page (clamped down to 56 on phones), and keep 56 and 40 for everything else. **The build assumes 56 until you say yes;** the layouts hold at 56 and only gain weight at 112.
2. **Real photography.** The tile photos are Unsplash stand-ins. The brand wants real Lagos players on real courts at night. Do you want a shoot brief, or should we search further for licensed images before launch?
3. **A glide on scroll (Lenis).** 17 of the 45 templates add it. The default here is native scroll, smoothed in the effects only (cheaper, kinder to keyboards and anchors). Say if you want the inertia glide, and we add it behind a flag, off for touch and reduced motion.
4. **Parallax travel up to 32 px.** The brand says motion moves "a few pixels". 32 px is a site-only extension, scroll-linked only. Confirm or we cap at 16.
5. **The prototype on the public site.** The screens in the galleries are real captures of the working prototype. Do you want a "Try it in your browser" door to `/phone/` on the public site, or only for review?

**Answered, 01:26:** 1, yes (the home headline runs 56 to 118 px) · 5, yes (Try it in your browser, in the header and the menu). Still open: 2, 3 and 4 (built at 16 px).

## 18 · What this file assumed (so it can be checked)

- The loader is the brand reveal, not a chalk-line pin. This departs from the content draft on purpose (§4.1).
- The signature moment is the pins' status changing from Available (an open Pitch ring) to Live (the Signal badge), in order of distance. The logo's own dot is never shown unlit: before the reveal it is absent, then it comes on.
- No Lenis; no video; no WebGL; no grain; no gradients; no Chalk band; no theme switch on the website. **Changed 23 Dec:** canvas and WebGL are allowed where they earn their weight (the owner's clone rule); none is used yet.
- The text-line stagger is 75 ms (what `features/site/motion` already uses); lists use the token's 30 ms. If the owner wants one number, 30 ms is the token and the site would move to it.
- Numbers on the site are real or absent. The home "live" count appears only from the realtime feed; in the prototype the page carries no count.

## 19 · What was built (23 Dec 2026) and where it now differs

The frame and the home were built on 23 Dec between 00:45 and 08:15, after the owner's notes of 07:11 to 07:44: the references cloned closely, six parts in every section (§0.1), and no dot, halftone, pixel, LED or particle backgrounds. Local: `/website/` (`?splash=1` replays the loader, `?splash=0` skips it), any unknown `/website/…` address for the 404, `/kitchen-sink#website` for the parts. Where this section and an older one disagree, this one wins.

### 19.1 Where it lives

- **Routes:** `apps/web/app/website/`: `layout.tsx` (the frame), `page.tsx` (the home), `not-found.tsx`, and `[...missing]/page.tsx`, which the static export writes as `website/404/index.html`; Netlify serves it for every unknown `/website/*` with a 404 status (`scripts/build-design-site.mjs`).
- **Frame:** `apps/web/features/site/shell/`: `WebsiteShell`, `Transition` (the bank and every internal link), `Header`, `Menu`, `Footer`, `FooterLogo` with `glyphs.ts`, `Offside` (the 404), `pages.ts`.
- **Home:** `apps/web/features/site/home/`: `Home`, `HowSteps`, `StatusBoard`, `ScreenRise`, `Bracket`, `Rolling`.
- **Motion parts** added to `apps/web/features/site/motion/`: `Chars`, `LabelRoll`, `Reveal`, `ScrollDepth`, `Frame`, `Cursor`, and `tiles.ts`, which lists the brand book's photos at 480 to 1920 px, served from `public/website/photos/`.
- **Screens:** `public/website/screens/`: find, book, play and share at 390 and 780 px from the phone captures of 22 Dec; the owners' dashboard at 960 and 1600.
- **Words:** `packages/copy/src/site.ts` (`home`, `menu`, `footer`, and the new `tryIt`, `shell` and `home.money.items`).
- **Kit:** the kitchen sink's Website section (`apps/web/app/kitchen-sink/Website.tsx`). **Hub:** the Website card opens `/website/` in a new tab, with `public/hub/website.jpg`.

### 19.2 Where the build differs from §1 to §18

1. **References are cloned, not hinted at** (owner, 07:11 to 07:20). Each effect in §19.4 copies a measured move from a named reference. §18's "no WebGL" is lifted: canvas and WebGL are allowed where they earn their weight, and none is used yet.
2. **Backgrounds (§3, §7.7).** No night-map stage, no floodlight beams (`Ground` is not used on the website), no mown stripes, no Glass, and no dot, halftone, pixel, LED or particle field in any strength (owner, 07:11: "low quality"; 07:44: "looks like AI slop"). The rich grounds are the brand book's own night photographs, in the brand's frames: the poster rectangle (hero, live board), the Arch (players) and the Pin (the closing call). Words never sit on a photo; there are no scrims. Otherwise Black, Surface base for inset bands, and one Night panel.
3. **The signature (§1).** The hero is a poster headline above a wide floodlit court, and the Live Pin drops onto the lit court with one pulse; the city lighting up on the map is not on the website. "Lights on" now runs through three things that carry content: the pin landing in the hero, the six statuses lighting on the courts from above as their words paint in, and the footer's dot lit last.
4. **Display size (§3, §17 question 1).** The owner said yes at 01:26. The home headline is `clamp(56px, 8.2vw, 120px)`: 118 px at 1440, 84 at 1024, 56 at 390. Section headlines run 40 to 80. Everything else stays on the six sizes.
5. **The bank (§4.2, §7.1).** Each of the six columns is two solid lamps, Night leading and Black 60 ms behind (joyful-studies' two-layer wipe). They rise from the side of whatever was clicked, 30 ms apart and 250 ms each; the Pin and the page's name show while the page is covered; the route changes and the scroll resets underneath; the bank carries on up once the new page has painted (460 ms each way). Every internal `/website` link uses it through one click listener, so no page needs a `TransitionLink`.
6. **The menu (§5).** As planned, and the page names rise letter by letter (milastone), the Menu pill's two lines cross into a close mark, and the strip carries "Try it in your browser". Rows and type shrink on short windows, so the menu never scrolls at 1024 × 768 or 390 × 667.
7. **The footer (§6).** As planned: the sticky curtain, the scrubbed lockup, the dot last, letters lifting under the pointer, the Back to top link. The curtain runs on windows at least 768 px wide and 800 px tall; elsewhere the footer scrolls in and the lockup rises as it comes into view. No court-line drawing behind it.
8. **The home (§8, §13.1),** in order: the hero; From phone to pitch (a pinned phone, four real screens); Green means it's on (the status board on the courts from above); Play tonight (an Arch photo with the View cursor); Fill your arena (a Night panel, the real owners' dashboard laying itself flat); Join or start a tournament (the bracket drawn round by round to the champion's Pin); Whatever you play (the sports marquee with its pause button); See what you pay (three visual cards, owner 07:43: the price of a ₦12,500 slot, the refund preview, Paystack's ways to pay; the interactive refund dial stays for the Players page); Tap the green dot (a 160 px Signal circle beside a Pin-framed photo). No statement paint yet.
9. **Depth (§2.4, §17 question 4).** Built at the brand's ±16 px with a settle from 1.06; 32 only if the owner confirms.
10. **Try it in your browser (§17 question 5).** The owner said yes at 01:26. It sits in the header from 1024 px and in the menu at every size, opens `/phone/` in a new tab and says so.
11. **Photos (§3).** The brand book's night photographs stand in until real Lagos arenas are shot (`TODO(photos)` in the code); the `/tiles` set is not used on the website.

### 19.3 Six parts per section

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Loader | The lockup at 64 px | The Signal dot lighting at 1000 ms | Centred, then it lands on the header's lockup: one lockup on screen throughout | The hand-off onto the header, then the hero lines and photo rise | Once per visit; `?splash=1` and `?splash=0`; focus to the h1; page motion waits until it is gone | Black | Brand book ed. 2 p 59 (the sequence); the dark loader sheet before the page of omny and joyful-studies |
| Header | The lockup, 32 px | Try it in your browser (from 1024 px), the Signal Get the app pill, the Menu pill | One 72 px bar on the content width; lockup left, actions right | Leaves on the way down, returns on the way up; labels roll; the Menu pill's lines cross into a close mark | The skip link first; Get the app shows only once the page's own main button is out of view; 44 px targets; the new-tab note for screen readers | None at the top; solid Black and a hairline once the page has moved | sherbet, nightfold, okayish (floating header, colour step); oko, agenciex, janeb (label roll); milastone (menu pill) |
| Menu | Six page names in capitals, 24 to 56 px by window | A hint under each; the current page's dot; Pick your side; a strip with help, Try it and Get the app | 7 / 5 columns: rows left, a Night panel right; one column on phones | The bank rises from the menu's side, then each name rises letter by letter; the panel's photo follows the row in focus | A dialog: focus starts on the first row and stays inside, Escape closes, the page behind is inert; the other rows step back to Stone | Black; the Night panel with the brand book's photos | milastone (per-letter menu, menu pill); bungee (big staggered links); sherbet, nightfold (colour-step hover); joyful-studies (the bank) |
| Page change | Six columns of solid lamps | The Pin and the page's name | Six equal columns, full screen, staggered from the clicked side | Two tones, Night leading and Black 60 ms behind; it lifts as soon as the new page paints | The scroll resets under cover; focus to the new h1; the title announced; modified clicks, new tabs and same-page anchors pass through; reduced motion makes it instant | Night and Black | joyful-studies (two-layer wipe, the name on the cover); hoopss (a page switched behind a moving wall) |
| Footer | The lockup across the full width | The line, every page in columns, Email us, the legal line | Columns over the lockup over the legal line; it sits under the page's rounded foot | The page slides off it; the pin fades up, the five letters climb out of their line one after another, the Signal dot lights last; a letter lifts under the pointer | The lockup is the Back to top link; real links that work without JavaScript; reduced motion: standing and lit | Surface base | joyful-studies, spinn (curtain footer); cursr, spinn, joyful-studies, courtiva, oko (full-width wordmark rising into view); agenciex (the word in pieces) |
| Hero | THERE'S A GAME NEAR YOU, 118 px (56 on phones) | The line; Get the app (Signal); See how it works | 8 / 4 headline and aside above a 21:9 photo (16:9 on tablets, 4:5 on phones) | The lines rise out of their masks; the Live Pin drops onto the lit court with one pulse | Magnetic and ripple on the button; the photo loads first, 640 to 1920 px | Black; the brand book's floodlit court in the poster frame, depth 0.10, nothing written on it | courtiva (136 px capitals, lines rising 56 px); rotating-face (140 px capitals); varlon, oko, joyful-studies (rises of 54 to 60 px); nightfold (depth layers) |
| From phone to pitch | The phone with the real screen of the step in view | Four steps: number, title, line, a hairline that fills | 7 / 5 with the phone pinned on laptops; each step carries its own screen on phones | The screen slides to the next as each step crosses the middle of the window; the number lights | Real captures of the prototype; alt text per screen; no slide with reduced motion | Surface base band | sabi-yoga, sarofinance, bewildered-pentagon (a product block held while the copy scrolls) |
| Green means it's on | The courts from above, with status pins | The six statuses, symbol and word | 7 / 5: photo and legend | Each word lights Stone to Chalk as it scrolls up, and its pin drops onto its court, both ways | Every status is symbol and word; the pins measured onto the courts; all lit with reduced motion | Black; the brand book's aerial courts in a rounded panel | halvorne, oko, negativesplit (scroll-painted words), with ARENA's own map pins |
| Play tonight | The Arch photo, a hoop at night | Headline, line, the For players pill | 5 / 7: photo left, copy right | The View cursor over the photo; the photo drifts at depth 0.25 and grows to 1.04 inside its fixed frame | The photo link is out of the tab order (the pill is the link); label roll | Black; the Arch frame (places) | extended-moment, cursr (label cursor); nightfold (depth); joyful-studies (the pill fills Chalk) |
| Fill your arena | The real owners' dashboard | Headline, line, the For arena owners pill | One Night panel: heading and aside, then the screen full width | The screen lies back 14° and 48 px low, and lays itself flat as it scrolls in | Alt text from the copy; 960 and 1600 px; flat with reduced motion | Night (the page's one Night ground) | loop-launch, getpixl (product reveals) |
| Tournaments | The bracket | Headline, line, pill | Copy left, bracket right | The lines draw round by round from where each game came from; the winner's path is Chalk; the Pin rises at the end and its dot lights | Drawn already with reduced motion or without JavaScript | Black | The brand's line illustration (§3) and the dot lit last (§1) |
| Whatever you play | The moving row of sport pins and names | Headline and line | Full-width track under a head on the content width | Each sport's own court-from-above pin and name pass slowly at the hero's display size, one lap in 90 s | Its own pause button (WCAG 2.2.2); still with reduced motion | Black | okayish, spinn (slow marquees) |
| See what you pay | The main card's total, ₦12,875 | The refund card (you get back ₦6,144) and the Paystack card (Card · Bank transfer · USSD) | One tall card beside two stacked | The sums roll up digit by digit, rightmost first, the first time they show | A bare Stone icon and a title on each card (no tinted tile); tabular figures; real numbers from the prototype's rules; each sum read once by assistive tech | Surface base band; raised cards | milastone, spinn (counters); docs/05 §10 (rolling digits); the owner's visual cards (07:43) |
| Tap the green dot | The 160 px Signal circle, Join the waitlist | TAP THE GREEN DOT and the note | Copy and the dot left, the Pin-framed photo right | The circle leans to the pointer and ripples on press; the Pin frame drifts with the scroll | The header's Signal pill stays away while this is on screen | Black; the brand's Pin frame (once per layout) | Brand book (the Pin frame, Signal for the one main button); the site's Magnetic and Ripple (§7.5) |
| 404 | THAT PAGE IS OFFSIDE | One line; Go to Home (Signal); Open the help centre | Copy left, the pitch right | The offside line draws down the pitch, and the Live Pin steps in just past it | A noindex title; served with a 404 status | Black; a hairline pitch | The brand's line illustration; ARENA's own joke |

### 19.4 Effects and their references

| Effect | Where | Cloned from (measured live, 23 Dec) | Ours |
|---|---|---|---|
| Two-layer wipe | Page changes, the menu | joyful-studies (a lime sheet, then a near-black fill behind it) | Six columns, Night then Black 60 ms behind, 30 ms apart, 250 ms each |
| The destination's name on the cover | Page changes | joyful-studies | The Pin at 64 and the name in capitals at 24 |
| Label roll | Every text button, pill and link | oko (22 px, about 360 ms), nightfold, agenciex, janeb, negativesplit, spinn, fitflow | One line, 250 ms, the one easing |
| Menu pill lines crossing into a close mark | Header | milastone | 250 ms |
| Names rising letter by letter | Menu | milastone (per letter); bungee (big links, about 55 ms apart) | 12.5 ms a letter, rows 30 ms apart, 400 ms each |
| The other rows stepping back | Menu | sherbet, nightfold (a solid colour step on hover) | Stone, 150 ms |
| Floating header, solid after scroll | Header | sherbet, nightfold, okayish | Leaves after 80 px down, back on any scroll up |
| Pill filling Chalk under the pointer | Home pills | joyful-studies (its nav pill fills white, about 360 ms) | 250 ms |
| Headline lines rising out of masks | Every headline | courtiva (56 px), varlon (60), oko (59), joyful-studies (54), milastone (49) | 75 ms apart, 400 ms |
| Depth by layer | Hero, players, closing call | nightfold (layers named 0.10, 0.25, 0.45) | ±16 px, settle 1.06 to 1 |
| A product block held while the copy scrolls | From phone to pitch | sabi-yoga, sarofinance, bewildered-pentagon | The phone pinned; screens slide past, on, next |
| Words painted by the scroll | Green means it's on | halvorne, oko, negativesplit | Stone to Chalk, a solid step; pins drop as words light |
| A screen laying itself flat | Fill your arena | loop-launch, getpixl | 14° and 48 px to flat, scroll-linked |
| Rolling counters | See what you pay | milastone ("100"), spinn ("95 rpm") | Digit strips, rightmost first |
| Slow marquee | Whatever you play | okayish (14 px/s), spinn (26 to 43 px/s) | One lap in 90 s, with a pause button |
| Label cursor | Play tonight photo | extended-moment (a word in a pill that follows), cursr | A 72 px Chalk disc with "View", critically damped |
| Curtain footer | Footer | joyful-studies, spinn | Sticky under the page from 768 × 800 |
| Full-width wordmark rising | Footer | cursr, spinn, joyful-studies, courtiva, oko | Pin first, letters 0.06 apart on the scrub, dot last |
| The word in pieces under the pointer | Footer | agenciex | The letter lifts 12 px, its neighbours 5 |

### 19.5 Still open

- Questions 2 (real photography), 3 (the Lenis glide) and 4 (32 px depth).
- **Share images:** not built. `scripts/build-share-images.mjs` renders the app's `/share-card` route into `out/s/<kind>/<id>/og.png`; the website needs a 1200 × 630 capture route per page and one step in that script.
- `/website/` is noindex until launch; the coming-soon page stays the front door.
- Players, Owners, Tournaments and About are in the menu and footer and show the 404 until they are built.

## 20 · The home rebuilt on sherbet (23 Dec 2026)

The home was rebuilt on 23 Dec from 09:30 on sherbet's landing page (owner: "clone this for the landing page: https://sherbet.framer.website"; 00:45 and 07:11: "clone everything (movements, mouse clicks, animations, background effect, hover, text reveal, gallery, layout etc)"), with okayish's numbers, headings and the wheel round the phone (09:33: "clone animations and the section where the components are moving in a circular movement around the phone"; "the stats section and the animation also makes a lot of sense"), bungee's menu (09:37) and the step cards (09:27: "the how it works section on the website each step should be a card"). Then the owner's notes of 10:37 to 11:19, one by one in §20.6. The brand wins over the references: Black, Sora, Signal only on the one main button and the live dot, no gradient, glow, scrim or soft mask, words never on a photo, no dot, halftone, pixel, LED or particle field. Local: `/website/?splash=0`. This section replaces §19's rows for the header, the menu and the home (§19.3, §19.4); the loader, the bank, the footer and the 404 stand as §19 has them.

### 20.1 Where it lives

- **Home:** `apps/web/features/site/home/`: `Home` (server), `HeroStage` (the hero, its switch and the ring), `Words` (headings word by word, with marks), `Mark` (the one inline element), `Stats`, `StepCards`, `Wheel`, `Bento`, `Stack`, `Plans`, `Tile` (the dark sport tiles), `shots.ts` (a shot is a flow from `pages/flows.ts` plus its alt), `tie.ts`, `home.module.css`. `HowSteps` is gone.
- **Frame:** `shell/Header` (the lockup and the Menu pill only), `shell/Menu` (bungee's menu on glass), `shell/Footer` (Nigeria, no "Launching in Lagos"). `GlassScreen` (`packages/ui-web/src/glassScreen.tsx`) is the shared `Glass` at full screen.
- **From the Players hero (pages agent):** `BigSwitch`, `Note`, `Row`, `Slot` and `Word` (`features/site/pages/Heroes.tsx`), imported, never forked. The home's flows (book, find, play, share, owner) sit in the one table, `features/site/pages/flows.ts`.
- **Words:** `site.home` in `packages/copy/src/site.ts`: the hero's `rows` (words and marks) and `note`, each section's `marks`, `stats`, `orbit`, `questions`, `money.note`, `tryIt` ("Try the app demo").
- **Screens:** `public/website/screens/`: find-2, book-2, play-2, share-2 (390 and 780) and owner-2 (960 and 1600) are new; book and play were recaptured so each flow's frames agree.

### 20.2 Section map

| sherbet (or okayish, bungee) | ARENA | Notes |
|---|---|---|
| Hero: the phone under the headline, pinned while the words lift away and the phone climbs | **Hero** (`HeroStage`) | Three rows of words and status pills in the Players hero's type, its switch in row one, the find flow on the phone |
| okayish: the components circling the phone | **The ring** round the hero's phone | The eight sports on glass tiles |
| Proof row (logos, user counts) | **Booking rules, in numbers** (`Stats`, okayish's number cards) | Real product rules, never invented counts |
| Row of phones (how it works) | **From phone to pitch** (`StepCards`) | Each step a card under its phone |
| okayish: the wheel of good bits | **The whole game in one app** (`Wheel`) | Ten pieces of the app turning round the phone |
| Features bento | **Bento** (`Bento`) | Green means it's on, the eight sports, check-in, your team, the ₦1,000 invite |
| Moments (stacked cards) | **Play tonight · Fill your arena · Join or start a tournament** (`Stack`) | Players, owners, tournaments |
| Pricing plans | **See what you pay** (`Plans`) | Price first, refund first, Paystack |
| Questions | **Good to know** (`Faq look="cards"`) | The players' and owners' own questions |
| Closing: a moving row of app tiles and the last call | **Be there when it's on** | Dark sport tiles, the Signal pill, Try the app demo |
| Testimonials, ratings, press logos | Left out (§20.8) | No invented facts |
| okayish: headings word by word | Every display headline (`Words`) | With the hero's marks |
| bungee: the menu page | **Menu** (`Menu`, `GlassScreen`) | Icons for numbers, a picture per row, glass |

### 20.3 Effects and their references

| Effect | Where | Cloned from (measured live, 23 Dec) | Ours |
|---|---|---|---|
| Pinned hero: the words lift away, the phone climbs to the middle | Hero | sherbet's hero | Stage pinned for one window; the words rise 90 px and fade, the phone rises, eased to the scroll (an 80 ms follow); transform only |
| Words rising out of masks, one heavy word, marks growing from half size | Hero | The Players hero (janeb, pages agent) | `Word` and `Slot`, half the feedback duration a step |
| The switch flips once as the headline lands | Hero | The Players hero's `BigSwitch` | Flips after its slot lands (+150 ms); on shows Live and turns the ring, off shows Closed and stops it; click, tap, Space, Enter |
| Components circling the phone, behind it and in front | Hero | okayish | Eight glass tiles on an ellipse, one lap in 40 s; size by depth only (0.62 to 1); z-order by angle (front over the phone, back under it); the radii worked out so two tiles are always 16 px apart or more; drag to turn, the release speed carried and settled back over 0.6 s |
| Headings word by word | Every display headline | okayish (each word from nothing and 44 px low, a step after the last) | 40 px, 400 ms, 75 ms apart; marks rise as one more word |
| Number pops | Booking rules | okayish (28 px low, 0.7 and −10° to upright while the digits roll; a small figure in the corner moves once) | The same; corner glyphs: the clock turns over, the pin drops, the arrow comes back, the calendar drops |
| A row of phones rising, the outer two leaning 4° and lower | From phone to pitch | sherbet (phones rise 90 px one after another, then the words 30 px) | The same; the step in view lights (card a tone up, icon to Chalk, number lit, phone lifted), or the one under the pointer or focus |
| The wheel of good bits | The whole game in one app | okayish (a tall room, a pinned stage, cards at 36° steps turning about 0.05° a pixel, some 170°; then they close in, shrink and fade behind the phone, and the app slides up inside it) | The same, with the app's own pieces kept upright to read; the check-in flow plays inside |
| Cards rising about 56 px, their piece landing a beat later | Bento | sherbet (a widget turning upright, a lock from half size, faces sliding in) | Status pins dropping onto courts from above, sport pins, the check-in disc, team crests, ₦1,000 |
| Cards pinned 120 px from the top, the next sliding over | Stacked cards | sherbet (44 px corners; the picture rises as its card comes in) | The same on tablets and laptops; a plain column on phones |
| Three plans rising together, the middle picked out, the last on the light ground | See what you pay | sherbet | Price (raised), refund (Night), Paystack (Chalk); the sums roll |
| Questions as cards that step up a tone | Good to know | sherbet | Opacity and transform only; the plus turns to a cross |
| A moving row of tiles over the last call | Closing | sherbet | The eight sport tiles in one dark tone, with a pause button (WCAG 2.2.2) |
| The panel drops, rows come down 40 px one after another, the row under the pointer draws its line across | Menu | bungee | On glass; an icon where bungee has a number; the row's picture in the Arch crossfades, settling from 1.06 |
| Every product screen plays | Hero, steps, wheel, owners | Owner, 10:45 (`LiveScreen`) | 2 frames a flow with the tap between |

### 20.4 Six parts per section

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Header | The lockup | The Menu pill | One bar, full width; lockup left, pill right | The pill's lines cross into a close mark | Solid ground and a hairline once the page moves; 44 px targets | Black | sherbet, milastone |
| Menu | Six page names in capitals | An icon before each; the row's picture in the Arch; Try the app demo, Get the app, Privacy, Terms, © 2026 ARENA · Nigeria | List left, picture right; the strip at the foot; one column on phones | Rows come down one after another; the hovered row draws its line; the picture changes with the row | A dialog: focus inside, Escape, the page inert, focus back to the pill; fits 1440 × 900, 1280 × 720 and 390 × 700 without scrolling | `GlassScreen`: the page frosted and greyed behind | bungee |
| Hero | The three rows: It's [switch] on [Live] / Book [7 pm] tonight / You're in [Booked] | The drawn note "People are playing now"; the line; Get the app; See how it works | Centred, one order top to bottom (headline, line, buttons, phone); 104 px at 1440, 36 at 390 | The switch flips on as the headline lands; the ring starts turning | The ring passes behind and in front of the phone and blurs it through the glass; drag to turn; reduced motion: on, still, in place | Black | Players hero, sherbet, okayish |
| Booking rules, in numbers | The four figures: 10 min, 15 min, 100%, Daily | The headline with its ₦12,875 back pill; each card's label | Four big cards, as many to a row as fit (240 px at least); the label at the top, the figure at the foot | The figures pop and roll | Corner glyphs move once; only numbers roll | Black; the cards on their own grounds: Night, Chalk, raised, Mint | okayish |
| From phone to pitch | The lit step's phone | Four cards: icon, number, title, line | Each card under its phone: four columns from 1024 px, two from 640, one on phones | Phones rise one after another, outer ones leaning | The lit step follows the page, or the pointer and focus | Black | sherbet |
| The whole game in one app | The phone | Ten pieces of the app | A pinned room; the pieces round the phone | They turn with the scroll, close in, and the app slides up inside the phone | Upright pieces; reduced motion: a tidy grid, each piece with its line | Black | okayish |
| Bento | The status pins on the courts | Sport pins, check-in, team, invite | One wide and one narrow card over three | Cards rise and their pieces land a beat later | Photos alone in their frames, words beside them | Black, cards a tone up | sherbet |
| Stacked cards | Each card's picture | Headline with its mark, line, pill | Text and picture side by side from 1024 px | The next card slides over the last | Pinned 120 px from the top; phones get a plain column | Raised, Night, raised | sherbet |
| See what you pay | The ₦12,875 total | The ₦6,144 refund; Card · Bank transfer · USSD | Three tall cards | They rise together and the sums roll | Real sums from the prototype's rules; tabular figures | Raised, Night, Chalk | sherbet |
| Good to know | The questions | The headline and the help centre pill | Head left, cards right | A card steps up a tone; its answer rises in | One button per question | Black | sherbet, bungee |
| Closing | BE THERE WHEN IT'S ON with the live dot | The line, the Join the waitlist pill, Try the app demo, the note | Centred under the moving row | The row of sport tiles moves past | Its own pause button; the pill leans and ripples | Black | sherbet |
| Footer | The lockup | Every page in columns, the line | As §6 | As §19 | "© 2026 ARENA · Nigeria"; no "Launching in Lagos" | Black | §6 |

### 20.5 The headlines and their marks

Every display headline carries the hero's grammar (owner, 11:19): one or two elements among its words, each meaning something, all from `Mark` (in the headline's em: 0.88 em tall, 0.3 em on the icon's side, 0.42 em after the word, 0.16 em between; dark, one tone; Signal only in the live dot). Each rises with its line as one more word and is held to its word so it never starts a line alone.

| Headline | Mark | What it shows | Value from |
|---|---|---|---|
| It's on · Book tonight · You're in | The switch, Live, 7 pm, Booked | The game going live, a free slot, your booking | The Players hero's switch; status symbols and words |
| Booking rules, in numbers | Card icon, "₦12,875 back" | What comes back when an arena cancels | `refundPreview` (cancelled by the arena: every naira of the ₦12,500 slot and its fee) |
| From phone to pitch | Phone chip, pitch chip | The two ends of the steps | @arena/icons (`phone` is a handset; there is no smartphone glyph) |
| The whole game in one app | The app tile | ARENA's own icon | `AppIcon` |
| Play tonight, near you | Location, "0.8 km" | The nearest arena | `ARENAS`, least `distanceKm` |
| Fill your arena every night | Full | The status an owner wants | Status symbol and word |
| Join or start a tournament | Team, "2 spots left" | The open tournament closest to full | `TOURNAMENTS`, open or few, least places left (16 teams, 14 in) |
| See what you pay | Eye chip | Seeing the price first | @arena/icons |
| Good to know | Info chip | The answers | @arena/icons |
| Be there when it's on | The live dot | It's on: the brand's word for Live | `StatusSymbol` live |

### 20.6 The owner's notes, one by one

1. **10:37, "there is no heirachy in the hero section":** one order: headline, line, Get the app with a quiet See how it works, then the phone.
2. **10:38, "there is no need for top menu, add all the menus inside the menu page":** the header is the lockup and the Menu pill; every page, Try the app demo, Get the app, Privacy and Terms are in the menu.
3. **10:38, the hero text "in the format of this section":** three rows of words with a status pill in each, symbol and word, three lines at every width.
4. **10:39, "the title for this stat doesnt explain anything":** "Booking rules, in numbers" over four product rules: the 10-minute hold (docs/00; mocks `HOLD_MINUTES`), check-in open 15 minutes after kick-off (docs/00; fixtures `closesAt`), 100% back if the arena cancels (docs/00), daily payouts (owner, 02:13).
5. **10:39, "all the icons should all be in dark mode":** the sport tiles and every mark in one dark tone with Chalk pins.
6. **10:40, the browser button:** kept, since before launch it is the only way to try the app, and relabelled "Try the app demo"; it opens /phone/ in a new tab and says so to screen readers. It lives in the menu and the closing.
7. **10:42, "remove launching in lagos from the footer":** gone from the footer.
8. **10:43, "© 2026 ARENA · Lagos" to Nigeria:** in the menu's foot and the footer.
9. **10:42, "blend some of the elements here to the landing page hero section":** the Players hero's words, slots, note and switch, imported.
10. **10:45, "each menu label doesnt need supporting text":** icon, label and its picture only.
11. **10:45, "whenever a product screenshot is displayed … make sure the screen is animated":** every home screen is a `LiveScreen` flow.
12. **About 10:49, "this green circle is weird and too big":** the dome is gone; the phone and the ring stand on Black. No lone words: the global balance rules (never overridden in a module) and `tie()`.
13. **11:15, "the rotating icon should still remain in better quality … use glass for the icon containers":** the shared `Glass` on every tile, one tone, Chalk pins, one radius and icon ratio, sizes by depth only, no tile over another at any angle (checked every 5°), behind and in front of the phone, which shows blurred through the front tiles.
14. **11:17, "The padding for each batch is too tight/small":** pill padding in em (0.3 / 0.42 / 0.16), height 0.88 em.
15. **About 11:16, "increase the spacing between each menu":** rows open to 1.4 times the cap height of clear air on desktop (1.65 on phones), icons on the capitals; the soft spots seen behind the list were the home's green switch, pill and button through the glass, not pictures and not glows, and the full-screen glass now takes the colour out of what it shows (green lift 20 → under 3 of 255).
16. **About 11:16, "add a switch to the landing page hero also":** the Players hero's switch in row one, live, flipping once on load.
17. **11:19, "the rest of the display texts … should also have some interesting elements":** §20.5.
18. **Coordinator, about 12:35:** the closing's 160 px Signal circle became the hero's one-line Signal pill, and "Tap the green dot" became "Be there when it's on" on the home, Players and About.

### 20.7 Checks (23 Dec, 12:40)

- `tsc` clean. No console errors, no sideways scroll at 1440, 1280, 1024, 768, 390 and 360, with motion and with reduced motion.
- Text at the six widths, both modes: no short word ending a line, no lone last word, no text out of its box, no text under another element.
- The hero at the six widths: three rows of one line each (104, 92, 74, 55, 36 and 34 px); the switch on and Live showing after the load; no tile over the words.
- The ring, stopped with the switch and turned by hand 72 × 5°: no overlap at any angle at 1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024, 390 × 844 and 360 × 740; the least gap 16.6 to 18.7 px.
- The switch: off until it lands, on at about 1 s; Space turns it off (Closed, ring still), Enter on (ring turns).
- Frames: 16.7 ms median and 16.8 ms at the 95th percentile, none over 20 ms (headless, 1440 and 390).
- Every home headline: three lines at most at the six widths, none past its column.

### 20.8 Left out, and why

- Testimonials, ratings, press logos and user counts: there are none yet, and nothing is invented. The proof row carries the booking rules instead.
- Store badges with ratings: the stores say Coming soon; Get the app goes to the waitlist.
- sherbet's pastel grounds, gradients, soft glows and floating blur: against the brand. Depth is tone steps and the one shadow.
- sherbet's tilted mockups in the wheel: okayish's pieces stay upright so they can be read.
- The manifesto block, the dome and the masts: cut for a calmer page (owner, 10:37 and about 10:49).
- sherbet's code, images, fonts and words: never used.

### 20.9 Open questions for the owner

1. The hero is in the Players hero's sentence case (light words, one heavy) rather than display capitals; the other home headlines stay in capitals.
2. "near you" moved from the hero's first row to its line, so the row keeps to one line on a 360 px phone.
3. The switch drives Live and Closed and also pauses the ring (the ring's pause control).
4. Glass on the ring's tiles goes past the rule of glass on floating chrome only; the owner asked for it.
5. The closing keeps the live dot after "it's on" (the coordinator asked to drop the old dot that pointed at the circle).
6. "Launching in Lagos" is still the closing's note on the home and the group pages.
7. The bento's card titles have no marks; each card already carries its own piece.
8. The full-screen menu's glass is denser than the bars' and greys what shows through.
9. The hero phone's first frame (`find`) shows the app's own glass sheet over map pins, which read as soft shapes in a still.

## 21 · The four pages (23 Dec 2026): Players, Arena owners, Tournaments, About

Built on 23 Dec after the owner's notes of 09:34 (janeb's hero for "the pages for each user groups"), the bungee note (take what fits; its menu belongs to the frame) and the notes of 10:42 to 10:49 (no lone short words, the invite figures, Host a tournament, core values on About, every product screen animated). Local: `/website/players/`, `/website/owners/`, `/website/tournaments/`, `/website/about/` (add `?splash=0` to skip the loader); the parts are at `/kitchen-sink#website-pages` and in Floodlight under Website pages. Where this section and §8 or §19.5 disagree, this one wins.

### 21.1 Where it lives

- **Routes:** `apps/web/app/website/{players,owners,tournaments,about}/page.tsx`, each a title, a description and its page.
- **Pages and parts:** `apps/web/features/site/pages/`: `Players`, `Owners`, `Tournaments`, `About`; `Heroes.tsx` with `hero.module.css` (the janeb hero and its parts); `parts.tsx` (heads, phones, browsers, the note, stacking cards, the lay-flat screen, the choice pill, rolling figures, the secondary pill, the questions, the closing); `money.tsx` (the refund dial, the escrow line); `play.tsx` (bracket, table, results card, type rows, awards); `flows.ts` (each product shot's frames and taps); `pages.module.css`.
- **Screens:** `public/website/screens/`: every product shot on these pages is two or three stills of one flow from the prototype (`pl-times`, `pl-times-2`, `pl-times-3`), phones at 390 and 780 px, the web dashboard at 960 and 1600 px, played by the shared `LiveScreen` (§21.8).
- **Words:** `packages/copy/src/site.ts`: `players`, `owners`, `tournaments`, `about` and `pagesUi` (the hero words, notes and the parts' small labels). Mirrored in `content.md`.
- **Kit:** `apps/web/app/kitchen-sink/WebsitePages.tsx`: each hero with its live control and a replay, and every new part.

### 21.2 The hero, cloned from janeb

One hero for the four pages, in janeb's order, with ARENA's words, type and controls. The headline is the focal point, the line supports it, the page's one Signal button sits under it, and everything else is quieter and kept clear of the words (coordinator, 10:37).

| janeb's part | Ours | Players | Arena owners | Tournaments | About |
|---|---|---|---|---|---|
| The profile pill: a face in a circle, a name, a role, a dot on the rim | `PersonPill`: a face in a circle, or a place in an Arch, with the Live dot on the rim | Tobi Adeyemi · Player · Surulere (the prototype's player), lit | Legends Court · Pitch A · Surulere, lit when the switch is on | None (the format is the story) | None (the pin pill is in the line) |
| A small turned note with a hand-drawn arrow pointing at the control | `Note`: Sora 400, 14 to 20 px by width, turned 4°, sliding in, its arrow drawing itself in (stroke offset, 400 ms) | Flip it on, watch the lights | Flip it on, open for bookings | Flip it, pick a format | None |
| A two-line headline mixing a light and a heavy weight | Sora 400 and Sora 800 (the brand's set; janeb's hairline weight is not used), capitals, 64 to 120 px from 768 px, 32 to 44 px on phones, every row on one line down to 360 px (Tournaments' first row stacks on phones) | LIGHTS · switch · ON / **PLAY** · 7 pm pill · TONIGHT | GO · switch · LIVE / **PAID** · naira chip · DAILY | LEAGUE · switch · KNOCKOUT / **NEAR** YOU | THE **HOME** OF / LOCAL · pin pill · SPORT |
| A real toggle inside the line, with stripes when on | `BigSwitch` at type size, `role="switch"`, Space and Enter, hatched stripes in the canvas tone when on (stripes, not a gradient) | Floodlights: the masts behind light up | Live: the naira chip drops ₦12,500 and the arena's dot lights | Knockout: LEAGUE and KNOCKOUT trade weight (both weights stacked, so the width never jumps) and the shape behind steps up a tone | None |
| A pill or picture inside the line | `SlotPill`, `NairaChip`, `PinPill`, growing in from half size after the word before | The slot: 7 pm, then Booked as the entrance lands, then It's on (Live) when the lights are on | ₦12,500, dropping in from above each time the switch goes on | None | The Live Pin; hover replays its pulse |
| Words rising out of the line one by one | Each word from its own mask, one step (75 ms) after the last; the controls grow in, the note slides in, the line rises | Same on all four | | | |
| Pinwheels that spin when the toggle is on, and a gentle sway | Not cloned as is: the switch lights ARENA's own floodlights instead | | | | |
| One quiet line and a button | The page's line (Sora 400, 20) and the one Signal pill, label rolling | Get the app | List your arena | Get the app | Get the app |
| A plain ground with faint shapes | Black, with a few very large shapes from ARENA's world in the chalk-line tone, far behind and clear of the words | Floodlight masts | Floodlight masts | The league table or the bracket, by the switch | Courts from above |

Reduced motion: every word, control and note is shown and still; the slot reads Booked, the naira chip shows, the pin is lit.

### 21.3 Players

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Hero | LIGHTS ON / PLAY TONIGHT with the switch and the slot pill | The player pill, the note, the line, Get the app | Centred stage | Flip the switch: the floodlights light and the slot goes Live | Keyboard switch; reduced motion all shown | Black, floodlight masts in chalk line | janeb |
| How it works: Find · Book · Pay · Check in | The card in front, with its moving screen | Step number, headline, line, the items | Sticky heading and note left, cards right, from 1024 px; one column below | The cards pin one over the other; the one underneath steps back and dims as it is covered | "Step 1 of 4" for screen readers; no stepping back with reduced motion | Black; raised cards | janeb (stacking cards, "keep scrolling, they stack") |
| Book it for your team | The checkout screen | The Just me · Your team choice | Copy and choice left, phone right | The choice swaps the screen behind it (the checkout, then the team share) | A real radio group with arrow keys | Surface base band | funky-elements (click swap) |
| See your refund first | The refund, in naira | The arena's rule (Flexible · Moderate · Strict), the four rows | Copy left, the dial right | Pick a rule and the sums roll to the new refund, digit by digit | The prototype's own rule and numbers (₦12,875 paid, 6 hours before); tabular figures | Black; a raised card | arena-theta-plum (the refund slider); okayish, milastone (counters) |
| Earn your badges | The trophy cabinet screen | The Tap to flip button | Copy left, phone right | Tap and the phone turns over to the player card | `aria-pressed`; both faces have alt text | Surface base band | The app's own card flip |
| Join or start a tournament | The tournaments screen | Line and a pill | Copy left, phone right | The phone leans to the pointer while its flow plays | Label roll on the pill | Black | The site's Tilt (no single studio reference); joyful-studies (the pill) |
| Bring your people | The two ₦1,000 figures | Their labels, the invite screen | Figures in two columns, each fitted to its own column; phone right | The figures roll up from nothing as they come in | Tabular figures, a gap of at least 24, no supporting line repeating the labels (owner, 10:46) | Surface base band | okayish, milastone (counters) |
| Good to know | The questions | The heading and a help link held on the left | Two columns from 1024 px | Answers open in place | The site's `Faq`, buttons that open in place | Black | bungee (two-column FAQ) |
| Tap the green dot | The headline | The line, the one Signal pill, the note | Pin-framed photo left, copy right | The pill leans to the pointer and ripples; the Pin frame drifts | The header's pill stays away while this is in view | Black; the Pin frame | Brand book; the site's Magnetic and Ripple; nightfold (depth) |

### 21.4 Arena owners

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Hero | GO LIVE / PAID DAILY with the switch and the naira chip | The arena pill, the note, the line, List your arena | Centred stage | Flip it on: ₦12,500 drops in and the arena's dot lights | Keyboard switch | Black, floodlight masts | janeb |
| Fill your arenas | The arenas dashboard | Your arena as players see it, on a phone in front | Heading, then the two screens overlapping | The dashboard lies back and stands up to face you as it scrolls in | Flat with reduced motion | Black | loop-launch, getpixl |
| How it works: Live · NIN · Today · Calendar · Payment link | The card in front | Step, headline, line, items | As on Players; the NIN and calendar cards are wide (laptop screens) | Stacking | No review anywhere: live at once, NIN checked on the spot | Black; raised cards | janeb |
| Set your own rules | The refund your player sees | Your rule, the rows | Copy left, the dial right | The sums roll when the rule changes | Same dial as Players, the owner's words | Surface base band | arena-theta-plum; okayish, milastone |
| Every naira, tracked | The escrow line: Paid online · Held by ARENA · Game played · Paid to your bank | The payouts screens, laptop and phone | Line over the two screens | The line fills step by step as it comes in; the laptop rises in and the phone leans to the pointer | Paystack only, paid daily | Black | The brand's progress hairline; the site's Reveal and Tilt |
| Host a tournament | The new-tournament screen | A compact live bracket under it | The headline has its own column; the screen and bracket stack in theirs (owner, 10:46: text never under a visual) | The screen plays its flow (Basics, then Format); the bracket rises in after it, its live game pulsing | Names wrap to two lines, then an ellipsis; scores right-aligned in tabular figures, inside their cell | Surface base band | The site's Reveal; the brand's Live dot |
| Reviews · Numbers · Verified · Refer · Two screens | Five cards, each with its screen | Headline and line per card | janeb's bento: 7 and 5 columns, then three of 4; the laptop and phone of the last card share one cell, so neither reaches over its words | The cards rise in one after another; every screen plays its flow | Each card is its own labelled region | Black; raised cards | janeb (bento) |
| Good to know | The questions (online-only payments, daily payouts, no review) | Heading and help link held left | Two columns | Answers open in place | | Black | bungee |
| List your arena | The headline | Line, the Signal pill, the note | As on Players, the courts from above in the Pin | As on Players | | Black; the Pin frame | Brand book |

### 21.5 Tournaments

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Hero | LEAGUE · KNOCKOUT / NEAR YOU around the format switch | The note, the line, Get the app | Centred stage | Flip it: the two words trade weight and the table behind becomes a bracket | Keyboard switch; widths never jump | Black, the format's shape in chalk line | janeb |
| Join in a few taps | The tournament screen | The steps as a list | Copy left, phone right | The screen plays the join flow (the tournament, then Join) | | Black | LiveScreen |
| Follow every score | The live bracket (Ikoyi Padel Open semi-finals) | The finished league table (Ikeja Winter League) | Two cards side by side, stacked on phones | The two cards rise in one after the other; the live game carries the Live symbol, pulsing, and its word | The bracket scrolls sideways inside its card if it must, and takes focus for the keys | Surface base band | The site's Reveal; the brand's Live dot |
| Start your own | Who it's for, in big type rows | The Tournaments tab, then Start one | Rows left, phone right | Under the pointer a Chalk fill rises behind the row, its word turns Black and slides over, and its icon comes in | Pointer devices only; still with reduced motion | Black | rotating-face, cursr (big type rows) |
| League or knockout | The two format cards | Each card's line | Two cards | Each card draws its shape in chalk line as it comes in | | Surface base band | The brand's line illustration |
| Host one at your arena | The new-tournament screen on a laptop | Line and a light pill | Copy left, screen right | The screen lies back and stands up | | Night (the page's one Night panel) | loop-launch, getpixl |
| Share the bracket | The results card | The line | Copy left, card right | The card leans to the pointer | Every share carries its design (the card is the share) | Black | The site's Tilt |
| Win the accolades | The awards list | The trophy screen (a new badge, then the cabinet) | List left, phone right | The rows rise in one after another | Hairline rows; the app's own award names | Surface base band | janeb (awards list) |
| Get in the game | As on Players | | | | | Black; a hoop at night in the Pin | Brand book |

### 21.6 About

| Section | Focal point | Supporting | Structure and balance | Surprise | Finishing touches | Background | From |
|---|---|---|---|---|---|---|---|
| Hero | THE HOME OF / LOCAL · pin · SPORT | The line, Get the app | Centred stage | The Live Pin grows into the line and pulses; hover replays it | Reduced motion: lit and still | Black, courts from above in chalk line | janeb |
| Get more people playing | The purpose in janeb's mixed-weight statement | The headline above it | Centred, one column | The lines rise from their masks | | Black | janeb |
| The rules we play by (core values) | Six value names in capitals | The dark tile with a Chalk glyph and one short line each | The heading held on the left, the six rows on the right (one column on phones) | Each name rises letter by letter as its row comes in; under the pointer the other rows step back to Stone | Names are real h3s (the letters are hidden from screen readers); reduced motion shows them standing | Night (the page's one Night panel) | bungee (big links rising, two columns); milastone (per letter); sherbet, nightfold (rows stepping back) |
| Starting in Lagos | A moving strip of shaped windows (Arch and rounded) with the brand book's photos | The headline and line | Full-width strip under the head | The strip moves left at one steady speed and pauses under the pointer | Its own pause button; still and wrapped with reduced motion | Surface base band | bungee (moving strip) |
| How we play fair | Three cards: the price, the refund and a strike | The prototype's own sums (₦12,875 total; the refund 6 hours before) and the strike screen | Three cards | The cards rise in one after another; the strike screen plays its flow | Real numbers from the prototype's rules only | Black | The site's Reveal; LiveScreen |
| One app, two sides | Two cards, players and arena owners, each with its screen | The page's name and an arrow | Two cards side by side | Under the pointer the screen slides and grows a little, the arrow moves, and the View cursor follows | The whole card is one link | Surface base band | janeb (project cards); extended-moment, cursr (label cursor) |
| Say hello | The contact pill | Copy the email, Based in Lagos, Nigeria | Centred | Copy changes to Copied | A live region says Copied | Black | janeb (contact pill) |
| Tap the green dot | As on Players | | | | | Black; the Pin frame | Brand book |

The values (owner, 10:47: "add core values to about us page") come only from the brand book's voice, the strategy's principles and the locked decisions; no claim or number is new. No surprises: the exact price and refund, before you pay. Paid online: every booking, through Paystack, when it's made. Held until played: owners are paid every day, after the game. Live at once: what an owner adds goes live straight away. One clear action: one main button on every screen. Fair by design: strikes and refunds show the evidence.

### 21.7 Effects and their references

| Effect | Where | Cloned from | Ours |
|---|---|---|---|
| Words rising one by one around a live toggle and pill | The four heroes | janeb | 75 ms apart, 400 ms each; controls from half size; the note slides in, its arrow draws |
| The note with a hand-drawn arrow | Heroes, the stacking intro | janeb | Stroke offset to 0, 400 ms |
| Stacking cards | Players, Owners | janeb ("keep scrolling, they stack") | Sticky cards, the one underneath scaled back and dimmed by how much it is covered, scroll-linked, from 1024 px |
| Bento | Owners | janeb | 7 and 5 columns over three of 4; the cards rise in one after another |
| Awards list, project cards, contact pill, mixed-weight statement | Tournaments, About | janeb | Hairline rows; cards whose screen moves under the pointer; a pill that copies; Sora 800 over Sora 400 |
| Two-column questions | Players, Owners | bungee ("FAQ.") | The heading and help link held while the answers scroll |
| Moving strip of shaped windows | About | bungee | One steady speed, pauses under the pointer, with a pause button |
| Names rising letter by letter | About values | bungee (big links); milastone (per letter) | 12.5 ms a letter, rows 75 ms apart, 400 ms |
| The other rows stepping back | About values | sherbet, nightfold | Stone, 150 ms |
| A screen lying back and standing up | Owners, Tournaments | loop-launch, getpixl | Scroll-linked, flat when still |
| The refund dial | Players, Owners | arena-theta-plum (the owner's refund slider) | Three rules, the prototype's own sums |
| Rolling figures | The refund dials, the invite | okayish, milastone | Digit strips, rightmost first |
| Big type rows | Tournaments | rotating-face, cursr | Capitals, hairlines between; a Chalk fill rises behind the row under the pointer |
| Click swap | Players' team choice | funky-elements | The screen behind the choice swaps, 250 ms |
| Secondary pill filling Chalk | Every page | joyful-studies (the home's) | 250 ms, label rolling |
| Product screens that play their flow | Every product shot | The coordinator's `LiveScreen` (owner, 10:48: "make sure the screen is animated.. simplicity is key here") | Two or three stills of one flow, a tap where the next screen is opened, then rest |

### 21.8 Fit, wrap and product screens

- **No lone short words** (owner, 10:43). Headlines are balanced and paragraphs pretty (`globals.css`). Each section headline, and each stacking card's and bento card's title, is sized to its own column with a container query: `min(the role's size, 100cqi / its longest line in em)`, the width measured from Sora 800 capitals, so the longest line fits whole and no title runs past two lines (the calendar card's ran to four at 1440 px). The smallest this makes any title is 20.6 px (the calendar card at 1024 px). In the words, every "a", "an", "the", "of", "to", "in", "or", "on", "at", "by", "as" and "no" is tied to the next word with a no-break space, and times and units to their numbers (7 pm, 6 hours).
- **Figures** fit their own column (`23cqi`, at most 56 px), tabular, nowrap, 24 px apart at least.
- **Bracket cells:** a name gets two lines at most and then an ellipsis; the score never shrinks, sits right-aligned in tabular figures, inside the cell.
- **Text never sits under a visual.** Where a headline met a screen, the two now stack or take their own columns; the bento's last card holds its laptop and phone in one grid cell, so the phone no longer reaches over the card's words (it did at 1024 px).
- **The refund rule's names** (Flexible · Moderate · Strict) take the label size on phones up to 400 px, so Moderate stays inside its third.
- **The closing button** is the same one-line Signal pill as the hero's (the 160 px green circle is gone: a large Signal fill and a label that broke onto two lines).
- **Product screens** (`flows.ts`): every shot names its flow, two or three stills captured from the prototype at the same sizes, and where the next screen is opened. `LiveScreen` holds each still about 2.4 s, shows the tap, slides to the next, plays twice and rests on the first; it pauses off screen and under the pointer, and reduced motion or Save-Data shows the first still only.

### 21.9 Questions for the owner

1. **The players' pill** says Player · Surulere for the prototype's player (Tobi Adeyemi); the photo is the brand book's ball-head shot. Keep a named player, or show a role only?
2. **janeb's pinwheels and sway** are left out; the switch lights ARENA's floodlights instead. Keep it so?
3. **Light weight:** janeb's light words are set in Sora 400, the brand's reading weight, not a hairline. Or all 800?
4. **WhatsApp:** the contact pill sends people to Help & support in the app, because there is no public number yet.
5. **Two product shots are weak:** the payment-link flow ends on a small change (Copy link), and the NIN flow's three stills come from the studio's phase 11 shots, because the live wizard needs a real NIMC answer.
6. **"Launching in Lagos"** still sits under the closing button on these pages, though it left the footer. Keep it there or drop it too?
7. **The values** are written from the locked decisions; please approve the six names and lines.
