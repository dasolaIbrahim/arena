# Player app: 27 screens

Format for every screen: **Goal** · **Layout (top → bottom)** · **Primary action** · **Data** · **States** · **Motion/interaction** · **Copy**.
Base states (L = loading skeleton, E = empty, X = error + retry, O = offline banner + cached content + disabled network actions, P = permission denied) apply wherever they're relevant; domain states are listed per screen.
Mock data (one arena = one bookable unit, `docs/14`): **Legends Court** (Surulere, three arenas: Pitch A, B, C), **Ilupeju Arena** (football + basketball), **Unity Courts** (Yaba, basketball, closed today), **Lekki Padel Club** (4 padel courts, Moderate policy), **Ikeja Hoops** (2 basketball, pay at venue), **Tafawa Track** (track).

> **Online only (owner, 23 Dec 2026, about 01:49: "remove the section option because users can weaponize it"; then "remove this rule").** Every booking is paid on Paystack when it is made, at every arena. There is no pay-at-the-arena option, no payment choice for owners, and no rule that makes a player prepay after two no-shows. A no-show was already paid for, so it gets no refund and no strike. A phone booking is paid with a Paystack payment link. A walk-in is the owner's own record, with no ARENA fee. There is no "Mark as paid".

---

### P00 Splash → P01 Animated walkthrough → Welcome (client requirement: animated, story-led)

> The walkthrough is the first thing anyone sees, so it must be **the most beautiful moment in the app**. Its job: show, not tell, what to expect. ARENA finds the game, books the arena, lights up when you arrive, and brings people together. It is **one continuous animated stage**, not four static slides. Spec: `docs/06b_walkthrough.md`. Read that file before building this screen.

**Summary**
- **P00 Splash:**
  - The stadium pin draws itself in chalk line (480 ms).
  - Its shoulder dot lights live green and pulses once.
  - The wordmark slides in from behind the pin.
  - The splash hands off to the walkthrough stage: the pin keeps its position and becomes the stage's hero object.
- **P01 Walkthrough:** four scenes on one persistent stage. Swiping drives the animation; each scene also autoplays.
  1. **Find.** "Find a game near you." A top-down night map draws in, pins drop and live dots start breathing.
  2. **Book.** "Book an arena in seconds." The selected pin opens into a time strip, the user taps a slot and it fills green and the price rolls to ₦12,500.
  3. **Show up, go live.** "Check in and the arena lights up." The slot becomes a ticket, a 200 m radar ring closes in and the pin lights green.
  4. **Play together.** "Join tournaments. Share the moment." Chalk lines draw a bracket, the winner's path lights up and feed cards fan in.
- **Welcome (end of scene 4):**
  - The stage settles into the brand moment: **"There's a game near you. It's on right now."**
  - A live ticker reads "⦿ 23 games live in Lagos".
  - **Continue with phone** (go). **I have an account** (ghost).
- **Controls:**
  - Segmented progress at the top (4 chalk bars that fill).
  - **Skip** at the top right, which jumps straight to Welcome.
  - Swipe left or right; tap the right or left third to go forward or back; press and hold to pause.
- **States:** O (the ticker hides). Reduce motion: cross-fades between finished end-frames. Low-end device: the same scenes with the ambient layers turned off.
- Returning users never see it again (a persisted flag). It is reachable later from Profile → Help → "How ARENA works".

### P02 Sign up and P02b Log in: one screen, the phone or email first
*Rebuilt 22 Dec 2026 (owner, 14:10: "sign up flows for both users should have different options, phone, gmail, appleid, social link.. and all uses passeword .. no OTP"; about 14:21: "social media (fb, x, IG, Tiktok)"; about 14:54: "for signups, google before apple.. also for the phone input user should be able to switch between the phone or to email within the input"). Replaces the phone + code sign-up of Phase 0. The same screen for players and owners (`?role=owner` keeps P27's headline), signing up (`/sign-up`) or logging in (`/log-in`).*
*Reordered 23 Dec 2026 (owner: "signup page signup with phone/email should come before other options since its the primary button"). The phone-or-email screen (`/with-phone`) joined this one: the field, the password and the main button are its top, and the companies follow under a quiet "or". The owner's order wins over "the primary action in the bottom third" here.*
- **Goal:** an account in one or two taps, the way the person already signs in elsewhere.
- **Layout:**
  - Top: the Live Pin (its dot pulses), the headline ("YOUR GAME STARTS HERE" · log in "LOG IN TO ARENA" · owners "FILL YOUR ARENAS"), one line. The open space under it gives way first on a small or zoomed screen. (The pitch drawing that filled it went in the 22 Dec audit: decoration with no information.)
  - Under the head, in order: **1. the phone-or-email field and the password** (below); **2. the one primary, Create account / Log in** (Signal), right under them, disabled until both are complete; **3. a quiet "or"** (a hairline either side of one small word); **4. Continue with Google**, **5. Continue with Apple** (full width, the raised tone, each company's mark at 20 px, secondary in weight); **6. one centred row of four round buttons**, Facebook · X · Instagram · TikTok (56 pt, read out as one group, "Social accounts"); then "Have an account? Log in" (or "Need an account? Sign up") and the terms line.
  - The whole screen scrolls (back stays fixed), so the field, the password and the main button stay in view above the keyboard. Signing up at 390×844 shows everything down to the social row; logging in, with "Forgot password?" under the password, scrolls the social row in. Large text scrolls and nothing clips (long labels wrap and the buttons grow). No autofocus on arrival: the keyboard opens when the person taps a field (arriving with a number or email already in, from the "Log in" offer, the cursor goes to the password).
- **A company's way in:** tap → that button shows a small spinner and "Connecting…" while its sign-in sheet is open (about 800 ms in the demo); every other way in disables, and so does the main button. New player → P02c Your name (filled in from the account) → P04 → preferences → back where they were. Returning player → straight back where they were. New owner → M02 Business, the phone field empty ("Phone number players can call"). Returning owner → merchant Today.
- **States:** cancelled (one quiet line with an info symbol above the buttons: "Sign-in didn't finish. Try again or pick another way."; nothing else changes), other errors (the same line in red with the alert symbol), offline (the offline symbol and "You're offline. Reconnect and try again." once, under the main button; the main button and the company buttons disable). The line for a company's cancelled or failed sheet sits under the "or", above Google.

### P02 Phone or email, with a password (the top of `/sign-up` and `/log-in`)
- **Layout:** since 23 Dec 2026 this is the top of the screen above, not a screen of its own (`/with-phone` redirects to `/sign-up` or `/log-in`, keeping the number or email, the role and where they were going). No step bar and no separate title: the head above is the headline.
  - **One field for a phone number or an email** (`PhoneOrEmailField`): a small Phone · Email switch at its trailing edge (each side a 44 pt target, the active side on the quiet raised tone, fading in 250 ms). The switch swaps the label (Phone number ↔ Email), the keyboard, autofill, the +234 (phone only) and the check; each side keeps its value. A letter or an @ typed or pasted on the phone side moves to the email side by itself. A full number is grouped when the field is left ("+234 803 123 4567"); it accepts 080… or +234…. At large text sizes (1.2× and up) the switch sits above the field so the field keeps its width.
  - **Password** (`PasswordField`): hidden as typed, show and hide at the right (44 pt). Signing up: "Create a password", the keychain's strong-password offer, and the rule "At least 8 characters" with a hollow ring that becomes a tick (symbol and words, never colour alone). Logging in: "Password" and "Forgot password?" under it (left edge) → Reset.
  - **Create account** / **Log in** (the Signal primary), directly under the password, disabled until the field and password are complete.
- **Errors, by the field they're about:** not a number ("Check the number. It should have 11 digits.") or not an email ("That doesn't look like an email."), on leaving the field; already an account ("This number/email already has an account. Log in instead." + **Log in**, which keeps the number or email); no account yet (+ **Sign up**); wrong password ("That password doesn't match this number/email." with Forgot password? right under it); weak password; server error (a line above the button); offline (the button disabled, "You're offline. Reconnect and try again." under it). "Log in" / "Sign up" under the field opens the other mode with the number or email carried over.

### P02 Reset your password (`/reset-password`)
- **Stages:** the number or email (the same field) → **Text me a link** / **Email me a link** → "CHECK YOUR MESSAGES" or "CHECK YOUR EMAIL" with a tick and where it went, masked ("We've texted a link to 0803 ••• 4567." / "We've emailed a link to t•••@gmail.com."), **Open the link** (the demo's stand-in for the link) and "Send the link again" ("Sent again. Check your messages.") → "SET A NEW PASSWORD" (the rule) → **Save and log in** → signed in, back where they were (an owner to merchant Today). Back walks the stages backwards. `?stage=new` opens at the last stage, as the link will.
- **API:** `requestPasswordReset({ phone } | { email })`, `resetPassword(token, password)`. TODO(api): the token comes from the link.

### P02c Your name (`/your-name`)
- Step 2 of 4. Title "WHAT'S YOUR NAME", one field ("Your name", 40 characters). After Google, Apple or a social account it's filled in and says so ("From your Google account. Change it if you like."); after a phone number or email it starts empty ("Players and teams see this name."). Continue → P04. TODO(api): PATCH /me { name }.

### P03 OTP verification: removed
- Codes are gone (owner, 22 Dec 2026, 14:10). An old `/otp` link lands on the chooser (sign up, or log in with `mode=login`), keeping an owner's role and where they were going. The kit's OtpField stays in the design system until the web drops it.

### P04 Location permission
- **Layout:**
  - Illustration: the stadium pin over court lines (stroke-drawn).
  - Title: "See games near you".
  - Line: "We use your location to show arenas nearby and to check you in when you arrive. We never share it."
  - **Allow location** (go). **Choose my area instead** (ghost) → area search (Lagos LGAs and neighbourhoods: Ikeja, Surulere, Yaba, Lekki, Ilupeju, VI…).
- **States:** P (denied → area picker + "Turn on later in Settings" with an Open settings link), "Approximate location only" (iOS) → note that check-in needs precise location.

### P05 Home
- **Goal:** next game first, then what's live, then what's near.
- **Layout:**
  1. Header: avatar · "Good evening, Tunde" (titleM) · area chip "Ikeja ▾" · bell.
  2. **Strike banner** (if any): "You have 1 no-show strike. See details". (Online only, 23 Dec 2026: no prepay consequence.)
  3. **Next game** (MatchdayTicket, compact): "Thu 18 Dec · 7:00pm · Pitch A · Legends Court". The CTA depends on state: Directions / **Check in** (go, when the window is open) / Live.
     - If there is no upcoming booking: a "Book your next game" card with the last arena + "Book again".
  4. **Live near you:** a horizontal row of compact ArenaCards with the floodlight dot and "8 playing", sorted by distance.
  5. **Nearby arenas:** a vertical list of ArenaCards (3) + "See all on map".
  6. **Tournaments near you:** 2 TournamentCards.
  7. (Hook, not built:) "For you" recommendations row placeholder, behind a flag.
- **States:** L (ticket skeleton + card skeletons), E (new user: "No games yet. Find an arena near you" → Explore), O (cached + banner), P (location denied → area chip prominent).
- **Motion:** first-load stagger; the ticket gets a subtle lift-in.

### P06 Search: map
- **Goal:** see what's near and what's live; get to an arena fast.
- **Layout:**
  - Full-screen map (chalk style / night style by theme).
  - Top: a search field ("Search arenas or areas") + filter button with a count badge.
  - Sport chips row (All, Football, Basketball, Tennis, Padel, Volleyball, Track, Swimming).
  - Floating: a **Live now** toggle chip (bottom-left); recenter (bottom-right); a **List** toggle (segmented Map | List, top-right).
  - Markers = MapPin by primary sport + status badge; clusters = "12 · 3 live".
  - Peek card on marker select (one arena, or a venue's arenas for a cluster). **Put away three ways** (owner, 23 Dec 2026: "there is no way to hide or colapse this card back on the Arena map"): swipe it down by the grabber on top (it follows the finger, resists when pulled up, leaves past 64 pt or on a flick over 600 pt/s, else springs back on the critically damped drag spring carrying the release velocity); tap the empty map, or the same pin again; the 44 pt Close button on the right of its title row. Android Back and Escape (web) close it too. Closed: only the pins stay, the pin's highlight clears, and focus returns to the pin if a keyboard or screen reader opened the card. It leaves the way it came (250 ms slide and fade; a 150 ms fade alone under reduce motion).
  - **The map moves** (owner, 23 Dec 2026: "You should be able to swipe, pinch, and expand the map"): drag pans with momentum and gives a little at the city's edge; pinch zooms about the point between the fingers (0.5× to 3×, a settle past a limit springs back, no bounce); double-tap zooms in one step toward the tap, a two-finger tap zooms out; on the web the wheel and the trackpad pinch zoom. Clusters are made by screen distance at the current zoom: they split into pins as you zoom in and merge back as you zoom out, fading and scaling in place. Pins, chips and labels keep their size; only their places move. Reduce motion: no momentum, zoom steps jump, pins fade. A 44 pt re-centre control (the `location` icon, above Live now) shows only while the map is away from the whole-city view.
- **States:** L (map tiles + marker shimmer), E ("No arenas match these filters" + Clear filters), X (map failed → list fallback), O (cached markers, a "Last updated 6:12pm" chip), P (no location → centred on the chosen area).
- **Live sync:** markers update when `arena.changed` events arrive (the pulse fades in).

### P07 Search: list
- Same header and chips. Sort: Nearest · Live now · Price · Rating.
- ArenaCards (full) in FlashList. Each shows: photo, name + verified badge, "Ikeja · 2.1 km", sport icons, ★ 4.7 (82), "from ₦12,500/hr", status badge ("Live · 8 playing" / "Available · 3 slots left today" / "Full today" / "Closed today"), and "Tournament on" label if relevant.
- Tap → P09. Heart → save (optimistic + toast "Saved").
- **States:** L, E, X, O.

### P08 Filters (bottom sheet, full height)
- Sections:
  - Sport (multi chips)
  - Distance (slider 1–25 km, with labels)
  - When (Today · Tomorrow · Pick date + time range)
  - Availability (Available now / Live now)
  - Amenities (icon chips: floodlights, showers, parking, tuck shop, seating, CCTV, accessibility)
  - Indoor / Outdoor
  - Price range
  - Verified only
- Sticky footer: **Show 24 arenas** (the live count updates as filters change, with a number roll) · Reset.

### P09 Arena detail
- **Goal:** trust + choose; the CTA is always visible.
- **Layout:**
  1. Gallery hero 4:3. Swipe; counter "1/8"; "See live feed" chip if Live. Back, save and share float above.
  2. Name (titleL) + verified badge. "Surulere, Lagos · 2.1 km". ★ 4.7 (82). StatusBadge.
  3. **Sports & courts strip:** "3 courts · Football 5-a-side", with mini court thumbnails; Live courts pulse.
  4. **Price:** "From ₦12,500/hr · Weekends ₦15,000/hr". "15 mins prep between slots".
  5. **Policies card** (one card, two lines): "Moderate: full refund up to 24 hours before" and "Pay when you book · card, bank transfer or USSD". An info sheet explains with exact examples.
  6. **Today at a glance:** one time strip (next 4 hours) → "See all times". Below it, **Also here:** sibling arenas at this venue ("Pitch B · Pitch C") as ArenaRows.
  7. **Tournament banner** if one is on: "Tournament on · Sat 20 Dec · ₦50,000 per team" → P19.
  8. Amenities icon grid (only what's there) + "Not available: Showers, CCTV" collapsed line.
  9. Location: a static map thumbnail + address + **Directions**.
  10. Owner: avatar, name, "Usually replies in 1 hr", Call · WhatsApp.
  11. Reviews: average + distribution bars + 3 reviews + "See all 82".
- **Sticky bottom bar:** "From ₦12,500/hr" + **See times** (go).
- **States:** L, X, O, Closed today (red Closed badge; the bottom bar becomes "Closed today · Opens Fri 6:00am" + Notify me), Ask (the bottom bar becomes Call / WhatsApp the owner), Owner blocked you (the bar becomes "You can't book this arena. Contact the venue." Neutral tone).
- **Motion:** the hero parallaxes (translateY × 0.4) on scroll; the header fades in solid after the hero.

### P10 Time picker
- **Goal:** pick a time in seconds.
- **Layout:**
  - Header: "Pitch A · Legends Court" + date strip (14 days, availability dots).
  - Duration segmented: 1 hr · 1.5 hr · 2 hr.
  - **CourtLanes:** columns Court 1 / Court 2 / Court 3 (a sport glyph each, a price if it differs); rows by slot; states free / taken / live / held / past; a "now" line.
  - Legend row (symbols).
  - Bottom bar: "7:00pm to 8:00pm · 1 hr" + "₦12,500" + **Continue** (go).
- **States:**
  - L (lane skeleton).
  - E for the date ("No free slots on Sat 20 Dec. Try Sun 21 Dec" + quick chip).
  - Conflict while selecting (realtime: the slot was just taken → chip shakes + "Someone just booked 7pm" + nearest alternatives).
- **Interaction:** select adjacent slots to extend; tap a taken slot for a "Booked" tooltip; long press a free slot to see the price breakdown.

### P11 Checkout
- **Goal:** honest money; complete the pay.
- **Layout:**
  1. **HoldTimer** header: "Held for you · 9:41".
  2. Booking summary: arena (name · venue), date, time, duration.
  2b. **Booking for** (owner, 19 Dec 2026: "you can book a slot both as an individual and as a team"): a two-way choice, **Just me** · a team (the player's teams by name; one team shows as "For Surulere Stars", several open a short list). Default Just me. Players count follows the team.
  3. **PriceBreakdown:** Pitch A · 1 hr ₦12,500 / Service fee ₦375 / **Total ₦12,875**.
  4. Policy line + "What if I cancel?" (sheet with an exact example: "Cancel before Wed 17 Dec, 7:00pm → you get back ₦12,500 minus the Paystack fee").
  5. Payment: "Pay with Paystack (card, bank transfer, USSD)".
- **Bottom:** **Pay ₦12,875** (go).
- **States:**
  - Paying (hand-off to the Paystack sheet/web view → "Confirming with Paystack…").
  - Failed ("Payment didn't go through. You haven't been charged. Try again or use another method.").
  - Hold expiring (amber).
  - Hold expired ("Your hold ended. Pitch A at 7:00pm is still free." **Hold it again** / or "It's been taken. Here are the nearest times").
  - Late payment ("Your payment came through after the slot was taken. We're refunding ₦12,875 to your card. It usually takes 1–3 working days.").
  - O (Pay disabled: "You're offline. Reconnect to pay.").

### P12 Booking confirmed
- MatchdayTicket hero (see motion). Title: "You're booked." A team booking adds a Team row with the team's name, and the share message goes to the team ("Surulere Stars, we're on: Pitch A at Legends Court, Thu 7 pm"). Ticket: Pitch A · Legends Court · Thu 18 Dec · **7:00pm to 8:00pm** · Code ARN-7Q2K · "Pay at venue: ₦12,500" or "Paid ₦12,875".
- Actions: **Add to calendar** · **Directions** · **Share** (WhatsApp message: "I've booked Pitch A at Legends Court, Thu 7pm. Pull up! arena.ng/b/…").
- Note: "Check-in opens at 6:45pm. Check in when you arrive so the arena shows Live."
- Done → Bookings.

### P13 My bookings
- Segmented: Upcoming · Past.
- Upcoming: BookingCards grouped by "Today", "This week", "Later". Today's card is the full MatchdayTicket with the state CTA.
- Past: Completed (Write review CTA if not reviewed), Cancelled (refund amount), **No-show** (Strike badge + "Dispute this strike").
- **States:** E upcoming ("No upcoming games" + Find an arena), E past, L, O (the tickets are cached and available offline, with a label).

### P14 Booking detail
- The full ticket at the top. Then a timeline (Booked 2 Dec 4:12pm → Paid → Check-in opens 6:45pm…).
- Actions grid: **Check in** (when open; go), Directions, Call venue / WhatsApp, Share, **Cancel booking** (ghost, at the bottom, separated).
- Policy line + payment details (PriceBreakdown).
- **States by booking state:**
  - Held (resume checkout)
  - Confirmed
  - Check-in open
  - Live ("You're live on Pitch A · ends 8:00pm" + floodlight)
  - Completed (review CTA)
  - Cancelled (refund status: "₦5,957 refunded to card ending 4417 · Processing")
  - No-show (strike + dispute)
  - Disputed (pending / upheld / removed)

### P15 Check-in
- See the check-in radar in `05_motion`. States:
  - Window not open ("Check-in opens at 6:45pm", a countdown in scoreboard numerals; "We'll remind you").
  - Open & far ("640 m away").
  - Open & near (enable the hold).
  - Success ("You're live on Pitch A").
  - Window closed ("Check-in closed at 7:15pm. If you're here, ask the venue to confirm your arrival." + Call venue).
  - P (location off → Open settings).
  - GPS weak ("Getting your location…" → after 10 s: "We can't get a good signal. Step outside or ask the venue to confirm you.").
- Haptics as specified.

### P16 Cancel booking
- A sheet or full screen with a **refund preview**:
  - "You'll get back **₦5,957**".
  - Breakdown (mock example, values come from the API):

    | Row | Amount |
    |---|---|
    | You paid | ₦12,875 |
    | Arena price refund (Moderate, 50%, cancelling 6 hours before) | ₦6,250 |
    | Paystack fee (you're cancelling, so you pay it) | −₦293 |
    | **You'll get back** | **₦5,957** |

    Whether the service fee is refundable is an open question; the mock treats it as non-refundable.
  - Plain line: "Moderate: full refund up to 24 hours before, then 50%. You're cancelling 6 hours before."
  - If the player cancels before the free window closes, they get the full arena price back minus the Paystack fee.
- Reason chips (optional). **Hold to cancel** (danger, hold 900 ms) or Confirm.
- Result: Cancelled (the amount matches the preview exactly) + "Refund to card ending 4417 in 1–3 working days".
- Owner-cancelled variant (from a notification): "Legends Court cancelled your booking. You'll get a full refund of ₦12,875."

### P17 Strike notice & dispute
- A header card: "Strike 1 of 2" with two pill slots (one filled, amber). The period line: "Strikes reset 30 days after they're given. This one ends 17 Jan."
- What happened: the booking, "Nobody checked in and the venue didn't confirm arrival".
- **Dispute this strike** → a form: what happened (chips: I was there / Venue cancelled / Couldn't check in / Other) + details textbox + optional photo → Submit → status "Under review · usually within 2 days".
- Outcomes: removed (a green check, "Strike removed") / upheld (with the reason).

### P18 Tournaments list
- Filters: sport chips, area, date. Sections: "Registration open", "Happening now", "Finished".
- TournamentCards: sport glyph, name, venue, dates, fee "₦50,000 per team", spots "6 of 16 left" (meter), status label.
- **States:** E ("No tournaments near you yet" + Notify me), L, X, O.

### P19 Tournament detail
- Hero image + status label.
- Name, organiser (verified badge).
- Key facts grid: Format (Knockout · 16 teams), Dates, Entry fee, Prize, Venue (→ arena).
- Spots-left meter. Rules (collapsed, with a "Download rules" link). Teams registered (avatars).
- **Bottom:** **Join · ₦50,000** (go) → team name + captain + players (optional now) → checkout (PriceBreakdown, refund line: "If the organiser cancels, you get a full refund.").
- **States:** Full (waitlist "Notify me if a spot opens"), Registration closed, Ongoing (bracket preview + live match), Finished (winner + standings), Cancelled by owner (refund message).

### P20 My tournaments
- A list of joined tournaments. Inside one, tabs: Fixtures · Bracket · Standings · Results.
- Your team highlighted. The next fixture card at the top with venue, time and directions.
- Live match: the score in scoreboard numerals + floodlight.

### P21 Live Feed
- A vertical feed of FeedPosts. Filter chips: Near me · Following · Arena.
- Arena tags link to arenas. One video plays at a time, only on wifi or after a tap on cellular ("Tap to play · 2.4 MB").
- Double-tap to like. Share to WhatsApp / Instagram.
- Report in the ⋯ menu.
- **States:** E, L, O, data-saver mode (images low-res until tapped).

### P22 Create post
- Capture (camera) or pick (gallery).
- Media preview with crop 4:5 + compress indicator ("Compressed to 1.1 MB").
- Caption with @mentions and arena tag (auto-suggested from your live or most recent booking).
- Share toggles (Feed · also share to WhatsApp / Instagram).
- **Post**. Upload progress shows inline in the feed (an optimistic card with a progress bar).
- **States:** P (camera / photos denied), upload failed (Retry), moderation pending ("Your post is being checked and will appear shortly").

### P23 Write review
- Available only after check-in (if not checked in: "You can review after you've played here.").
- Stars (large), quick tags (Good lighting, Clean, Well-kept turf, Friendly staff, Started on time / issues: Poor lighting, Dirty, Late start), comment, optional photo. **Post review**.

### P24 Notifications
- Grouped by Today / Earlier.
- Types with icons: booking confirmed, check-in open, live, cancelled (refund), strike, dispute update, tournament reminder, promo.
- Each is actionable ("Check in", "View refund"). Swipe to clear. Settings gear → alert preferences.
- **States:** E ("You're all caught up").

### P25 Profile & settings
- Header: avatar, name, area, sport interests chips, stats (Games played 23 · Favourite: Legends Court).
- Sections: Personal info · Preferences (sports, **Appearance: Dark (default) · Light · Match system** with a live preview thumbnail of each; switching cross-fades the app in 260 ms; data saver) · Notifications (push and email toggles per type) · Payment history · Reviews written · Saved arenas · Help & support · Terms · Log out.
- **Merchant entry:** "Switch to merchant mode" (if merchant) or "Own a venue? List it on ARENA" → P27.

### P26 Saved arenas
- A list of saved ArenaRows with live status; swipe to remove (Undo).
- E: "Save arenas you like and they'll show up here."

### P27 Become a merchant
- A hero (dark green, pin): "Fill your arenas." Three benefit rows (Get booked online · Track every booking, even phone bookings · Get paid with Paystack).
- What you need: NIN, an ID photo, venue details. **Start** → M02.

### P28 Start a tournament (owner, 22 Dec 2026, 12:56: "general users can create and manage their own mini tournaments.. usecases includes coleagues in a workplace, group of friends, schools or colleges etc")
- **Entry:** a quiet "Start one" pill (secondary, plus icon) beside the TOURNAMENTS headline. Nothing else on the tab moves.
- Full screen, four steps, one at a time: Back (top left), the step bar ("Step 2 of 4 · Sport and format"), one headline, the step, and **Continue** (primary) in the bottom bar. A disabled Continue says what's missing underneath.
  1. **WHO'S PLAYING:** chips Workplace · Friends · School · College · Other; Tournament name (placeholder by group: "Office 5s League", "Hall Cup"); the group's name, optional (the label follows the chip: Company, School, College, Group name).
  2. **PICK THE GAME:** sport chips in the order 5-a-side · 11-a-side · Basketball · Volleyball · Padel · Tennis (23 Dec 2026, 01:33, owner: "add 11 a side to the list of sports, it should come after 5aside"; every sport list in the player app follows it: Explore chips and filters, Tournaments, New team and Edit team, Preferences, and the Home sport row, which scrolls with five circles); League ("Everyone plays everyone") or Knockout ("Lose and you're out"); teams with a stepper, 3 to 16, and its shape under it ("15 games · 5 matchdays"; knockout "5 games · 2 byes in round one").
  3. **WHERE AND WHEN:** the arenas the player has booked for this sport (photo, name, area, price an hour; four at most), then **Find another arena** (the search icon where the photo sits, "Search every 5-a-side arena"), then **Decide later** as its own row; the first game (day chips, next two weeks); kick-off (time chips); the line "Every Friday · 7 pm" (one matchday or round a week).
     **Find another arena (23 Dec 2026, 01:36, owner: "add a way to search for new arena if either they have never booked an arena or they dont want to use any of the arena on their list"):**
     - Never booked (no bookings for this sport, or a new player): the step shows the search at once, under one line ("No 11-a-side bookings yet. Search for an arena."), with the nearest arenas for the sport already listed. Picking one selects it, and the step becomes the list: that arena on top, selected, then Find another arena and Decide later.
     - Has booked: the **Find another arena** row opens "Find an arena", a full-height bottom sheet. One field ("Search arenas", "Name, venue or area") matches the arena name, venue and area, for this tournament's sport only, nearest first, in the same arena row as the list. It is the Explore search (`arenas.search`), so it follows the scenarios. Picking an arena closes the sheet and puts it at the top of the list, selected.
     - States: loading (row skeletons), results ("Nearest first"), no match ("Nothing matches "zzzz"", "Only 5-a-side arenas show here. Try an area, like Yaba."), no arenas for the sport at all, offline ("You're offline", Try again), failed. Motion: rows fade in and out and slide into place on the one easing (150 / 250 / 400 ms, no bounce); nothing moves under reduced motion.
     - Owners pick only their own arenas (web and phone), so the owner flows have no search. No other player picker limits to booked arenas (teams and games have none).
  4. **WHO CAN JOIN:** Invite only ("Only people with your link", the default) or Open to players nearby; Entry fee: Free (default) or Per team, with the amount ("Teams pay through ARENA when they join", demo only). Continue reads **Create tournament**.
- **Created:** INVITE YOUR PEOPLE, the tournament in one group (name, who, format, when and where), the invite link (`arena.ng/t/…`) with **Copy link** and **Share on WhatsApp**, and **Add teams** (primary) which opens P29.
- **States:** arenas loading (row skeletons), never booked (the search, above), offline or create failed (a warning banner with Try again; the draft stays; Find another arena and Decide later stay).
- Data: `POST /tournaments` (TODO(api)); until then the demo store in `features/tournaments/own.ts`, kept in localStorage.

### P29 Run your tournament
- The organiser's view of `/tournaments/[id]`: the status, the name, "You run this · Workplace · Brightwave", a share icon (Invite) top right. Players who don't run it get P19 for it ("Run by Ife Thomas · College"), with **Join** from an invite link; without the link an invite-only one says "Invite only. Ask the organiser for the link."
- **Before it starts:** the invite link card; Teams ("Teams · 4 of 6"), each row opens Rename, then **Add a team** (name, captain optional; a name already in use is refused); the facts (format, when, arena, entry fee, joining); "Cancel tournament" in red at the foot. **Start tournament** (primary) needs 3 teams ("Add at least 3 teams to start") and asks first: "Start with 5 teams?" · "We'll make the fixtures now. Teams are locked after this."
- **Fixtures:** a league is a round robin (circle method), one matchday a week, the games an hour apart on the one pitch; a knockout is single elimination with the byes to the first teams in, so round two is full.
- **On:** Next up (the current matchday or round, each game with **Add score**); Table · Fixtures · Results (Bracket in place of Table for a knockout) using StandingsTable, Bracket and FixtureRow; **Enter score** (primary) opens the next game's score sheet: two steppers, and for a level knockout "Level. Who goes through?". Saving updates the table at once; a result can be corrected from Results. League rows open Rename. "End tournament" and "Cancel tournament" (red, each with a confirm sheet). The last game played finishes it and crowns the winner.
- **Finished:** the trophy and the winner, the table or bracket, results. **Cancelled:** a banner ("You cancelled this tournament").
- "Your tournaments" lists the ones you run ("You run this · 9 of 15 games played") and opens this view.
- **States:** loading skeleton, not found and error (retry), offline (banner over the cached tournament; actions fail with the offline message), no teams yet, fixtures not made yet.
- Data: `PATCH /tournaments/:id`, `POST /tournaments/:id/teams`, `PATCH /tournaments/:id/teams/:name`, `POST /tournaments/:id/start`, `POST /tournaments/:id/matches/:mid/score`, `POST /tournaments/:id/join` (TODO(api)), all through TanStack Query so every screen updates.
