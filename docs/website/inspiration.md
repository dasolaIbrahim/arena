# ARENA website · inspiration catalogue

Studio research, 23 Dec 2026. Written for the builders of `/website/*`, `/website/help/*` and the full-screen menu. The direction that turns this into a build is in `direction.md`.

**What this is.** A catalogue of patterns taken from the owner's 46 links (45 Framer sites and the owner's own experiment, `arena-theta-plum.vercel.app`). The owner asked to "clone everything (movements, mouse clicks, animations, background effect, hover, text reveal, gallery, layout etc)". Studio rule: we take the **patterns** and rebuild them in ARENA's own code, tokens and brand. We never copy their code, images, fonts, icons or text, and no screenshots of their sites are in the repo.

**How they were studied.** One Playwright script opened each link at 1440 × 900, waited for load (25 s cap), scrolled through slowly, and recorded: the computed fonts and background colours, the Framer layer names, the Framer appear-animation data, preloader signs at 300 ms, a custom-cursor diff after moving the mouse, smooth-scroll classes, sticky blocks, horizontal tracks, auto-moving lists (marquees), text splitting, hover diffs on the first three controls, and a click on the menu control. Then 12 contact sheets were read by eye. Raw JSON and shots stay in the scratch folder, not in the repo.

**Result.** All 46 links loaded. The experiment's host did not resolve from this network (its DNS answer was unreachable); it loaded once the host was mapped to Vercel's address, and it is a live site, not a dead link. Nothing was skipped.

**What the numbers can and cannot say.** They are measured on one run, on a desktop, over 45 templates. Framer drives hover and appear animation in JavaScript, so the CSS shows `0s` transitions; hover numbers come from before-and-after diffs, not from the CSS. Marquee speed is from two samples 350 ms apart, so treat it as ± 15 %. Rise and scale values are counted per site from the first six distinct values each site lists, so they may undercount. Loader length cannot be read reliably from the page, so the loader numbers below come from the appear-animation delays and the 300 ms shots.

## Rules that every rebuild below obeys

These win over every pattern. The full list is in `CLAUDE.md`.

- **Dark only.** Black canvas, Night and Pitch surfaces, Chalk type. Signal `#22E27A` is the one main button and the live signals, never a large field. Red is only for closed or destructive.
- **No gradients anywhere:** no graded grounds, glows, fades, scrims, gradient masks or gradient text. Depth is solid tone steps and hairlines. Text over a photo sits on a solid surface.
- **Sora only.** Display is Sora 800 in capitals, six words or fewer, no full stop. Sizes 56 · 40 · 24 · 20 · 17 · 14.
- **One easing** `cubic-bezier(0.22, 1, 0.36, 1)`, durations 150 / 250 / 400 ms, no bounce. Longer sequences come from staggering. Only transform and opacity animate. Drags use critically damped springs. Every effect has a reduced-motion version.
- **Never** invent numbers, users, testimonials, partners or press. The app is not in the stores yet.

Flags used below: **✅** rebuilds cleanly · **⚠** rebuild with the change stated · **⛔** breaks a rule, do not copy that part.

## What 45 templates do, in numbers

| Question | Result |
|---|---|
| Display size | Median h1 95 px, largest 414 px; 14 of the 38 sites whose h1 is the visual headline set it at 120 px or more. ARENA's top size is 56 (see the owner question in `direction.md`) |
| Ground | 15 of 45 have a dark page; the rest are light or one loud colour field |
| Top nav | 30 of 45 have a fixed top bar. Only **1** (cursr) opens a true full-screen list. 3 open a floating panel (arvion, fitflow-template, loop-launch). A menu *page* is rare, so we design it from the pattern, not from a template |
| Loader | 19 name a Preloader or Intro layer; 13 show a blank, logo-only or counter screen in the 300 ms shot (okayish, janeb, bungee, agenciex, omny, getpixl, flowing-porcupine, funky-elements, fun-professionals, hoopss, milastone, oko, joyful-studies) |
| Smooth scroll | 17 of 45 use Lenis (38 %) |
| Custom cursor | 9 of 45 (20 %); 5 hide the system cursor. Ring 28 to 40 px plus a dot of 4 to 10 px, or a lone dot of 12 to 16 px |
| Marquee | 24 of 45 have an auto-moving list; 20 name a Ticker, Marquee or Slider layer. About 25 to 60 px/s |
| Sticky blocks | 33 of 45 have at least one; 19 have three or more (stacked cards, pinned phones, pinned steps) |
| Horizontal track | 3 (bungee, lunera, extended-moment) |
| Split text | 21 of 45 split a heading: 17 by word, 7 by character, 1 by line (some mix). Nearly all sit each piece inside an `overflow: hidden` mask |
| Appear animation | 30 sites expose Framer's appear data (about 320 entries): every one starts at opacity 0.001 |
| Gradients | 23 of 45 use CSS gradients on more than 5 elements. **ARENA cannot use these** |
| Blur and glass | 24 of 45 use blur filters on more than 5 elements. **ARENA cannot use these except on floating chrome** |
| Video and canvas | 11 use video, 15 use canvas or WebGL. We use neither in v1 (see budgets in `direction.md`) |

**The most common tween in the data is `[0.22, 1, 0.36, 1]`, ARENA's curve.** Of the appear entries, the commonest is a 0.25 s tween on exactly that curve (32 entries), which looks like Framer's own default. So the feel the owner liked and the brand's one easing are the same family; we do not have to compromise.

## 1 · Loaders

**What it does.** A screen over the first paint that shows the brand and leaves when the page is ready, so the hero can then enter. Variants seen: a logo alone, a counter, a colour-fill with the wordmark, a ghost wordmark that fills, small animated bars, and rings.

**Best examples.**
- [hoopss](https://hoopss.framer.website): a full orange screen with the wordmark in the middle, then a "Color Reveal" wipe into the page.
- [milastone](https://milastone.framer.website): a counter that runs to 100 over a nearly empty page.
- [oko](https://oko.framer.website): a ghost wordmark that becomes solid, then becomes the hero.
- [joyful-studies-761814](https://joyful-studies-761814.framer.app): layers named "RwLoader · THE FIRST PING (once per session)" and "RwPageTrans · THE SIGNAL". The only one that treats the loader as once per session and pairs it with a page transition.
- [funky-elements-040814](https://funky-elements-040814.framer.app): the logo alone on cream, then the hero.
- [getpixl](https://getpixl.framer.website): small coloured equaliser bars.

**Measured.** On loader sites the hero text waits: appear delays of 1.1 to 1.2 s turn up on 23 entries, while most of the rest sit between 0 and 0.4 s. So a designed loader runs about 1 to 1.5 s. 13 of 45 show nothing but the loader at 300 ms.

**ARENA rebuild.** The brand book already has the loader: the logo reveal (pin fades up at 0 and is set at 250, wordmark slides in at 500 and is set at 750, the dot lights at 1000). We use that exactly, once per session, and the dot lights only when the page is ready. No counter (a fake percentage is an invented number). ✅ `direction.md` §4.

**Breaks the rules.** ⛔ Colour-fill loaders in a loud field (Signal is never a large field). ⛔ Bouncing or elastic logo loaders. ⚠ A loader that blocks the content for more than 2 s: ours is capped and skippable.

## 2 · Menu pages

**What it does.** A button opens a layer over the page with the links set large. The owner wants this instead of a top nav.

**Best examples.**
- [cursr](https://cursr.framer.website): the only true full-screen menu in the set. A dark layer, five centred links (Home, Projects, About, Contact Us, 404), a close mark at the top right. Its Services and Projects rows show an image on hover.
- [arvion](https://arvion.framer.website): the nav is a floating pill; its menu opens as a framed panel with four links and a photo.
- [fitflow-template](https://fitflow-template.framer.website): a rounded dark panel of six links with a "Close" pill.
- [loop-launch](https://loop-launch.framer.website): a panel of rounded link chips and one dark call-to-action.
- [bungee](https://bungee.framer.website) and [milastone](https://milastone.framer.website): a "+" or a "Menu" pill is the only nav, so the page has no bar at all.
- [rotating-face-883479](https://rotating-face-883479.framer.app) and [cursr](https://cursr.framer.website): the section lists (programmes, services) are set as big type rows with a hairline between them. That is the look we want for the menu list itself.

**Measured.** 30 of 45 keep a fixed bar. Panel menus have 4 to 6 links. The full-screen one has 5.

**ARENA rebuild.** A Menu pill in the top right and the Live Pin top left are the only chrome. The menu is a dialog: six rows of Sora 800 capitals at 56 px, a hairline between rows, a photo panel that changes with the row in focus, and the waitlist button and the small links at the bottom. It opens as the same "bank" of six solid Black columns used for page changes (6 is the token stagger maximum). ✅ `direction.md` §5.

**Breaks the rules.** ⚠ Glass panels: the floating Menu pill may be Glass (floating chrome); the menu page itself is solid Black. ⛔ Blurred full-screen backdrops. ⛔ Numbered rows with no meaning ("01 / 02"); we do not number the links.

## 3 · Footers with a big animated logo

**What it does.** The brand name set as the biggest thing on the page, across the whole width, at the very bottom, with the link columns above it. Most reveal it from a mask as it scrolls into view.

**Best examples.**
- [cursr](https://cursr.framer.website): "CURSR" at 99 % of the viewport width, 362 px type, white on black, legal links under it.
- [varlon](https://varlon.framer.website): "varlon." at 94 % width, 200 px.
- [halvorne](https://halvorne.framer.website): the wordmark above the link columns and a local-time readout.
- [spinn](https://spinn.framer.website): "Spinn" at 380 px, **half cropped by the bottom edge**, so it rises into view as you reach the end.
- [joyful-studies-761814](https://joyful-studies-761814.framer.app): "Reachwise" at 279 px and 91 % width, with the hint "MOVE OVER THE NAME": the letters react to the pointer.
- [ramivoss-template](https://ramivoss-template.framer.website): the footer is the page's biggest type, with a "©2025" at 193 px.
- [arena-theta-plum](https://arena-theta-plum.vercel.app): the owner's own: "ARENA" across the full width in black on lime, with a small link row above. Typed in a heavy grotesque.

**Measured.** In 8 footers the name is 91 to 99 % of the viewport wide, set in type of 200 to 380 px; every one sits in an `overflow: hidden` mask. Link columns are always above it, the legal line below.

**ARENA rebuild.** The real lockup from `packages/brand` (the Live Pin plus the Sora ExtraBold wordmark, drawn as outlines, `LOCKUP` geometry, 7.26 C wide), as wide as the content box. The five letters rise from their own masks as the footer is revealed, the pin and wordmark follow the brand reveal, the Signal dot lights last, and the pointer lifts the letters under it. ✅ `direction.md` §6.

**Breaks the rules.** ⛔ Courtiva's wordmark fades out through a gradient (gradient text). ⛔ Typing the wordmark in live text: the brand forbids a typed wordmark. ⛔ Stroke-only or outlined logo versions, shadows and glows: the logo book lists them as misuse, so we do not "trace" the wordmark.

## 4 · Hero layouts

**What it does.** The first screen. Seen: a giant word over a photo; a phone with floating pieces; a pinned scene that scrubs as you scroll; a stadium or object in 3D; a headline with small live objects inside it.

**Best examples.**
- [extended-moment-826268](https://extended-moment-826268.framer.app) ("Kestrel Athletic"): a floodlit stadium, "NIGHTS UNDER THE LIGHTS", a match countdown and a scores strip. The nearest in subject to ARENA.
- [courtiva](https://courtiva.framer.website): a basketball photo with a two-line caps headline and a ticker band along the bottom edge.
- [arena-theta-plum](https://arena-theta-plum.vercel.app): "Find. Book. Play." over a pinned, scrubbed stage of real clips.
- [sherbet](https://sherbet.framer.website) and [lunera](https://lunera.framer.ai): a phone with pieces of its own UI floating around it.
- [janeb](https://janeb.framer.website) and [coorda](https://coorda.framer.website): small live objects (a toggle, a photo chip) set inside the headline.
- [halvorne](https://halvorne.framer.website): a wordmark so big it overlaps the photo.
- [bungee](https://bungee.framer.website): vertical arch windows as a strip.

**Measured.** Hero headlines are 60 to 140 px for most, and 245 to 414 px for the loudest three (vividtheory, negativesplit, halvorne).

**ARENA rebuild.** The hero is the walkthrough stage that already exists in `features/site/Stage.tsx`: the night map, streets that draw, Live Pins that drop, scrubbed by scroll through Find · Book · Play · Share. It is the one signature, so the hero gets one headline, one line, one button and the stage. ✅ `direction.md` §1 and §8.

**Breaks the rules.** ⛔ Glow behind a phone. ⛔ 3D or WebGL scenes (weight; also see budgets). ⚠ Headlines above 56 px need the owner's yes.

## 5 · Text reveals

**What it does.** Headline text arrives in pieces. The pieces are lines (rising from a mask), words, or characters.

**Best examples.**
- [arena-theta-plum](https://arena-theta-plum.vercel.app): every heading line sits in its own `overflow: hidden` mask and rises (headings are split by word and line, with 3 masks in the h1).
- [pota](https://pota.framer.website) and [sarofinance](https://sarofinance.framer.website): a statement painted from grey to ink word by word as you scroll.
- [bewildered-pentagon-462916](https://bewildered-pentagon-462916.framer.app): "Built for people who show up." fills with colour as you scroll.
- [halvorne](https://halvorne.framer.website) and [varlon](https://varlon.framer.website): per-character splits at poster size.
- [violet](https://violet.framer.media): a hover that rolls the label letter by letter.

**Measured.** 21 of 45 split headings: 17 by word, 7 by character, 1 by line. Appear entries: opacity from 0.001, a rise of 20 to 40 px (20 px on 6 sites, 30 px on 5, 40 px on 3, 10 px on 3), delays of 0.2 s to 0.4 s between steps.

**ARENA rebuild.** Three kinds, no more. (1) Line mask rise on load for the hero and on view for section headlines: `TextReveal` already exists in `features/site/motion`. (2) A scroll-painted statement, one per site at most, where the words step from Stone to Chalk (a colour step, solid, no gradient). (3) Per-character split only for the loader and the footer logo, never for reading text. ✅

**Breaks the rules.** ⛔ Gradient-painted text (a moving gradient fill). Do the paint as per-word colour steps. ⛔ Blur-in text. ⚠ Character splits hurt screen readers; the whole text keeps an `aria-label` and the pieces are `aria-hidden`.

## 6 · Scroll reveals and parallax

**What it does.** Content enters as it is scrolled to; layers move at different speeds; blocks pin and others pass over them.

**Best examples.**
- [nightfold](https://nightfold.framer.website): layers named by depth: "Depth 0.10 · Sky + far ridges", "Depth 0.40 · Mid ridges", "Depth 0.45 · Sound chip". A depth factor per layer is the cleanest parallax recipe in the set.
- [okayish](https://okayish.framer.website) and [loop-launch](https://loop-launch.framer.website): stacked step cards that pin and let the next one cover them.
- [sherbet](https://sherbet.framer.website) and [radiant-template](https://radiant-template.framer.website): a pinned phone with steps that change beside it.
- [gymix](https://gymix.framer.website): cards drifting at different speeds (about 37 and 59 px of offset between two samples).
- [arena-theta-plum](https://arena-theta-plum.vercel.app): one fixed stage whose clips and photos are swapped by scroll through two long spacer blocks (3 465 px and 1 890 px); the page above it is only text and phones.

**Measured.** 33 of 45 have at least one sticky block, 19 have three or more. Rise distances 10 to 40 px; scale-in from 0.85 to 0.94 on cards and a settle from 1.08 to 1.0 on photos. 17 sites add Lenis for inertia.

**ARENA rebuild.** (1) A pinned stage with a `progress` value from scroll, as `Hero.tsx` does today. (2) A depth factor per layer in photo frames: 0.10, 0.25, 0.45, with travel capped at ±32 px. (3) A pinned phone with steps (How it works). (4) Stacked sticky cards for the three user groups. (5) No Lenis by default: native scroll, with the scroll value smoothed by a critically damped spring (`packages/ui-web/src/spring.ts`) so the effects feel smooth without hijacking the scroll. ✅

**Breaks the rules.** ⛔ Fade masks at the edge of a parallax frame (gradient masks). ⚠ Lenis takes over wheel, keyboard and anchors; if the owner misses the glide we can add it behind a flag, off for touch and reduced motion.

## 7 · Galleries

**What it does.** A set of images or screens the visitor can drag, scroll or hover.

**Best examples.**
- [bungee](https://bungee.framer.website): an arch-window strip (horizontal track, 1 376 of 1 836 px visible).
- [extended-moment-826268](https://extended-moment-826268.framer.app): a squad track 4 424 px wide in a 1 312 px window, with the system cursor hidden and a custom one.
- [milastone](https://milastone.framer.website) and [photographer-lens](https://photographer-lens.framer.website): a round arrangement of bubbles that drift and preview on hover.
- [swift-template](https://swift-template.framer.website) and [radiant-template](https://radiant-template.framer.website): phone screens alternating with copy.
- [cursr](https://cursr.framer.website): project rows that reveal a picture beside the pointer.
- [hoopss](https://hoopss.framer.website): a six-photo grid with captions.

**Measured.** 3 true horizontal tracks. The fade-in of grid items uses delays of 0.1 to 0.2 s per item.

**ARENA rebuild.** The gallery shows real app screens, which exist: the phone app at `/phone` and the owner dashboard at `/m`, and the captures in `studio/shots/`. A draggable track with a critically damped spring and velocity projection, a "Drag" cursor disc on pointer devices, 44 px previous and next buttons, and native scroll-snap on touch. Photography appears in the brand's containers: Pin (once per layout, large), Arch (for places), Rounded rectangle. ✅ `direction.md` §9.

**Breaks the rules.** ⛔ 3D carousels (agenciex) and radial galleries of dozens of nodes (photographer-lens): heavy, and the radial ones read as decoration. ⛔ Text on a photo with a fade scrim.

## 8 · Marquees

**What it does.** A row of items moving sideways, forever.

**Best examples.**
- [okayish](https://okayish.framer.website): two rows running in opposite directions.
- [habitline-wbs](https://habitline-wbs.framer.website): three tickers at different speeds (offsets of -7, -20, +9 and +28 px between samples).
- [courtiva](https://courtiva.framer.website) and [varlon](https://varlon.framer.website): a coloured band of values, tilted on varlon.
- [loop-launch](https://loop-launch.framer.website): a strip across the very top of the page.
- [extended-moment-826268](https://extended-moment-826268.framer.app): a scores strip.
- [arena-theta-plum](https://arena-theta-plum.vercel.app): the four sports repeated, moving `translateX(-50%)` on a **60 s linear infinite loop**, with a reduced-motion rule that stops it.

**Measured.** 24 of 45. 9 to 20 px between two samples 350 ms apart, so about 25 to 60 px/s. Always linear. The list is duplicated so the loop closes.

**ARENA rebuild.** Linear is right for a marquee (a constant ambient move, like the hold timer), and is the one place we do not use the brand curve. 40 px/s, `translateX(-50%)` over a duplicated list, the duplicate `aria-hidden`, paused when off screen, hovered or focused. Items: the seven sports of the pin set (Football · Basketball · Tennis · Volleyball · Padel · Track · Swimming), with a Stone dot between them (not Signal: Signal means live). Counts as one of the two ambient animations allowed on screen. ✅

**Breaks the rules.** ⛔ Tilted bands over a photo with a gradient edge. ⚠ Never put numbers, partners or results in a ticker unless they are real.

## 9 · Hover effects

**What it does.** The element answers the pointer.

**Best examples.** [nightfold](https://nightfold.framer.website) and [oko](https://oko.framer.website): the nav label rolls (two copies stacked; the layers are literally named "Label (roll)" and "Roll / Label, next"). [violet](https://violet.framer.media): the roll runs per letter. [hoopss](https://hoopss.framer.website): a "Color Reveal" fill wipes across a button. [flowing-porcupine-450501](https://flowing-porcupine-450501.framer.app): scale 1.03 with a background step from 4 % to 10 % white. [coorda](https://coorda.framer.website): scale 0.98 and opacity 0.8.

**Measured.** 137 probes (the first three controls on each of 45 sites). A background step on 19 (14 %), a transform on 15 (11 %), a size change on 10 (from +2 % to +31 %), a colour change on 5, a border on 5, an opacity drop on 4 (to 0.7 or 0.8). **44 probes (32 %) changed a child**, not the element itself: a label that rolled one line height (about 14 to 19 px), an arrow that slid, a text colour that flipped. Of the CSS transitions that exist, 0.2 to 0.35 s are common; one uses a bouncy curve (`cubic-bezier(0.34, 1.56, 0.64, 1)`).

**ARENA rebuild.** Hover is a tone step plus one thing inside: (1) the label roll on every nav and text button, 250 ms; (2) cards: the picture inside its frame scales to 1.04 (never the frame), 400 ms; (3) rows: a hairline fills left to right and the title shifts 12 px, 250 ms; (4) buttons: a solid tone step, 150 ms; (5) the Live dot never reacts to hover. Pointer devices only. ✅

**Breaks the rules.** ⛔ Bounce or overshoot. ⛔ Glow or shadow growth on hover. ⚠ Hover that hides information: everything reachable by hover is also reachable by focus.

## 10 · Click effects

**What it does.** The press, the confirmation, the thing that happens on click.

**Best examples.** [funky-elements-040814](https://funky-elements-040814.framer.app): a switch whose click swaps the whole site's theme, so the click is felt across the page. [fitflow-template](https://fitflow-template.framer.website): a menu button that turns into "Close". [arena-theta-plum](https://arena-theta-plum.vercel.app): the refund slider; a click on Flexible, Moderate or Strict re-prices a real example.

**Measured.** Press scale 0.98 on the coorda buttons. Few templates add anything beyond a press and a state change.

**ARENA rebuild.** (1) Press: scale 0.97 within 100 ms and back (the brand's press). (2) A single hairline ring from the click point: scale 0.4 → 1.4 and opacity 0.6 → 0 over 400 ms, on primary buttons and the gallery only. (3) The refund choice on the Players page, as a real control. (4) The menu button morphs to Close in 250 ms. (5) The Signal dot in a button does not pulse on click (the pulse is for live). ✅

**Breaks the rules.** ⛔ Confetti bursts and sound. ⛔ Ripples as a gradient. ⚠ A theme switch: the site is dark only; the Dark mode switch lives in the app's menu.

## 11 · Cursor effects

**What it does.** Something follows the pointer, or the system cursor changes with what it is over.

**Best examples.** [agenciex](https://agenciex.framer.website): a 30 px ring with a 4 px dot. [joyful-studies-761814](https://joyful-studies-761814.framer.app): a 28 px ring with an 8 px dot. [oko](https://oko.framer.website): a 10 px ring and a 10 px dot. [vividtheory](https://vividtheory.framer.website): one 16 px dot. [cursr](https://cursr.framer.website): a 12 px dot. [halvorne](https://halvorne.framer.website): a 40 px ring. [hoopss](https://hoopss.framer.website) and [getpixl](https://getpixl.framer.website): small squares. [fun-professionals-178852](https://fun-professionals-178852.framer.app): the pointer swaps the hero photo's variant ("Magnetic lens swap").

**Measured.** 9 of 45; 5 hide the system cursor (`cursor: none`).

**ARENA rebuild.** Restraint. The system cursor stays everywhere except inside gallery and image regions, where a 72 px Chalk disc with a Black "Drag" or "View" label replaces it. It follows the pointer on a critically damped spring and scales in 250 ms. A 12 px dot follows on links only. Off for touch and reduced motion; never on forms or text. `Magnetic` (already built) leans buttons 0.2 of the pointer's distance. ✅ `direction.md` §7.

**Breaks the rules.** ⛔ `mix-blend-mode: difference` cursors (colour inversion, not tokens). ⛔ Hiding the system cursor on the whole page: it hurts low-vision users.

## 12 · Backgrounds and textures

**What it does.** The ground behind the content gives the page its weather.

**Best examples.** [nightfold](https://nightfold.framer.website) (a starfield and layered ridges), [flowing-porcupine-450501](https://flowing-porcupine-450501.framer.app) (particles), [cursr](https://cursr.framer.website) (concentric lines like a tunnel, drawn with fine strokes), [halvorne](https://halvorne.framer.website) and [hoopss](https://hoopss.framer.website) (a film-grain layer), [extended-moment-826268](https://extended-moment-826268.framer.app) (a lit stadium), the owner's [arena-theta-plum](https://arena-theta-plum.vercel.app) (full-bleed solid lime fields between video scenes).

**Measured.** 23 of 45 lean on gradients; 24 on blur. These are the effects that carry most of the "premium" look in the set, and they are exactly what ARENA bans.

**ARENA rebuild.** Depth from solid tone steps: Black, Night, Pitch, and the surface steps between them. Lines are the only illustration: court lines and streets at hairline weight, drawn on with `DrawIn` (already built). One texture: **mown stripes**, alternating bands of two close solid tones, like a cut pitch, moving slowly by scroll. Real photography under floodlights does the glow. ✅

**Breaks the rules.** ⛔ Glow, bloom, light streaks, starfield bloom, gradient meshes, blurred blobs, film grain over text, purple (violet, nightfold). ⛔ Tinted duotone photos: "never a green tint, never a duotone".

## 13 · Page transitions

**What it does.** Moving between pages is a designed moment, not a jump.

**Best examples.** [joyful-studies-761814](https://joyful-studies-761814.framer.app) (a named page-transition layer: "THE SIGNAL"), [hoopss](https://hoopss.framer.website) (a colour wipe), [funky-elements-040814](https://funky-elements-040814.framer.app) (cross-fade), and the loaders of [oko](https://oko.framer.website) and [halvorne](https://halvorne.framer.website) reused between routes.

**Measured.** Not measurable from a single page load (they run on navigation); where the layer names are public they confirm a cover layer plus a label of the destination.

**ARENA rebuild.** The **bank**: six full-height Black columns rise one after another (30 ms apart, 250 ms each, on the brand curve), the route changes behind them, and they leave the same way. The Live Pin and the destination's name (Sora 800, 24 px) show while covered. The corner Pin and the Menu button stay above the cover, so the visitor always has an anchor. Total about 0.9 s. Reduced motion: a 150 ms fade of the content. ✅ `direction.md` §7.

**Breaks the rules.** ⛔ Wipes with a soft edge. ⛔ A cross-fade that needs `clip-path` or blur animation. ⚠ Wait only for the next route's paint, never for a fixed time.

## 14 · Section layouts

**What it does.** How a page is chopped and ordered.

**Best examples.**
- Alternating phone and copy: [radiant-template](https://radiant-template.framer.website), [swift-template](https://swift-template.framer.website), [nightfold](https://nightfold.framer.website).
- A list as big type rows: [rotating-face-883479](https://rotating-face-883479.framer.app) (programmes), [cursr](https://cursr.framer.website) (services), [ramivoss-template](https://ramivoss-template.framer.website) (names between rules).
- A schedule table: [rotating-face-883479](https://rotating-face-883479.framer.app), [spinn](https://spinn.framer.website) ("This week", with Book buttons). This maps straight to ARENA's slot lanes.
- A stat row: [courtiva](https://courtiva.framer.website), [fitflow-template](https://fitflow-template.framer.website).
- A policy slider: the owner's [arena-theta-plum](https://arena-theta-plum.vercel.app) (Flexible · Moderate · Strict, with the refund in naira).
- FAQ as an accordion: arena-theta-plum, [gymix](https://gymix.framer.website).
- A big closing call: arena-theta-plum ("Your ball."), [loop-launch](https://loop-launch.framer.website) (a top strip and "Get it free today").

**Measured.** Typical page height 11 000 px (median), 8 to 14 sections. The owner's own site is 11 453 px.

**ARENA rebuild.** See the wireframes in `direction.md` §10. Stat rows only with real numbers from the product (never invented); the live counter comes from the realtime feed or is left out. ✅

**Breaks the rules.** ⛔ Stat counters with made-up numbers (sherbet, courtiva, fitflow all carry such rows). ⛔ Testimonial and press rows with invented names. ⛔ A white section: the site stays dark; Chalk may be used for cards and pills only.

## What the owner's experiment has that we keep

The site at `arena-theta-plum.vercel.app` is a SvelteKit page with no animation library (no GSAP, no Lenis, no Framer Motion in its bundle): its motion is hand-written with IntersectionObserver, pointer events, requestAnimationFrame and CSS. That is a good sign for performance: it is 11 453 px of scroll with about 149 KB of JavaScript (uncompressed) in the preloaded modules, three short video clips, 9 WebP images and one canvas. It uses a lime accent `#C9F73F`, the typeface Geologica, and the easing `cubic-bezier(.16, 1, .3, 1)` with a `.7, 0, .2, 1` for the big moves.

**Structure to keep (the content and the order).**
1. A fixed header with four anchors and a "Get the app" link, and a pinned stage behind everything.
2. **Find. Book. Play.** as a three-word opener with one line under each, over a night football clip.
3. "Four sports: Football, basketball, tennis, padel" as a small chip, then a **sport morph**: the stage swaps clips as you scroll (basketball, then a giant tennis ball with a sport carousel).
4. "Booked in three steps": Find a court, Pick a time, Pay and you're on, each with a close-up of the real screen. (Correct for us: Paystack only, and the slot is held for 10 minutes.)
5. A **marquee** of the four sports.
6. **"Can't make it? Know what you'll get back"**: a Flexible · Moderate · Strict control that shows the refund in naira for a ₦60,000 court. This is the best idea in the file: it makes the refund rule something you can touch, and "show the exact refund in naira" is already a product rule.
7. "Enter a cup with your team" (tournaments) beside the phone.
8. "Turn up. Tap once." (check-in within 200 m, 15 minutes before).
9. "Fill every empty hour" for owners: bookings, calls and walk-ins on one timeline, with the lanes and a payment link shown.
10. "Before you book": an FAQ accordion (upfront payment, fees, a failed payment, owner cancels, no-show).
11. A closing photo line and a **footer wordmark across the full width**.

**Things to keep in spirit, rebuilt in our system.** The one fixed stage that outlives the sections. Lines that rise out of masks. The way every phone sits beside a sentence about one thing. The calm: one idea per screen.

**Things to change.** The lime fields (Signal is never a large background), the light FAQ section (dark only), five gradients in its CSS (scrims and a slider fill), Geologica (Sora only), the video clips (weight, and we use real app screens and stills), and the typed footer word (use the real lockup). Its words "Find. Book. Play." are the brand's pillars and stay. The page has **no Share** step: the brand's four pillars are Find · Book · Play · **Share**, so add Share.

## Appendix · the 45 templates one by one

Display font and h1 size are as computed; an h1 under 30 px means the real headline is not an `<h1>`. "Signals" are what the script found; a missing signal is not proof of absence. The experiment site is covered above.

| # | Site | Display font · h1 | Signals found | What is worth taking, and the catch |
|---|---|---|---|---|
| 1 | [sherbet](https://sherbet.framer.website) | Bricolage Grotesque · 106px | loader · ticker · sticky · gradient · blur | Photo tiles orbiting a phone on a dark ground; sticky 'How it works' with a phone stage; stat row. Glow and 55 gradients, so only the layout. |
| 2 | [okayish](https://okayish.framer.website) | DM Sans · 76px | loader · ticker · sticky · blur | Template preloader, tall pill columns as the hero, two tickers running opposite ways, stacked step cards with giant numerals. |
| 3 | [janeb](https://janeb.framer.website) | Urbanist · 128px | loader · ticker · sticky · gradient | Inline toggle switches inside the headline; label-roll nav; floating dock. Light ground. |
| 4 | [bungee](https://bungee.framer.website) | Inter Display · 70px | loader · Lenis · ticker · sticky · h-scroll · blur | Arch-window image strip as the hero (the brand's Arch container); '+' menu button; horizontal gallery; Lenis. |
| 5 | [agenciex](https://agenciex.framer.website) | Roboto · 15px | loader · cursor · ticker · sticky · gradient · blur | Ring and dot cursor (30 px ring, 4 px dot), 3D ring of cards, logo-only loader. WebGL and heavy blur. |
| 6 | [lunera](https://lunera.framer.ai) | Geist · 64px | Lenis · sticky · h-scroll · gradient | Phone with floating UI cards; horizontal feature track. Sky gradient, light ground. |
| 7 | [coorda](https://coorda.framer.website) | Open Runde · 78px | ticker · gradient · blur | Full-bleed photo hero with picture chips inside the headline; logo ticker along the bottom; 25 videos. |
| 8 | [nightfold](https://nightfold.framer.website) | Inter Display · 60px | ticker · gradient · blur | Parallax depth stage named by depth (0.10 sky, 0.40 ridges, 0.45 chip); label-roll nav; 33 appear entries. Glows and 45 gradients. |
| 9 | [swift-template](https://swift-template.framer.website) | Inter Display · 94px | Lenis | Dark bento cards and phone mockups alternating with copy; Lenis. Plain and clean. |
| 10 | [timetemplate](https://timetemplate.framer.website) | Inter Display · 64px | Lenis | Coming-soon: one big ticking clock face as the whole page. Another agent has coming-soon. |
| 11 | [radiant-template](https://radiant-template.framer.website) | Figtree · 64px | Lenis | Phone mockups alternating left and right; tabbed feature switch; menu button. Light ground. |
| 12 | [violet](https://violet.framer.media) | Inter · 64px | Lenis · ticker · sticky | Metal 3D icons in a card grid. Purple and glow: nothing to take but the grid. |
| 13 | [habitline-wbs](https://habitline-wbs.framer.website) | Stack Sans Headline · 90px | Lenis · ticker · gradient · blur | Three tickers at three speeds; phone with floating chips; 17 videos; Lenis. |
| 14 | [fusion](https://fusion.framer.website) | DM Sans · 70px | blur | Dark hero hands off to a white section; tilted phone. Simple handoff. |
| 15 | [loop-launch](https://loop-launch.framer.website) | sans-serif · 12px | gradient | Top ticker strip, floating sticker pills (infinite bob), pill-chip menu panel, stacked sticky scenes. Bob is a bounce. |
| 16 | [omny](https://omny.framer.ai) | Inter Display · 90px | loader · sticky · blur | Tiny glyph loader, one hero object, caps headline fade. Glow. |
| 17 | [getpixl](https://getpixl.framer.website) | Bricolage Grotesque · 136px | loader · cursor · ticker · gradient · blur | Equaliser-bars loader, mascot cards, small square cursor. Neon glow and gradients. |
| 18 | [flowing-porcupine-450501](https://flowing-porcupine-450501.framer.app) | Clash Display · 92px | sticky · gradient · blur | Star-particle hero, concentric-ring loader, button hover scale 1.03 with a tone step, name ticker. Glow. |
| 19 | [vividtheory](https://vividtheory.framer.website) | Host Grotesk · 247px | cursor · sticky · blur | 247 px headline over a silhouette; cursor:none with a 16 px dot; five sticky blocks. |
| 20 | [fitflow-template](https://fitflow-template.framer.website) | Manrope · 167px | Lenis · gradient | Lenis; card-stack team carousel; dropdown menu panel; large stat numbers. Pink and teal gradient ground. |
| 21 | [sabi-yoga](https://sabi-yoga.framer.website) | Geologica · 72px | ticker · sticky | Floating avatar cluster; breathing badge halo; ten sticky blocks. Calm and light. |
| 22 | [waitova](https://waitova.framer.website) | Alpha Lyrae · 48px | Lenis · blur | Coming-soon: early-access card with a countdown. Another agent has coming-soon. |
| 23 | [funky-elements-040814](https://funky-elements-040814.framer.app) | Bricolage Grotesque · 108px | loader · gradient · blur | Logo-only loader on cream; highlighted words in the headline; a dark-mode switch whose click swaps the whole theme. |
| 24 | [rotating-face-883479](https://rotating-face-883479.framer.app) | Alumni Sans · 140px | loader · sticky · gradient | Condensed caps display; programmes as big type rows; a weekly timetable. Maps to our sports list and slot lanes. |
| 25 | [fun-professionals-178852](https://fun-professionals-178852.framer.app) | JetBrains Mono ·  | loader | Black loader, pointer swaps the hero's variant ('Magnetic lens swap'), mono micro-type, menu overlay. Red field. |
| 26 | [extended-moment-826268](https://extended-moment-826268.framer.app) | Anton · 132px | cursor · h-scroll · gradient · blur | Kestrel Athletic: a floodlit 3D stadium hero, match countdown, scores ticker, horizontal squad track, cursor:none. Closest to ARENA's world. Glow and 25 gradients. |
| 27 | [courtiva](https://courtiva.framer.website) | Anton · 136px | loader · ticker · gradient | Sports club: value ticker band, stat cards, player cards. Orange field. |
| 28 | [negativesplit](https://negativesplit.framer.website) | Saira · 244px | loader · Lenis · sticky · gradient · blur | Running club: speed-blur hero, slanted caps, cart, Lenis, six sticky blocks. 336 gradients. |
| 29 | [halvorne](https://halvorne.framer.website) | Bricolage Grotesque · 414px | loader · cursor · gradient | Giant wordmark over film, grain layer, 40 px cursor ring, char-split 414 px headline, 'Preloader'. |
| 30 | [coppeliaband](https://coppeliaband.framer.website) | Bebas Neue ·  | ticker | Glitch-offset headline (RGB split), 19 appear entries. Off-brand look. |
| 31 | [bewildered-pentagon-462916](https://bewildered-pentagon-462916.framer.app) | Archivo Black · 72px | ticker · sticky · gradient · blur | Greyscale tile field; a statement that fills with colour as you scroll; nine sticky blocks; one solid red panel. |
| 32 | [rogue](https://rogue.framer.media) | Geist · 52px | Lenis · ticker | Blur-to-sharp portrait; alternating two-column rows; Lenis. |
| 33 | [gymix](https://gymix.framer.ai) | Unbounded · 80px | Lenis | Lenis; cards that drift at different speeds (37 and 59 px); Unbounded (banned by us). |
| 34 | [pota](https://pota.framer.website) | Inter · 96px | loader · ticker · sticky · gradient · blur | Statement painted grey to ink word by word on scroll; per-character headline split. Light ground. |
| 35 | [sarofinance](https://sarofinance.framer.website) | Switzer · 88px | loader · ticker · sticky · gradient · blur | App icons hang on strings; scroll-painted text; 101 blur filters. Light ground. |
| 36 | [joyful-studies-761814](https://joyful-studies-761814.framer.app) | Funnel Display · 120px | loader · Lenis · cursor · sticky · gradient · blur | 'RwLoader · THE FIRST PING (once per session)', 'RwPageTrans · THE SIGNAL', ring (28 px) and dot (8 px) cursor, Lenis, radar chart. |
| 37 | [oko](https://oko.framer.website) | Mona Sans · 28px | cursor | Ghost wordmark loader into a giant wordmark; capsule nav with label roll; 10 px ring and dot cursor. |
| 38 | [photographer-lens](https://photographer-lens.framer.website) | Geist · 12px | Lenis | Radial gallery of about 60 circles that drift (18 moving nodes); Lenis. White ground. |
| 39 | [varlon](https://varlon.framer.website) | Geist · 128px | loader · ticker · sticky | Tilted red ticker band; serif italic accents; 'Agency Intro' loader. |
| 40 | [spinn](https://spinn.framer.website) | Inter · 112px | loader · gradient · blur | Contact dialog with a photo; counter tick ('99 rpm'); hover rows (Rhythm, Power, Endurance). Glowing streaks. |
| 41 | [arvion](https://arvion.framer.website) | Inter · 110px | Lenis · sticky · gradient · blur | Floating pill nav with a menu panel and a photo; services carousel; Lenis. Lime on black. |
| 42 | [hoopss](https://hoopss.framer.website) | Oswald · 140px | Lenis · cursor | Colour-fill loader with the wordmark, 'Color Reveal' button hover, 20 px square cursor, Lenis. |
| 43 | [ramivoss-template](https://ramivoss-template.framer.website) | Host Grotesk · 192px | Lenis | Name list between hairline rules, a 3D object inside the headline, giant footer type; Lenis. |
| 44 | [milastone](https://milastone.framer.website) | Geist ·  | blur | Bubble gallery on a circle with a hover preview, live clock and coordinates HUD, counter loader. |
| 45 | [cursr](https://cursr.framer.website) | Instrument Serif · 120px | loader · cursor · blur | The one true full-screen centred menu list; project rows with a hover image; 'Header On Scroll', seven scroll triggers. Tunnel lines. |
