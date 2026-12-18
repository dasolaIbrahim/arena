# 03 · Information architecture, navigation, flows

## Player app (mobile)

**Tab bar (5): a floating glass pill tab bar (iOS-style), always visible except in focused flows (checkout, check-in, create post):**

| Tab | Icon (logo book) | Root screen | Contains |
|---|---|---|---|
| Home | Home | P05 Home | Next game card, live near you, nearby, tournaments, strike banner |
| Explore | Map | P06 Search: map ⇄ P07 list | Filters (P08), arena detail (P09) → picker (P10) → checkout (P11) → confirmed (P12) |
| Bookings | Bookings | P13 My bookings | Booking detail (P14), check-in (P15), cancel (P16), strike/dispute (P17), review (P23) |
| Tournaments | Tournaments | P18 list | Detail (P19), My tournaments (P20) |
| Feed | Live feed | P21 Live Feed | Create post (P22) |

**Header (Home only):** avatar (→ P25 Profile & settings), bell with unread dot (→ P24 Notifications).
**Profile hub:** Personal info, Preferences (sports, alerts), Saved arenas (P26), Reviews written, Payment history, Help, **Switch to merchant mode** (or **Become a merchant**, P27).

Deep links: `arena://arena/:id`, `arena://tournament/:id`, `arena://booking/:id`, `arena://checkin/:bookingId`. Public pages on the web open the app when it's installed.

## Merchant mode (same app, "Dugout" chrome)

| Tab | Root | Contains |
|---|---|---|
| Today | M04 Today | The owner's arenas × today, lanes (`ArenaLanes`); booking detail owner view (M05); "Release?" prompts |
| Calendar | Week view of the owner's arenas | Same data as Today, by day |
| **＋ (centre)** | Quick-add sheet | Mark in use (M06) · Add offline booking (M07) · Send payment link (M08) |
| Earnings | M09 | Today / this week / pending / paid out |
| More | Menu | Notifications (M10), verification (M03), arena switcher, switch to player mode, open web dashboard |

Top of every merchant screen: a **mode pill** "Merchant · Legends Court ▾" (switch arena) and a bell.
M01 Mode switch: a toggle in Profile (player) and More (merchant), with a full-screen transition.
M02 Merchant sign-up & KYC comes from P27 Become a merchant.

## Merchant web dashboard (laptop first, ≥1280 px; usable down to 1024)

Left sidebar (Dugout green):
- Overview (W01)
- Arenas (W02 list → W03 add/edit, incl. price and hours → W05 availability → W06 policies). W04 Courts setup is removed (`docs/14`)
- Bookings calendar (W07)
- Tournaments (W08 create, W09 manage)
- Reviews (W10)
- Live Feed (W11)
- Blocked players (W12)
- Verification badge (W13)
- Analytics (W14)
- Payouts (W15)
- Settings & support (W16)

Top bar: arena switcher, search (⌘K), notifications, account.

## Admin portal (web, dense)

Left rail (ink, icon + label), with queue counts as badges:
- Overview (A02)
- Merchant approvals (A03)
- Tournament approvals (A04)
- Moderation (A05)
- Strike disputes (A06)
- Payments reconciliation (A07)
- Users & merchants (A08)
- Reports (A09)

A01 SSO login is the gate. Global: ⌘K command palette; `g o`, `g m`, `g t`, `g d`… go-to shortcuts; `j/k` to move, `a` approve, `r` reject (with reason), `e` expand, `?` shortcut sheet.

## Public web

- PW1 Arena page `/a/:slug`
- PW2 Tournament page `/t/:slug`
- PW3 Landing `/`

All three are SSR, mobile-first, and have OG images.

---

## Critical flows (Mermaid; Claude Code may render these on a dev page)

### F1 Book an arena (prepay)
```mermaid
flowchart LR
  H[Home / Explore] --> A[Arena detail]
  A --> P[Time picker]
  P --> C[Checkout · HOLD 10:00]
  C -->|Pay with Paystack| W{Webhook}
  W -->|success| OK[Confirmed · Matchday Ticket]
  W -->|failed| C
  C -->|timer hits 0| R[Hold released · re-pick if free]
  W -->|late success, slot taken| LR[Auto-refund message]
```

### F2 Book an arena (pay at venue)
Picker → Checkout (no hold, no timer; "Pay ₦12,500 at the venue"; strike rules explained in one line) → **Confirm booking** → Confirmed.
If the player is in a **prepay-required period**, the pay-at-venue option is disabled with a reason line and a link to P17.

### F3 Check-in
```mermaid
flowchart LR
  N[Push: 'Check-in is open'] --> T[Ticket / Booking detail]
  T --> CI[Check-in radar]
  CI -->|within 200 m, in window| HOLD[Press & hold] --> LIVE[Arena is Live · pin lights green]
  CI -->|too far| FAR[You're 640 m away. Move closer and try again.]
  CI -->|window not open| EARLY[Opens at 5:45pm · countdown]
  CI -->|location denied| PERM[Turn on location · Open settings]
```

### F4 Cancel
Booking detail → Cancel → **Refund preview** (exact ₦, fee deducted, preset line) → Confirm → Cancelled (the refund amount matches the preview exactly) → toast + timeline.

### F5 No-show → strike → dispute
Owner Today: 15 min, no check-in → "Release Pitch A?" → Released (the arena becomes Available for walk-ins).
Player: booking shows **No-show · Strike 1 of 2** with "Dispute this strike" → P17 form → Disputed (pending) → resolution notification.

### F6 Owner walk-in
＋ → Mark in use → pick an arena (skipped with one) → duration chips (30, 60, 90, custom) → **Mark in use** → the arena goes Live (green) everywhere: player map, arena detail, Today.

### F7 Offline booking + payment link
＋ → Add offline booking (arena, time, name, phone) → Save (blocks the slot) → optionally "Send payment link" → amount → preview of the WhatsApp message → Share → status "Link sent · Awaiting payment" → Paid.

### F8 Tournament (player)
List → Detail (format, dates, fee, venue, spots left) → Join → (team name / players) → Pay → Registered → My tournaments (fixtures, bracket, standings).

### F9 Merchant onboarding
Become a merchant → business details → NIN → ID photo → Submit → Verification status (pending → approved / rejected with reason) → Badge purchase link.

### F10 Live sync (prototype must simulate)
The owner taps Mark in use, **or** a player checks in → a mock realtime event `arena.changed` → the player map marker, arena detail time strip and owner Today all update within one frame cycle, with the floodlight dot animating in.
