# Merchant mode (mobile): 12 screens. "Dugout" chrome

Every merchant screen has a dark-green (#0F3B2B) header and tab bar, chalk text, and the **mode pill** "Merchant · Legends Court ▾". Content surfaces follow the theme. Buttons are large (56 pt). Most actions take one tap, and come with Undo.

> **Online only (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; then "remove this rule").** Every booking is paid on Paystack when it is made, at every arena. There is no pay-at-the-arena option, no payment choice for owners, and no rule that makes a player prepay after two no-shows. A no-show was already paid for, so it gets no refund and no strike. A phone booking is paid with a Paystack payment link. A walk-in is the owner's own record, with no ARENA fee. There is no "Mark as paid".

### M01 Mode switch
- Entry points: Profile → "Switch to merchant mode"; Merchant → More → "Switch to player mode".
- If the user has more than one arena: choose an arena in a sheet first.
- The transition is the dark-green wipe described in `05_motion` (#7).
- First time only: a 3-card coach mark ("This is your Today view", "＋ to log walk-ins and phone bookings", "Switch back any time in More").

### M02 Merchant sign-up & KYC
Nothing an owner fills in waits for review (owner, 22 Dec 2026: "arena owners doesnt need initiator and authorizer.. so creating arena or anyother form doesnt require sending for review"). Every check is instant, so finishing means done.

A stepper with 4 steps:
1. **Business:** name, venue type, "Phone number players can call" (filled with the number the owner signed up with; empty after an email, Google, Apple or a social account), email (filled with the sign-up email when there was one), business address.
2. **NIN:** 11-digit input with format help. Checked with NIMC on the spot: "Checking with NIMC…" then the result (match / no match, with a "What to do" line). No match is fixed right here.
3. **ID photo:** camera with an overlay frame and capture tips. Accepts JPEG or PNG. Shows a preview and an instant quality check ("Too blurry, try again").
4. **Check your details** → **Finish**. Finishing verifies the owner at once; there is no "we're reviewing" step.

States: save draft, resume later, upload failed (retry), offline (Finish waits for the connection, with the reason), P (camera denied).

**Owner start** (from a fresh install, P27 → Start): the sign-up screen with P27's headline (P02: a phone number or email with a password and the main button first, then a quiet "or", then Google, Apple and the social row; no codes, owner 22 Dec 2026, 14:10 and about 14:54; order changed 23 Dec 2026, owner: "signup page signup with phone/email should come before other options since its the primary button"; owners skip Location and Preferences) → Business → NIN → ID photo → **Your first arena** (Add arena below, live the moment it's published) → Today with the M01 coach marks, showing that arena live beside the demo pitches. P27 also has a quiet "Have an owner account? Log in": the log-in chooser ("The account you list your arenas with.") → merchant mode → Today. Each step has a back path, loading, error with retry, offline, and a saved draft. The owner side opens full (owner, 23 Dec 2026, about 01:54: "the entire merchant mobile is only showing empty states, since its a prototype we want to see everything, empty states is for development purposes"): the demo business (Legends Court: three pitches, today's games, the week's money, alerts, a payout), with this phone's own arenas and edits on top, and the business name an owner start typed in on the pill. The owner start switches no scenario on. The empty owner ("New owner, one new arena", scenario `merchant_new`: only the arenas published here, an empty day, "No arenas yet" with **Add arena**) and every other empty, loading, error and offline state come from the Scenarios sheet or `?scenario=` only. An owner who logs in gets the demo owner's business and full day. The ＋ sheet always has "Add an arena".

### M03 Verification
A result screen, not a waiting room. The pin with a badge:
- **Verified:** as soon as the NIN and ID photo checks pass. "Your NIN and ID photo checked out", plus a CTA: **Get the verification badge** (benefit: a Verified label on every arena you list; price, validity) → Paystack.
- **Needs a fix:** only when the instant NIN or photo check fails. Shows the reason (e.g. "Your ID photo was unclear") and **Fix it now**; fixing it verifies at once.
- No pending state anywhere: not on this screen, not in More's verification row, not in the Scenarios list.

Also shows a badge validity bar and renewal date.

### Add arena (`/add-arena`, edit `/add-arena?id=`)
Dugout chrome with step progress. Six steps: **The basics** (name, sport, surface, indoor; the sports run 5-a-side, 11-a-side, basketball, tennis, volleyball, padel, track, swimming: 11-a-side joined after 5-a-side on 23 Dec 2026, 01:33, with grass or turf) · **Where it is** (area, address, a movable pin) · **Photos** (picker grid, cover, reorder by hold or arrows) · **Hours and price** (opening hours, weekday and weekend price per hour, booking lengths, buffer) · **Rules** (one calm line on the money, "Players pay ₦12,875 online when they book · you get ₦11,875", then the cancellation choice with a worked naira example) · **Review** (the public arena card as players see it). Each step is checked before the next; every change autosaves a draft. The last button is **Publish arena**: the arena is live at once (Active, bookable, in search), and the done state says "Pitch A is live" with **Share link** and **See it as players do**. Edit opens on the summary, with Save changes (Undo) and Show to players.

### Your arenas (`/my-arenas`)
Every arena the owner has: photo, name, area, and status as symbol + word (**Active** · **Hidden**, Hidden = the owner hid it). A draft not yet published sits on top. Tap an arena to edit it; one **Add arena** action. Reached from More (first row), the arena chooser ("Add an arena" at the end) and Today's ＋.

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
- One lead number, This week (number roll), and one line under it: Held (paid, game not yet played) · Next payout (lands tomorrow) · Paid out. Every payment is held until its game is played; ARENA pays each day what was released the day before (owner, 23 Dec 2026, 02:13).
- Bar chart by day (7 days; tap a bar to see that day).
- List of transactions (booking, source, gross, commission, net, status).
- "Payout details on the web dashboard" link.
- E: "No earnings yet".

### M10 Merchant notifications
- Types: new booking, cancellation, no-show prompt (actionable: Release / They're here), payment-link paid, tournament registration, review received, verification update, admin message.
- Same component as P24, in Dugout styling.
