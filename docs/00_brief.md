# 00 · Product brief (consolidated)

Source of truth, in order of precedence when they disagree:
1. **BRD v1.1** (Sep 2026): business rules. Overrides v1.0.
2. **Design PRD v1.0** (Sep 2026): screen inventory, states, principles, copy rules.
3. **Logo Book R2** (Dec 2026): colour, status system, icon set, logo directions.
4. **BRD v1.0** (May 2025, Google Doc "Arena BRD"): IA, arena detail spec, badges, AI ideas.
5. **Old Figma file** ("Arena"): the previous UI. We use it to audit; we do not copy its look.

---

## What ARENA is

ARENA is the home of local sport in Nigeria, starting in Lagos. Players find nearby courts and pitches, see what's live right now, book a court, check in and play. They also join tournaments and share moments. Venue owners ("merchants") run their arenas from the same app (merchant mode) and from a web dashboard. The ARENA team runs an admin portal.

**One line:** *There's a game near you, and it's on right now.* (This line is from the Live Pin logo direction, and it is the product's promise.)

## Who it's for

| Role | Surface | Core job |
|---|---|---|
| Player | Mobile app (Expo / React Native) | Find → book → show up → play → share |
| Owner, on site | Mobile app, merchant mode | Today's arenas, arrivals, walk-ins, phone bookings, "Paid" |
| Owner, at a desk | Web dashboard (Next.js, laptop first) | Arena setup, schedules, policies, tournaments, payouts, analytics |
| ARENA team | Web admin portal (Next.js, dense) | Approvals, moderation, strike disputes, reconciliation, reports |
| Anyone with a link | Public web pages (Next.js) | Arena page, tournament page, landing page. Rich WhatsApp previews |

## Business rules the UI must show (BRD v1.1)

- **The arena is the bookable unit** (owner decision 18 Dec 2026, `docs/14`; changes BRD v1.1's arena → courts model, to be confirmed with its author). A player books the whole arena. An owner with three pitches lists three arenas, which can share a venue name and address. Bookings, availability, Live and walk-ins all attach to the arena.
- **Book as yourself or as a team** (owner, 19 Dec 2026: "one important thing to note you can book a slot both as an individual and as a team"). Checkout asks who the slot is for: **Just me** or one of the player's teams. A team booking carries the team's name on the ticket, in My bookings and on the owner's side; the person who books it pays and is the one who checks in. Splitting the cost inside a team is not decided (open question in `docs/DECISIONS.md`).
- **Live Action (green).** An arena goes Live only when a player in the booking checks in, or the owner taps "Mark in use" with a duration. **A booking alone never turns it green.**
  - Check-in window: from 15 min before the slot until 15 min after it starts. The phone must be within **200 m** of the venue pin.
  - The owner can confirm arrival for players who forgot to check in.
  - A walk-in blocks online booking for its duration.
- **Every booking is paid online, on Paystack, when it is made, at every arena** (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; later "remove this rule"). There is no payment mode per arena and no pay-at-venue option: owners could take bookings off ARENA to dodge the fee, and players could hold slots without paying and never come. **Cancellation preset per arena:**
  - Flexible: full refund up to 2 h before the slot, no refund after.
  - Moderate: full refund up to 24 h before, then 50%.
  - Strict: 50% up to 48 h before, no refund after.
  - The player sees the preset **before confirming**.
- **Who cancels pays the Paystack fee.** If the owner cancels, the player always gets a full refund, and repeated owner cancellations lower the arena's search ranking. The refund preview shows the **exact amount**.
- **No-shows.** A no-show was already paid for, so it gets no refund and no strike. The old rule "2 strikes in 30 days → prepay required for 60 days" is removed (owner, 23 Dec 2026): everyone pays upfront.
  - 15 min after the start with no check-in, the owner gets a "Release the arena?" prompt.
  - The player can tap "Dispute this strike", which goes to the admin queue.
  - Owners can block a player.
- **Double-booking.** Entering checkout holds the slot for **10 minutes**, with a visible countdown. A late payment on a taken slot → automatic refund and a clear message (not a generic error).
- **Offline bookings.** The owner logs phone or WhatsApp bookings, which blocks the slot. The optional **"Send payment link"** button creates a Paystack link to share on WhatsApp. Link bookings pay commission. A walk-in is the owner's own record and pays none. There is no "Mark as paid".
- **Tournaments.**
  - Verified owners publish directly. Unverified owners need admin approval, and the UI shows an "approval needed" notice. **Replaced 22 Dec 2026 (owner, about 13:33): "arena owners doesnt need initiator and authorizer.. so creating arena or anyother form doesnt require sending for review". Every owner publishes directly; arenas and tournaments go live at once.**
  - Entry fees go to the owner immediately, after commission.
  - If the owner cancels, players get a full refund.
- **Revenue.** Commission is split between owner and player on Paystack payments. ARENA also sells the verification badge (since 22 Dec 2026 no owner waits for approval, so the badge is the Verified label, not a way past review).
- **Payments:** Paystack only. **KYC:** NIN only.

## Booking state machine (every state must be visible to both player and owner)

```
[*] → Held        (player enters checkout; 10:00 countdown)
Held → Released   (10 min, no payment → clear message, re-pick if still free)
Held → Confirmed  (Paystack webhook)
[*] → Confirmed   (owner entry, paid by payment link)
Confirmed → Cancelled (player or owner; exact refund shown)
Confirmed → Live      (check-in or owner confirms arrival)
Confirmed → NoShow    (15 min, no check-in → owner: "Release the arena?"; the booking was paid, so no refund)
Live → Completed      (slot ends → prompt review)
NoShow → Disputed     (player disputes)
```
Plus the edge case: **late payment after the hold expired and the slot was taken → auto-refund message.**

## Design principles (PRD, non-negotiable)

1. **60fps first.** Animate transforms and opacity. No heavy blur, big shadows or full-screen video backgrounds. Keep the map and long lists light.
   *Client addition (18 Dec 2026):* clean, moderate, functional glass on floating chrome, in the latest-iOS style. This is allowed because it is scoped and budgeted (≤ 3 live-blur surfaces, frosted solid by default on Android, blur never animated); see `docs/04 §9`.
2. **Low data use.** Images load small first and sharpen on tap. Video never autoplays on mobile data.
3. **Readable in sunlight.** WCAG AA minimum. Tap targets ≥ 44 × 44 pt. Body text ≥ 16 pt.
4. **One-thumb reach.** Book, Check in and Pay sit in the bottom third.
5. **Honest money.** Naira, with the full breakdown before payment: slot price, service fee and refund policy.
6. **Two modes, one app.** Player and merchant mode must look clearly different at a glance.

## Copy rules (PRD)

| Item | Rule | Example |
|---|---|---|
| Money | ₦, thousands separator, no kobo unless needed | ₦12,500 |
| Time | 12-hour, am/pm | 6:00pm to 7:00pm |
| Dates | Day + short month; add weekday for upcoming | Sat 4 Oct |
| Distance | km, one decimal under 10 km | 2.4 km |
| Refunds | Exact amount, never % alone | You'll get back ₦9,850 |
| Policies | Preset name + one plain line | Moderate: full refund up to 24 hours before |
| Errors | What happened + what to do next | You're too far from the venue to check in. Move closer and try again. |

## Status system (Logo Book R2, p6)

Six statuses. Each has a **symbol**, so it works without colour. The logo never turns red or grey: only the badge on its shoulder changes.

| Status | Meaning | Symbol | Colour |
|---|---|---|---|
| Live | People are playing now | Target (ring + dot) | Live green #22E27A |
| Available | You can book a slot | Open ring | Pitch green #1F9D63 (outline) |
| Booked | Your slot is confirmed | Check in a filled disc | Pitch green #1F9D63 |
| Full | No slots left today | Signal bars | Amber |
| Ask | Ask the venue owner | Question mark | Grey |
| Closed | This arena is closed | Minus | Red. **The only place red is used.** |

The BRD v1.0 badges also stay as **labels** (not statuses): Verified Arena, Tournament Ongoing, Private Event, Featured, Limited Availability (show as "3 slots left today", an Available variant).

## Scale

65 screens: Player 27 · Merchant mobile 10 · Merchant web 16 · Admin 9 · Public web 3. Each one ships with all five base states (loading skeleton, empty, error, offline, permission denied) where they apply, plus its domain states.

## Things the old BRD v1.0 adds that v1.1 kept

- Arena card: name, indoor/outdoor, sport icons, rating + count, distance, status, CTA ("Book", "Join tournament" if applicable).
- Arena detail:
  - Header with Verified badge, address + map preview, owner + contact.
  - Gallery, with "See Live Feed" if the arena is active.
  - Price per hour for weekday and weekend. Buffer time ("15 mins prep between slots").
  - Tournament banner. Availability for the week or the next 14 days. Amenity icon grid. Reviews.
- Owner slot manager: days × hours grid, drag to create, blackout dates, buffer time, recurring slots.
- Live Feed management: pin a top post ("Highlight").
- AI opportunities (later releases; **design hooks only, don't build**):
  - Smart recommendations ("For you" row on Home).
  - Sentiment flags on reviews (owner alert chip).
  - No-show risk reminders.
  - Auto-moderation reason shown in the admin queue (this one IS in scope: "AI flag reason").
