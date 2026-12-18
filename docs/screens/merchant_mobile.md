# Merchant mode (mobile): 10 screens. "Dugout" chrome

Every merchant screen has a dark-green (#0F3B2B) header and tab bar, chalk text, and the **mode pill** "Merchant · Legends Court ▾". Content surfaces follow the theme. Buttons are large (56 pt). Most actions take one tap, and come with Undo.

### M01 Mode switch
- Entry points: Profile → "Switch to merchant mode"; Merchant → More → "Switch to player mode".
- If the user has more than one arena: choose an arena in a sheet first.
- The transition is the dark-green wipe described in `05_motion` (#7).
- First time only: a 3-card coach mark ("This is your Today view", "＋ to log walk-ins and phone bookings", "Switch back any time in More").

### M02 Merchant sign-up & KYC
A stepper with 4 steps:
1. **Business:** name, venue type, phone, email, business address.
2. **NIN:** 11-digit input with format help. Shows "Checking with NIMC…" then the result (match / no match, with a "What to do" line).
3. **ID photo:** camera with an overlay frame and capture tips. Accepts JPEG or PNG. Shows a preview and a quality check ("Too blurry, try again").
4. **Review & submit.**

States: save draft, resume later, upload failed (retry), P (camera denied).

### M03 Verification status
A status hero with the pin and a badge:
- **Pending:** "We're reviewing your details · usually within 1 working day".
- **Approved:** "You're verified", plus a CTA: **Get the verification badge** (benefits: publish tournaments without approval, a Verified label on your arena; price, validity) → Paystack.
- **Rejected:** shows the reason (e.g. "Your ID photo was unclear") and **Fix and resubmit**.

Also shows a badge validity bar and renewal date.

### M04 Today (merchant home)
- **Top:** date + summary chips: "14 bookings · 3 live now · 2 to confirm · ₦142,000 today" (number roll).
- **ArenaLanes for today:** the owner's arenas as columns (one column if they have one), time down the side, and a **now line** that moves in real time. Blocks show:
  - Online booking: player name, "Paid" or "Pay at venue ₦12,500".
  - Offline booking (phone icon).
  - Walk-in (Live).
  - Blocked.
  - Status symbols on each block: **Live** (green, pulsing) · **Confirmed, awaiting check-in** · **Check-in open** · **Late: no check-in** (amber, "Release?" inline) · **Completed**.
- Below the lanes: a "Needs you" list:
  - "Release Pitch A? Tunde's 6pm booking hasn't checked in (15 min)" → **Release** / **They're here** (confirm arrival).
  - "Mark ₦12,500 as paid for Ada · Pitch C · 5pm".
- Tap a block → M05. Long press a block → quick actions.
- Swipe actions on "Needs you" rows.
- States: L, E ("No bookings today. Share your arena link" → share sheet with a WhatsApp message), O (cached + banner; writes are queued with a "Will sync" label).

### M05 Booking detail (owner view)
- Player (avatar, name, phone with Call / WhatsApp, strike history count, "Block player" in the ⋯ menu).
- Arena, time, source (Online / Phone / Walk-in / Payment link), payment status, PriceBreakdown (the owner's net after commission).
- Actions, by state:
  - **Confirm arrival** (go) when the check-in window is open.
  - **Mark as paid** (pay-at-venue) → toast "Marked as paid · Undo".
  - **Release the arena** (after 15 min with no check-in; hold to confirm).
  - **Cancel booking** (danger; warns "The player gets a full refund of ₦12,875. You pay the Paystack fee. Repeated cancellations lower your search ranking.").
- Timeline at the bottom.

### M06 Mark in use (walk-in)
A sheet:
- Pick an arena (mini ArenaLanes showing current availability; skipped when the owner has one).
- Duration chips (30 min · 1 hr · 1.5 hr · 2 hr · Custom).
- Optional name.
- **Mark in use** (go).

Result: the arena goes Live everywhere (realtime) and the toast says "Pitch A is live until 7:30pm". Conflict: "Pitch A has a booking at 7:00pm. Mark in use until 7:00pm instead?"

### M07 Add offline booking
- Arena, date, time (lanes), customer name, phone (+234), price (pre-filled from the arena's price, editable), note.
- **Save booking** → blocks the slot.
- Then a success sheet with **Send payment link** (optional) and Done.

### M08 Send payment link
- Amount (pre-filled), description ("Pitch A · Thu 18 Dec · 7:00pm").
- **Preview** of the WhatsApp message: "Hi Tunde, here's the link to pay ₦12,500 for Pitch A at Legends Court, Thu 18 Dec, 7:00pm. arena.ng/p/…".
- Link preview card mock.
- **Share on WhatsApp** (go) · Copy link · Other apps.
- Status afterwards: "Link sent · Awaiting payment" → "Paid" (realtime). Commission note: "ARENA's fee applies to payment-link bookings."

### M09 Earnings
- KPI tiles: Today · This week (number roll), Pending payout, Paid out.
- Bar chart by day (7 days; tap a bar to see that day).
- List of transactions (booking, source, gross, commission, net, status).
- "Payout details on the web dashboard" link.
- E: "No earnings yet".

### M10 Merchant notifications
- Types: new booking, cancellation, no-show prompt (actionable: Release / They're here), payment-link paid, tournament registration, review received, verification update, admin message.
- Same component as P24, in Dugout styling.
