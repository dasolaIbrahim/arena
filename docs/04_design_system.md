# 04 · Design system: Floodlight

Tokens live in `tokens/tokens.json`. That file is the source of truth; this document explains how to use them. **Never hard-code a colour, size, radius or duration in a component.**

## 1. Colour

### Default theme
**Floodlight (dark) is the default everywhere.** Chalk (light) is opt-in (Settings → Appearance: Dark · Light · Match system). Every design starts in dark; light is verified second, but it must hold the same craft bar.

### Roles, not swatches
- **Canvas / base / raised / sunken:** the four surface steps. In dark (Floodlight), elevation = a surface step plus a hairline top edge, **not** shadows.
- **Live green (#22E27A) is reserved for:** the primary action in dark, the "go" action in light, Live status, and the focus ring in dark. The total live green area on a screen should stay ≤ ~5%.
- **Primary action by theme:**
  - Chalk (light): **black button, chalk label, a small live-green dot or arrow as the accent.** Why: live green on chalk has a 1.5:1 edge contrast, so a black button reads better in sunlight.
  - Floodlight (dark): **live green button, black label** (11.5:1).
  - Use `action.go` (green in both themes) only for the moment of play: **Check in**, **Pay ₦X**, **Book**.
- **Dark green (#0F3B2B)** = merchant chrome (Dugout), app icon tile, and hero bands on public web. It is never used for player chrome.
- **Mint** = soft success backgrounds and the selected state of chips in light.
- **Red** = Closed status and destructive confirmation only.

### Checked contrast (WCAG 2.2)
| Pair | Ratio | Use |
|---|---|---|
| ink.950 on green.400 | 11.48 | Dark primary button text ✅ |
| ink.950 on green.500 | 5.69 | Pressed state ✅ |
| white on green.500 | 3.46 | ❌ never use for text |
| ink.50 on darkGreen | 11.06 | Merchant chrome text ✅ |
| ink.600 on chalk | 8.48 | Secondary text ✅ |
| ink.500 on chalk | 5.12 | Tertiary text ✅ |
| green.600 on chalk | 4.74 | Status text in light ✅ |
| amber.700 on chalk | 5.60 | Full status in light ✅ |
| red.700 on chalk | 5.74 | Closed status in light ✅ |
| ink.400 on ink.900 | 5.55 | Tertiary text in dark ✅ |
| red.400 on ink.950 | 7.10 | Closed status in dark ✅ |
| green.400 on chalk | 1.52 | ❌ never use for text or icons on chalk |

Amber, grey and red hex values are a studio proposal that matches the logo book swatches; confirm them with the brand designer (see the open questions).

## 2. Typography: Archivo family

- **Archivo Expanded** (800/700) for display, titles, numbers and labels. This is the poster voice, and it matches the "Match Day" logo direction.
- **Archivo** (normal width) for all running UI text. **Never** set body copy, buttons or list rows in Expanded (that was the old file's mistake).
- **Tabular numerals everywhere** for money, time, countdowns and counts.
- Type scale: see `tokens.font.scale`. On one card, use at most 3 sizes and 2 weights.
- Body text is never below 16 pt (PRD). Footnote (13) is for metadata only, never for a sentence the user must read to act.
- **Label** style (11 pt, Expanded, uppercase, +0.8 tracking) for section eyebrows and status chips. Use it sparingly.
- Number formatting lives in `format.ts`: `naira(12500) → ₦12,500`, `timeRange → 6:00pm to 7:00pm`, `date → Sat 4 Oct`, `km(2.43) → 2.4 km`, `km(12.6) → 13 km`.

## 3. Space, layout, radius

- 4-pt base. Screen gutter 20. Card padding 16. Gap between sections 32. Inside cards: 8 and 12.
- **Rhythm rule:** spacing between groups ≥ 2× the spacing within a group.
- Radius: chips and buttons are **pill** (the stadium shape, an echo of the pin head). Cards 20. Sheets 28 (top corners). Inputs 14. Images inside cards 14.
- The bottom action bar is 88 pt (safe area added). It holds the price on the left and the CTA on the right.
- Web: content max 1200. Merchant sidebar 248. Admin rail 216. 12-column grid, 24 gutter.

## 4. Iconography

- Use the logo book's 32-icon set: rounded strokes, 1.75 stroke at 24 px, round caps and joins.
  - **Sports** are drawn as courts seen from above.
  - **Amenities:** Floodlights, Showers, Parking, Tuck shop, Seating, CCTV, Accessibility, Verified arena, Location pin.
  - **Navigation:** Home, Search, Map, List, Filter, Tournaments, Live feed, Notifications, Profile, Bookings.
  - **Status:** the six status symbols.
- Until the SVGs arrive, draw them as React components in `packages/ui/icons/` following the descriptions, or start from Phosphor or Lucide shapes adjusted to stroke 1.75 (closest match). Keep **one** `Icon` API so they can be swapped.
- **No emoji in UI.** No mixing of icon families.

## 5. Imagery

- Real venue photos only. Crop: card 16:10, hero 4:3, feed 4:5.
- Low-data loading: thumbhash placeholder → a 320 px webp → full size on demand (tap or wifi). The image component takes `priority` and `quality` props and reads a `dataSaver` setting.
- Dark-theme photo treatment: a −6% exposure overlay, plus a bottom gradient (ink 0 → 64%) only where text sits on the image.
- No video autoplay on cellular. In the feed, one player is active at a time.

## 6. The Live Pin (chosen logo) & status badges. Full spec: `brand/LOGO.md`

- `<Logo variant="mark|wordmark|lockup|stacked" status?="live|available|booked|full|ask|closed" />`
  - Lockup: Live Pin 4.2 (pin + ARENA wordmark in Archivo Expanded, black or chalk). **This is the final direction.**
  - The status badge sits on the pin's **shoulder**. The mark itself never changes colour.
- `<MapPin sport="football|basketball|tennis|volleyball|padel|track|swimming" status=… selected? />`
  - Built in react-native-svg: a stadium-shaped head with the court glyph inside, and the status badge on the shoulder.
  - Selected: scale 1.15 plus an ink ring.
  - Live: the badge pulses (floodlight).

## 7. Component inventory (build these in `packages/ui`, show them all in a dev "Kitchen Sink" screen)

Each component lists its **anatomy · variants · states**. All components support both themes, merchant chrome where it applies, Dynamic Type up to 1.3×, RTL-safe spacing, and accessibility labels.

| Component | Anatomy & variants | States / notes |
|---|---|---|
| **Button** | label, optional leading icon, optional trailing price; `primary`, `go`, `secondary`, `ghost`, `danger`; sizes L (56), M (48), S (36, web only) | default, pressed (scale 0.97 + pressed colour), loading (label → 3-dot chalk pulse, keeps width), disabled (reason shown nearby, never silent) |
| **HoldButton** | Press and hold for check-in and destructive owner actions; a ring fills over 900 ms | idle, holding (haptic ticks), complete (success haptic), cancelled (spring back) |
| **Input** | label above, field, helper or error below, optional prefix (₦, +234) | focus ring 2 px, error (red text + icon, message says what to do), disabled |
| **OTP field** | 6 cells, auto-advance, paste, SMS autofill (Android SMS Retriever / iOS oneTimeCode) | resend timer "Resend in 0:42", wrong code (shake 6 px × 3, 240 ms, + message), success |
| **Chip / Filter chip** | pill; optional icon or count | selected (mint bg + ink text in light / raised + green outline in dark) |
| **StatusBadge** | symbol + label; sizes: dot, compact, full | the six statuses; Live pulses |
| **ArenaCard** | photo 16:10 · name · area · distance · sport icons · rating (count) · price "from ₦X/hr" · status badge · live count "8 playing" | skeleton, no photo (court-line placeholder), saved heart |
| **ArenaRow** (list, dense) | thumb 64 · name · meta line · status | |
| **SlotChip** | time "6pm" · state | free, selected, taken (striped, not tappable), held by you, live, past |
| **SlotPicker** (player) | date strip + duration + one lane of SlotChips for one arena, a "now" line | selected slot springs; adjacent slots extend the pill; tap a taken slot → tooltip "Booked"; long press → slot details |
| **PriceBreakdown** | rows: slot price, service fee, (discount), total; policy line; payment mode line | identical everywhere (checkout, cancel, owner view) |
| **PolicyBadge** | preset name + one plain line + info sheet | Flexible / Moderate / Strict |
| **HoldTimer** | "Held for you · 9:41", scoreboard digits + draining chalk line | > 60 s normal, ≤ 60 s amber + 1 haptic, 0 → expired state |
| **MatchdayTicket** | arena (name · venue), date, time (scoreboard), players, code, perforated stub, status strip | upcoming, check-in open (green strip + CTA), live, completed, cancelled, no-show (+ dispute) |
| **BookingCard** (list) | date tile · arena · time · status | |
| **ArenaLanes** (owner) | the owner's arenas as columns × time rows, sticky arena headers, a "now" line | horizontal scroll if > 3 arenas; blocks per booking source; used in M04, Calendar, W01, W07 |
| **MapMarker / Cluster** | pin (above); cluster = stadium pill "12 · 3 live" | cluster expands with a spring; marker selection opens a peek card |
| **MapPeekCard** | bottom card over the map: thumb, name, status, next free slot, Book | swipe between nearby arenas (snap) |
| **TournamentCard** | sport glyph · name · dates · fee · spots left meter · status label | Registration open / Few spots / Full / Ongoing / Finished |
| **Bracket** | rounds as columns, match cards, connectors drawn as chalk lines | pinch/scroll; your team highlighted; live match pulses |
| **StandingsTable** | pos · team · P W D L GD Pts | sticky header; your row tinted mint |
| **FeedPost** | header (user, arena tag, time), media 4:5, caption, likes, share | one active video; tap to load on cellular |
| **RatingStars** | 5 rounded stars; input and display | half-steps for display only |
| **EmptyState** | court-line illustration (1 stroke) · title · one sentence · one action | |
| **Skeleton** | content-shaped blocks, shimmer at 1.2 s (opacity only), off under reduce motion | |
| **Toast** | Glass · icon · message · optional Undo; bottom, above the tab bar | success, error, info; auto-dismiss 4 s, or 6 s with Undo |
| **Banner** | inline, full-width: offline, strike warning, prepay-required, verification pending | dismissible if not critical |
| **BottomSheet** | handle, title, content, sticky footer | snap points; drag to dismiss; keyboard-aware |
| **ModeSwitch** | player ⇄ merchant toggle + transition | |
| **ModePill** (merchant) | "Merchant · Legends Court ▾" | arena switcher sheet |
| **SegmentedControl** | 2–4 segments; animated thumb | |
| **DateStrip** | 14 days horizontal; weekday + date; dots for availability | today marked; selection springs |
| **Stepper / ProgressSteps** | for KYC and onboarding | |
| **Avatar / AvatarStack** | | "+11 players" |
| **KPI tile** (web) | label · value (score numerals) · delta · sparkline | |
| **DataTable** (web) | sortable, sticky header, row actions, bulk select, keyboard focus row | dense (admin) / comfortable (merchant) |
| **CommandPalette** (web) | ⌘K | Glass surface |
| **Glass** | `variant: bar, control, card, toast, sheetHeader`; owns the blur, tint, highlight, border and fallbacks (§9) | live blur / frosted solid / reduce transparency; scroll-linked opacity for top bars |
| **FloatingTabBar** | Glass pill, 5 tabs, a sliding solid lens behind the active icon, labels below the icons | lens springs between tabs; hides on scroll-down in Feed and Explore list, returns on scroll-up |

## 8. Accessibility rules
- Contrast AA minimum (the table above). Tap targets ≥ 44 × 44.
- Every status = symbol + label. Every icon-only button has an accessibility label.
- Dynamic Type / font scaling up to 1.3× without clipping. Test at the largest size.
- Reduce motion: replace movement with fades, and stop ambient pulses.
- Screen reader order follows the visual order. Group card contents as one element with a combined label ("Legends Court, Ikeja, 2.1 kilometres, Live, 8 playing, from 12,500 naira per hour").
- Focus visible on web (2 px focus ring + 2 px offset). Full keyboard paths in admin.

## 9. Glass material: clean, moderate, functional (client requirement)

> In the spirit of the latest iOS (Liquid Glass): **a light, translucent layer for the controls that float above content**, so the map, the pitch photo or the list stays visible underneath. Glass is a *material for chrome*, not a decoration. Done right, it feels premium and calm. Overdone, it becomes the slop we ban.

### Where glass is used (and only here)
| Surface | Notes |
|---|---|
| **Tab bar** (player) | A floating pill tab bar inset 12 pt from the edges and bottom safe area, glass, radius pill. The active tab gets a solid chalk or ink "lens" behind its icon that slides between tabs (`spring.snappy`) |
| **Top bars over scrolling content** | Transparent at rest, turning to glass as content scrolls under (0 → 1 opacity over 24 pt of scroll). Arena detail header over the gallery; Home header |
| **Map overlay controls** | Search field, sport chips row, the Live-now toggle, recenter, the Map/List segmented control, cluster count pills. This is the hero use: the map shows through |
| **Map peek card** | Glass card over the map. Its content (photo, text) sits on a solid inner surface if contrast needs it |
| **Bottom sheet header & handle zone** | The sheet body stays solid (surface.raised). Only the top 56 pt (handle + title) is glass while the sheet is at peek height |
| **Bottom action bar** (price + CTA) | Glass bar; **the CTA button inside stays solid** (`action.go`) |
| **Toasts & the offline banner** | Glass with a status icon |
| **Merchant mode pill** | Glass over Dugout green. Merchant chrome itself stays solid dark green (mode clarity beats material) |
| **Walkthrough** | Progress bars and Skip on glass; the CTA zone is a glass panel at the bottom of the stage |
| **Web** | Sticky top bar on the public pages, the ⌘K palette, popovers and dropdown menus. **Not** on dashboard tables, cards or the sidebar |

### Where glass is never used
Content cards (ArenaCard, TournamentCard, FeedPost), list rows, forms and inputs, primary or go buttons, the MatchdayTicket, the price breakdown, admin tables, anything with paragraphs of text, **glass on top of glass**, or full-screen glass backgrounds.

### Recipe (tokens: `material.glass`)
- **Dark (Floodlight, default):** tint `rgba(17,20,18,0.58)` + backdrop blur 24 + saturation 1.3 (web) · a 1 px inner top highlight `rgba(243,241,234,0.14)` · a hairline border `rgba(243,241,234,0.08)` · no drop shadow (just `elevation.3` under floating pills, kept soft).
- **Light (Chalk):** tint `rgba(251,250,246,0.68)` + blur 24 · highlight `rgba(255,255,255,0.7)` · border `rgba(10,11,10,0.08)` · shadow `elevation.2`.
- **Legibility rule:** text and icons on glass must pass **AA against the worst case behind them** (a white photo sky in light, a bright green pitch in dark). If they can't, raise the tint opacity for that surface (up to 0.85), never thin the text. Status colours on glass use their `fg` tokens plus the symbol.
- **Radius:** pills for bars and controls (the stadium shape); 20 for peek cards and toasts; 28 for sheet tops.
- **Motion:** never animate the blur radius. Animate the glass layer's **opacity** and transform only. The tab-bar lens and the scroll-in top bar are the only "liquid" behaviours.

### Platform implementation & performance (60fps rule still wins)
- **iOS 26+:** use the native material (`expo-glass-effect` `GlassView`, if available in the current Expo SDK; check the docs at build time). **Older iOS:** `expo-blur` `BlurView` (tint dark or light, intensity ~40) with the tint overlay.
- **Android:** live blur is expensive on budget devices. **Default to the "frosted solid" fallback** (tint at 0.88 opacity + highlight + border, no live blur). Enable real blur (`expo-blur` with the experimental Android blur method) only on high-tier devices (≥ 6 GB RAM, Android 12+), behind a capability flag, and only for the tab bar and map controls.
- **Web:** `backdrop-filter: blur(24px) saturate(130%)` with an `@supports` fallback to the frosted solid.
- **Budget:** at most **3 live-blur surfaces on screen at once**. Never place a blur inside a scrolling list item. Profile the map screen with glass on: it must hold 60fps on the mid-range Android profile, or that surface falls back to frosted solid.
- **Accessibility:** respect *Reduce Transparency* (iOS) and high-contrast settings. Glass becomes the frosted solid at 0.96. Data saver doesn't affect glass.
- One `<Glass variant="bar|control|card|toast|sheetHeader">` component in `ui-native` and `ui-web` owns all of this. No screen builds its own blur.
