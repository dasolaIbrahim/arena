# Prior work audit (Phase 0)

18 Dec 2026 · research partner pass for the Creative Director

Inputs:
- **A.** `references/prior-design/floodlight-dark/`: 53 phone screens (01-welcome to 53-hold-ran-out). Origin unknown.
- **B.** `docs/source/Arena Branding and App Design Transcript.txt` (header reads "Sun, Nov 29, 2026"; we call it the 30 Nov call) and `docs/source/Google Meet Summary on Arena Design Doc.docx`.

How it was read: qwen2.5:14b read the transcript in 5 chunks first. Every quote below was then checked against the source with grep, with its timestamp and line number. The model got most timestamps right but misattributed about 4 items; those were corrected or dropped. All 53 screens were looked at one by one. Hex values were sampled from the PNGs.

---

## 1. Summary

1. The prior set is a near-complete, well-written mobile flow: 36 of the 37 mobile spec screens have a frame, and the copy is already close to docs/07.
2. Its look breaks the brand: lime #C9F73F instead of live green, purple-tinted photos, a navy map, orange/blue/lavender accents, coral and red-brown for warnings, and X for Full.
3. The call never discussed screens or flows. It is about the logo book and status colours. On those it agrees with our locked kit and disagrees with the prior set (no X for Full, red only for Closed, green and black only).
4. Nothing exists for merchant web (W01–W16), admin (A01–A09), public pages (PW1–PW3), the walkthrough, the light theme or Dugout chrome. Error and permission states are also missing.
5. Verdict: carry the structure, the flows and most of the copy. Redraw everything visual in Floodlight. 41 screens carry an idea, 12 need rework, none are dropped outright.

---

## 2. Client voice from the 30 Nov call

The call covers the logo book only. "merchant", "owner", "onboard", "walkthrough", "glass", "booking" and "feed" never appear in the transcript. "dark" appears once, as "dark green". So there is no client view here on dark mode, glass, onboarding or merchant chrome. Those decisions date from 18 Dec.

Speakers: Ope Salau leads; also Femi Lasisi, Lasisi Adetayo, Bello Jibril, Pamilerin Idowu. The transcript writes "Live" as "Life" and "court" as "cut".

### Decisions and preferences that touch the app

| # | What the client wants | Verified quote | Ref | Kit | Prior set |
|---|---|---|---|---|---|
| 1 | Green and black, on every page | "if you notice along every page I keep on re-emphasizing our colour is green and black" (Ope) | 54:44 · L415 | Matches | Breaks (lime, purple, navy, orange, blue, coral) |
| 2 | Shades are fine, but they stay green | "Some things might need you know a different shade so that it come out very well." (Ope) · "light green dark green and white" · "take this as green don't take it as blue" | 54:44 · L415 · 55:44 · L426 | Matches (live, pitch, dark green, chalk, mint) | Breaks |
| 3 | The palette must not sprawl | "our colour scheme of our colour palette is all over the place" (Pamilerin, about the logo book) | 54:18 · L412 | Matches | Breaks |
| 4 | Live is always green | "Life should always be green. Anything life should always be green." (Ope) | 32:13 · L222 | Matches | Lime, not live green |
| 5 | Booked is green with a tick | "Booked can be green, but it can have a tick" (Ope) | 32:13 · L224 | Matches (pitch-green disc + check) | Uses a tick on "Paid" chips |
| 6 | Each green carries a symbol that says which green | "the green should have indications on what kind of green it is. Is it live? Is it available? Is it booked?" (Ope) | 32:13 · L224 | Matches (symbol + label) | Partly (dot for Live, tick for Open) |
| 7 | Full is not an X | "Full should be red and shouldn't say X. X gives like no go area" · "I think full should be Read, but not X" (Ope) · "it shouldn't be an X because X kind of gives more like disabled" (Femi) | 32:13 · L226 · 34:13 · L231 · 34:36 · L237 | Matches (amber + signal bars) | **Conflicts**: Full is an X on 05, 07, 08, 24, 32 |
| 8 | Red only when an arena is closed; others orange with a symbol inside | "we only use red if I arena has been closed, like it's not functioning" · "Red for not functioning right now and others orange with indicators in the colour" (Ope) | 34:57 · L246 | Matches (red = Closed; amber = Full) | **Conflicts**: coral/red for strikes, lateness, distance, refunds, cancel |
| 9 | Not orange | "shouldn't be orange, it be green" · "Green, background, not orange background pitch background" (Ope) | 36:32 · L257 · 36:46 · L260 | Matches | Breaks (orange sport circle, prize band, icon discs) |
| 10 | No gold, no blue | "Gold gold is not part of our colour" · "this dot should be green not blue" (Ope) | 48:21 · L383 · 50:59 · L393 | Matches | Breaks (blue tennis circle, blue avatar, navy map) |
| 11 | Ask colour | "ask can be green, ask has to be this color here, and then we use orange for this other ones" (Ope) | 37:44 · L272 | Kit uses grey. The written summary says grey. **Open, see Q4** | Not shown |
| 12 | Pins drawn by court type | "And pins designed based on type of courts." · "Custom pin here, and that be limited because we only have a limited number of spot cuts" · "the type of um cuts should be identified with the pin" (Ope) | 16:44 · L54 · 17:39 · L59 · 45:00 · L348 | Matches (7 sport pins) | Breaks (generic pills; football glyph only) |
| 13 | The pin must not read as a Google Maps pin; the mark can stand alone | "we just have to use the logo" · "it looks like a um google map location sign only the color is what would differentiate it" (Ope) | 43:20 · L331 | Matches (stadium head; mark-only in chrome). Keep checking the pin silhouette at small sizes | Football in a lime circle, not the Live Pin |
| 14 | More icons, with words | "I think we're still going to need Um more icons um for the app basically and more of the um words to the pictures." (Ope) | 15:57 · L45 | Matches (32-icon set + labels) | Mixed icon families |
| 15 | Notification icon matches the app icon | "notification should be the same with the icon" (Ope) | 53:25 · L406 | Matches (LOGO.md) | Not shown |
| 16 | Likes animation | "I like the animation, I can't lie." (Ope) | 41:58 · L314 | Matches | Static frames only |
| 17 | Worried about animation on old Android | "Up an Android phone with an old OS, you wouldn't like how this animation come up" · "Imagine you're using Samsung, imagine you're using Samsung 3." (Ope) | 42:17 · L317 · 43:20 · L333 | **Tension**: the walkthrough and glass must hold on an old Samsung. Kit has a low-end path and frosted solid on Android; test it on a real old device | n/a |
| 18 | Scoreboard styling stays on the scoreboard | "But but I thought this was only for scoreboard, right? ... he wants to implement it with within the text of the app." (Ope) | 41:58 · L314 | **Tension**: kit uses scoreboard numerals for time, money and countdowns. Keep them out of running text and to one Matchday moment per screen | n/a |
| 19 | Readable without explanation | "If you have to explain it's not what" (Ope) · "A five-year-old should be you should be able to um pick up what you're trying to say" (Ope) · "without telling somebody what it means. If they just look at it, you can guess." (Bello) | 23:26 · L148 · 25:03 · L154 · 41:52 · L311 | Matches (first principle; symbol + label) | Copy passes; X for Full fails |

An early line, "Red engaged, green available" (27:33 · L171), was overruled later in the same call by row 8. The kit follows row 8.

### From the written Google Meet summary (verbatim)

- "Our colours are Green and Black. Lets stick to that. Different shades of green and black can be used when needed"
- "Pins should be designed based on type of court" · "Itemize the sports we are covering"
- "Green is available, red is ONLY for arena not functioning or closed , gray can be used for ask. Only use red for closed. Full can be a different color."
- "'Live' should always be green" · "Green background not orange" · "gold isn't our colour" · "With green dot not blue"

### Conflicts with the kit's locked decisions

| Locked decision | What the call says | Result |
|---|---|---|
| Dark-first | Nothing | No conflict |
| Live Pin | Live pin "already agreed" (45:00); pins by court type; don't look like Google Maps | No conflict. Watch the silhouette |
| Palette | Green and black; red only for Closed; Full not X; no gold, blue or orange | No conflict. One open point: Ask green or grey (Q4) |
| Glass on chrome only | Nothing. The old-Android worry applies | No conflict. Verify on an old Samsung |
| Merchant Dugout chrome | Nothing | No conflict |
| Scoreboard numerals | Client wary of scoreboard style inside app text | Mild tension. Use them only for time, money and countdown hero numbers |

---

## 3. Prior screens

### Breaks that run through the whole set

These apply everywhere, so the rows below only list what is specific to each screen.

- **Lime #C9F73F** in place of live green #22E27A. It fills buttons, chips, toggles, stars, cards and one full screen, well over the 5% rule.
- **Purple-tinted night photos** (sky #260B37) and a **navy map** (#12273A). Purple is banned.
- **Off-palette accents:** orange #FFB84D, blue #7CC4FF, lavender #BBA4FF on sport circles, avatars, stat tiles and icon discs.
- **Coral #FF7A59 and red-brown cards #391D16** for strikes, lateness, distance and refunds. Red is for Closed and destructive confirms only; warnings are amber.
- **Statuses off-system:** "Open", "Free now" and price pills instead of the six statuses. Full is an X. Live is a plain dot, not the target. No Live Pin, no shoulder badges. The logo is a football in a lime circle plus "Arena".
- **Type:** one rounded geometric sans throughout. No Archivo, no Expanded, no tabular scoreboard numerals. So there is no Expanded misuse to fix, but the Matchday voice is missing.
- **Chrome:** solid 4-tab bar (Home · Explore · Bookings · Feed), no glass, no floating pill. Merchant mode is neutral grey with white buttons, not Dugout green.
- **Lists** use ", " between meta items ("2.4 km, ★ 4.8, from ₦60,000"). Ours use " · ".
- **Imagery:** stock photos with Adidas, Nike and Puma marks, an Atlanta skyline, and a real company name ("Chevron Corporate Cup"). None of this can ship.
- **Naming:** "Pitch A/B/C" and "Court 2" are mixed.
- **Good across the set:** no emoji anywhere. Money is ₦ with commas and no kobo. Most times are "5:00pm to 7:00pm". The canvas #090D0A is close to our ink.950. The voice is plain and specific, and the BRD rules are applied correctly (prepaid no-show keeps the money and gives no strike; one check-in covers the group).

### Screen by screen

| File | Maps to | What works (keep the idea) | What breaks (beyond the list above) | Verdict |
|---|---|---|---|---|
| 01-welcome | P01 Welcome (end of walkthrough) | Three-beat line "Find a pitch. Book it. Go and play." · "See what's free near you right now and pay in naira" · two buttons | Static photo, no walkthrough · not the Live Pin · Adidas ball | Rework |
| 02-log-in | P02 (log-in path) | "Welcome back" · "Create an account instead" | Email or phone + password; kit is phone + OTP first | Rework |
| 03-sign-up | P02 | Live rule check "At least 8 characters" with a tick | Name, contact and password on one screen before OTP; kit asks phone first, name after | Rework |
| 04-enter-the-code | P03 | Masked number + Change · "Resend the code in 0:42" · Verify disabled until 6 digits | Lime active cell | Carry idea |
| 05-location | P04 | Sample status chips on a map behind the ask · reason tied to strikes: "so you don't get a strike by mistake" · "Type my area instead" | Navy map · blue and lavender icon discs · Full as X | Rework |
| 06-home | P05 | Next-game hero with big time and "Until 7:00pm, 2.4 km away" · "Free now · 14 arenas within 5 km" tile · strike tile "1 of 2 strikes · Clears 4 Jan" · nearby cards with an hour strip · "6 spots left" tournament | Large lime tile · orange/blue/lavender sport circles · red "!" on the strike · no "Live near you" row | Carry idea |
| 07-explore-map | P06 | Price on available markers · cluster count · ring on the selected marker · peek card with hour strip and "Next free 10am" · filter count badge · List pill | Markers are pills, not the Live Pin · Full as X · no sport chips or Live-now toggle · "10am" (kit: 10:00am) | Carry idea |
| 08-explore-list | P07 | "14 football arenas in 5 km" + Nearest sort · hour strip from opening time with "Next free 10am" · floating Map pill | "Open" chip · strip is fill-only with no legend on cards | Carry idea |
| 09-filters | P08 | Count in the CTA "Show 14 arenas" · Free now · Today · Pick a day · distance in 4 steps | Lime selected chips (dark spec: raised + green outline) · no price, payment, indoor/outdoor or verified · amenity chips have no icons | Carry idea |
| 10-arena | P09 | "Courts today": per-court row with format, price, hour strip, "Next free 1pm" and a Free/Taken legend · policy card in two plain lines (pay online · Moderate) · one real review line · bottom bar "From, per hour ₦60,000 · Choose a time" | Live chip with a dot · no owner contact, tournament banner, weekend price or buffer time | Carry idea |
| 11-court-and-time | P10 | Every slot has a word: Free · Taken (struck through) · ✓ Yours · court header "Pitch A 7-a-side · ₦100,000/hr" · bar "5:00pm to 7:00pm · Pitch A, 2 hours · ₦200,000" | Rows per court, not lanes · no live, held or past slots · no now line · no dots on the date strip | Carry idea |
| 12-checkout-pay-online | P11 | "Your slot is held. Pay before the timer ends and it's yours." · "2 hours at ₦100,000" · deadline policy "Cancel by 5:00pm today to get the full court price back. After that, half. Fees aren't refunded." · "Next: card, transfer or USSD on Paystack" | Hold clock is a dotted ring, not scoreboard digits + chalk line · preset name missing | Carry idea |
| 13-checkout-pay-at-the-venue | P11 pay at venue | "Book now, pay there" · "Pay at Goal Zone ₦45,000" · "Check in by 8:15am" with the strike rule in numbers | Red-brown warning for a rule (amber) · **cancellation preset missing before confirm** (BRD) · "Court 2" here, "Pitch A" elsewhere | Rework |
| 14-confirming-payment | P11 paying | "You can close the app and we'll send a notification." | Lime dotted spinner | Carry idea |
| 15-booked | P12 | "You're on." + big time · "Check-in opens at 4:45pm when you're at the venue." · Add to calendar · Directions · Share · court lines in the background | Whole screen lime · no ticket, no booking code · "Saturday 19 December" (kit: Sat 19 Dec) | Rework |
| 16-my-bookings | P13 | Next booking as a hero with a Paid chip and check-in time · "Pay ₦45,000 there" chip · "Needs a look" group for the no-show | Lime hero card · red-brown no-show card | Carry idea |
| 17-booking-before-check-in-opens | P14 confirmed | Disabled CTA that says why: "Check-in opens Sat 4:45pm" · "Full refund until 5:00pm today" · booking code · Directions · Call venue | "5–7pm" (kit: 5:00pm to 7:00pm) · no timeline or WhatsApp | Carry idea |
| 18-check-in | P15 open, near | "You're here. Check in." · "22:48 left to check in" · "80 m from the gate · You need to be within 200 m" · "Closes 5:15pm. One person checks in for everyone." | Tap, not press-and-hold · no radar, no pin lighting | Carry idea |
| 19-check-in-too-far-away | P15 open, far | "Get a bit closer" · "You're 3.1 km away. Check-in works within 200 m of the venue. Running late? Call them." · Get directions · Call venue · Try again | Coral ring and red-brown card for a warning | Carry idea |
| 20-checked-in | P15 success · P14 live | "Pitch A is yours. The owner can see you've arrived." · Kick-off and Ends tiles · "Post from the pitch" | Full-bleed purple photo · Live as a dot · no lighting moment | Carry idea |
| 21-cancel | P16 | "You'll get back ₦198,000" as the hero · rows: You paid · Service fee, not refunded · Paystack fee · Refund · "You're 31 hours ahead, so the full court price comes back. After 5:00pm today it would be half." · "Keep my booking" | Coral danger button, not red token or Hold to cancel · "3 to 5 working days" vs kit "1–3" | Carry idea |
| 22-strike | P17 | Two slots: "1 Goal Zone" filled, "2 Prepay for 60 days" dashed · "Stops counting Mon 4 Jan" · "Were you there? Tell us and we'll check the venue's records. We reply within 48 hours." | Coral fill (kit: amber) | Carry idea |
| 23-dispute | P17 dispute | Three large choice rows · optional text · "Add a photo or receipt" · "Send dispute" | Kit has a fourth reason (Venue cancelled) | Carry idea |
| 24-tournaments | P18 (inside Explore) | Arenas / Tournaments switch on Explore · sport · area · month chips · "6 spots left" · "₦50,000 a team" | Full as X · no Registration open / Happening now / Finished groups · real brand name in mock data | Rework |
| 25-tournament | P19 | Spots meter as 16 blocks: "10 of 16 teams in · 6 spots left" · facts as label/value rows · "₦50,000 a team · Join and pay" · "Hosted by" + verified | Orange prize band (amber is Full only) · no refund line, rules or team list | Carry idea |
| 26-my-tournament | P20 | "You play for Lekki Lions" · bracket with your team lit · group table (GD, Points) · "The top two went through." | Lime row (kit: mint tint for your row) · no Results tab | Carry idea |
| 27-live-feed | P21 | "At Lainz Arena, 12 min ago" · "0:14 of 0:32" chip · plain caption | "Post" CTA at the top right · no Near me · Following · Arena chips · no tap-to-play on data | Rework |
| 28-new-post | P22 | Arena tag with Change · "Upload on Wi-Fi only · Saves your data" | No compressed size or share toggles | Carry idea |
| 29-write-a-review | P23 | "How was Lainz Arena? · You played on Sat 19 Dec" · "What stood out?" tags: Good turf · Bright lights · On time · Clean toilets · Easy parking | Lime star tiles and chips · no negative tags or photo | Carry idea |
| 30-notifications | P24 | Today / Earlier · one line with the useful number ("6 of 16 team spots left") · Mark all read | Orange discs · rows have no actions (kit: "Check in", "View refund") · "before 12:00pm" (kit: midday) | Rework |
| 31-profile | P25 | "One tile a week" streak · Strikes row "1 of 2" · "Own an arena? List it and take bookings" · Delete account | Blue/orange/lavender stat tiles · Appearance default "Match phone" (locked: Dark) | Rework |
| 32-saved-arenas | P26 | Live status on each saved arena | Photo-card grid (kit: dense rows, swipe to remove) · Full as X | Rework |
| 33-become-a-merchant | P27 | What you need in three rows · "It takes about 5 minutes. Your player account stays the same, and you can switch whenever you like." | Neutral grey, not the dark-green hero · ID types (licence, passport, voter's card) must not read as a KYC alternative to NIN | Carry idea |
| 34-sign-up-business | M02 step 1 | "Step 1 of 2" · address with a pin · sports chips | 2 steps vs kit's 4 (Business · NIN · ID photo · Review) · no venue type or email | Rework |
| 35-sign-up-identity | M02 steps 2–3 | NIN grouped 4-3-4 with a tick · "Good light, all four corners showing" | No "Checking with NIMC…" state · no review step | Carry idea |
| 36-verification | M03 pending | Step list: Details sent ✓ · NIN matched ✓ · ID photo, being reviewed · Ready to take bookings, after approval | "Up to 24 hours" vs kit "within 1 working day" · no approved or rejected state, no badge offer | Carry idea |
| 37-switch-mode | M01 | One sheet with the arena and the player profile, each with its job ("Merchant, run your courts" · "Player, find and book pitches") | No dark-green wipe | Carry idea |
| 38-today | M04 | Time across the top with a "5:18pm" now marker · blocks carry status words: ✓ Played · ! Not here · • Live until 7pm · Paid · Pays ₦200,000 here · top alert "Nobody's on Pitch B · 18 min late" with Release court / They're here | Coral block and red-brown alert (amber) · no summary chips (bookings · live · to confirm · ₦ today) · "7pm" | Carry idea |
| 39-release-a-court | M04/M05 release | "Kunle paid ₦60,000 online. You keep the payment, and Kunle doesn't get a strike." · third choice "Wait 10 more minutes" | Coral "18 min late" chip · tap, not hold | Carry idea |
| 40-booking-owner-view | M05 | "Phone booking you added" · "To collect ₦200,000" · "Arrival window 6:45pm to 7:15pm · Release from 7:15pm" · Confirm arrival · "Mark ₦200,000 as paid" | "7–9pm" · no strike history, block, cancel or net after commission | Carry idea |
| 41-add | ＋ quick-add (IA; no ID) | Two plain choices: "Walk-in, playing now · The court goes live straight away" / "Phone or WhatsApp booking · For later, with an optional payment link" | Lime icon disc | Carry idea |
| 42-walk-in | M06 | Court cards with current state ("Free until 8pm" · "Live until 6pm") · duration steps · result in big type: "Pitch B will be live until 6:20pm · Players will see it as taken" · optional cash collected | No mini lanes or Custom duration | Carry idea |
| 43-phone-booking | M07 | "How they'll pay: Link · At venue · Cash paid" asked up front · CTA becomes "Add and send link" | "6 to 8pm" · no price or note field | Carry idea |
| 44-payment-link | M08 | "Booked. Now get paid." · "Pitch A is blocked for Emeka, Sun 20 Dec, 6:00pm to 8:00pm." · Share on WhatsApp first, Copy link second | No message preview or commission note · "expires in 24 hours" is not in the BRD | Carry idea |
| 45-earnings | M09 | "Paid online, after ARENA's fee" above the total · "Due Mon 21 Dec" payout tile · refund row with a minus sign | Refund amount in coral | Carry idea |
| 46-my-arena | No spec ID ("Arena" tab) | Courts with format and price · payment mode and preset in plain lines · "Share your arena link" · "Change courts, hours and prices on arena.ng" | Not in the spec; fold into More → Open web dashboard | Carry idea |
| 47-alerts | M10 | Actionable alert on top (Release court · Wait), then a timeline with times and amounts | Red-brown card, coral disc | Carry idea |
| 48-loading | P05 loading | Skeleton shaped like the Home content | None | Carry idea |
| 49-no-results | P07 empty | Active filters as removable chips · "No padel free within 2 km. 3 courts within 10 km are free now." · Search within 10 km · Clear filters | Stock photo with Nike/Puma marks (kit: court-line drawing) | Carry idea |
| 50-nothing-booked | P13 empty | "No games booked yet. 14 arenas within 5 km have free slots this week." · Find a pitch | Atlanta stock photo | Carry idea |
| 51-offline | P14 offline | "You're offline · Saved 9:12am" · "You can still see your booking and call the venue. Checking in and cancelling need a connection." · disabled CTA "Check-in needs a connection" | Solid white banner (kit: glass toast) · "5–7pm" | Carry idea |
| 52-payment-failed | P11 failed | Hold clock keeps running in the failure sheet · "Your bank declined it and you haven't been charged. Pitch A is still held until the timer ends." · Try again · Pay another way | None beyond lime | Carry idea |
| 53-hold-ran-out | P11 hold ended | "Your 10 minutes ran out. You haven't been charged. Pitch A is still free ..., so you can hold it again." · Hold it again · Pick another time | None beyond lime | Carry idea |

---

## 4. Coverage

### Spec screens (65)

| Group | Spec | In the prior set | Missing |
|---|---|---|---|
| Player | 27 (P00/P01 to P27) | 26 · P02 (02, 03) · P03 (04) · P04 (05) · P05 (06, 48) · P06 (07) · P07 (08, 49) · P08 (09) · P09 (10) · P10 (11) · P11 (12, 13, 14, 52, 53) · P12 (15) · P13 (16, 50) · P14 (17, 51) · P15 (18, 19, 20) · P16 (21) · P17 (22, 23) · P18 (24) · P19 (25) · P20 (26) · P21 (27) · P22 (28) · P23 (29) · P24 (30) · P25 (31) · P26 (32) · P27 (33) | P00 Splash and the P01 walkthrough. Only the final Welcome frame exists (01) |
| Merchant mobile | 10 (M01–M10) | 10 · M01 (37) · M02 (34, 35) · M03 (36) · M04 (38, 39) · M05 (40) · M06 (42) · M07 (43) · M08 (44) · M09 (45) · M10 (47) | None. Extras not in the spec: 41 quick-add sheet, 46 My arena |
| Merchant web | 16 (W01–W16) | 0 | All. **Confirmed:** every one of the 53 files is a phone frame |
| Admin | 9 (A01–A09) | 0 | All. Confirmed |
| Public web | 3 (PW1–PW3) | 0 | All. Confirmed |

Total: 36 of 65 screens have at least one frame, and 1 more (P01) is partial. All 28 web screens are missing.

### Walkthrough and chrome
- **Walkthrough (docs/06b):** missing. 01 is a static welcome with a stock photo.
- **Light theme (Chalk):** no frames.
- **Dugout chrome:** missing. Merchant mode is neutral grey with white buttons. The "Merchant · Lainz Arena ▾" header carries the mode pill idea in text.
- **Glass:** none. The tab bar is solid and full-width.
- **Tab sets differ from docs/03.** Player: 4 tabs, with Tournaments inside Explore (kit: 5 tabs). Merchant: Today · Earnings · Alerts · Arena (kit: Today · Calendar · ＋ · Earnings · More).

### States
- **Present:** loading (P05) · empty (P07 filters, P13) · offline (P14) · paying, failed and hold ended (P11) · pay-at-venue variant · check-in not open yet, near, far and success · strike and dispute form · merchant late arrival and release · verification pending.
- **Missing (base):** error + retry anywhere · permission denied (location → area picker, camera, photos).
- **Missing (domain):**
  - Auth: OTP wrong, expired or locked.
  - Booking: hold under 1:00 (amber) · late payment auto-refund · "Someone just booked 7pm" conflict · P10 date with no free slots.
  - Arena and check-in: P09 Closed today, Ask and owner-blocked · check-in closed · weak GPS.
  - Cancel and strikes: pay-at-venue cancel · owner-cancelled · prepay-required banner · dispute outcomes.
  - Tournaments: Full with waitlist, ongoing, finished, cancelled.
  - Feed and reviews: feed data saver · upload failed · moderation pending · review locked before check-in.
  - Merchant: NIN no match · upload failed · M03 approved and rejected · M04 empty · offline writes queued · walk-in conflict · payment link awaiting and paid · M09 empty.
- **Reduce motion:** no frames, as expected for static PNGs.

---

## 5. Ideas worth carrying into Floodlight

Each one keeps the prior idea and redraws it in the locked palette and rules.

1. **Today strip on arena cards and peek cards** (06, 07, 08, 10).
   - A row of hour cells from opening to closing time. Free = chalk-line outline (the Available open ring). Taken = striped ink.700, as in CourtSlotChip. Live now = one live-green cell with the floodlight dot. Past = dimmed.
   - Under it: "Next free 10:00am" or "3 slots left today". The screen reader hears the summary, not the cells. No lime.
   - Used in: ArenaCard · MapPeekCard · P09 "Today at a glance".
2. **"Available now · 14 within 5 km" on Home** (06).
   - Not a lime block. A raised-surface tile with the count in scoreboard numerals (chalk), the Available open-ring symbol and the label.
   - Tap → Explore with "Available now" on. Live green stays on the one CTA.
   - Used in: P05, next to "Live near you".
3. **A word on every slot in the picker** (11).
   - CourtSlotChip says Free · Booked (striped, struck through) · Yours (live green + check) · Live (target) · Held · Past.
   - Court header: "Court 1 · 7-a-side · ₦100,000/hr" (per-court price and format).
   - Keep the kit's lanes. Test the prior row layout in the usability round for arenas with more than 3 courts.
   - Used in: P10 · M06 · M07.
4. **Policy written as a deadline** (12, 17, 21).
   - PolicyBadge shows the preset name plus the computed time: "Moderate: full refund until Fri 18 Dec, 5:00pm, then half."
   - The cancel screen says how far ahead you are: "You're 31 hours ahead, so the full court price comes back."
   - Used in: P11 · P14 · P16.
5. **Hold clock that survives a failed payment** (52, 53).
   - HoldTimer in scoreboard digits with the draining chalk line, still running in the failure sheet. Amber under 1:00.
   - Keep the prior copy: "Your bank declined it and you haven't been charged. Court 2 is still held until the timer ends."
   - Used in: P11 failed and hold-ended states.
6. **Check-in labels around the radar** (18, 19, 20).
   - "80 m from the gate · You need to be within 200 m" · "Closes 7:15pm. One person checks in for everyone."
   - The far state is amber with Directions as the one action, not coral.
   - On success, the pin lights green, then "Post from the pitch" as a secondary action into P22 with the arena tagged.
   - Used in: P15.
7. **Strike as two slots** (22).
   - Slot 1 filled amber with the venue name. Slot 2 outlined: "Prepay for 60 days".
   - "Strike 1 of 2 · Stops counting Mon 4 Jan". Dispute this strike is the one action.
   - Used in: P17 · the P05 strike banner · Profile.
8. **Release sheet that spells out the consequence** (38, 39, 47).
   - "Kunle paid ₦60,000 online. You keep the payment, and Kunle doesn't get a strike."
   - Release court (HoldButton) · They're here · Wait 10 more minutes. The amber "18 min late" chip has a clock symbol.
   - Dugout chrome.
   - Used in: M04 "Needs you" · M05 · M10.
9. **Quick-add sheet and the walk-in result** (41, 42).
   - The ＋ sheet offers two plain rows: Walk-in, playing now · Phone or WhatsApp booking.
   - The walk-in shows its outcome in scoreboard numerals: "Court 2 will be live until 6:20pm · Players will see it as taken".
   - Optional "Cash collected" feeds Earnings. Cash bookings pay no commission.
   - Used in: M06 · ＋ sheet.
10. **Ask how they'll pay inside the phone booking** (43, 44).
    - M07 asks "How they'll pay: Payment link · At the venue · Cash paid". The CTA changes to match.
    - Success "Booked. Now get paid." leads to M08, with the WhatsApp preview and the commission note from the spec.
    - Used in: M07 → M08.
11. **Empty states that offer the nearest fix with a number** (49, 50).
    - "No padel free within 2 km. 3 courts within 10 km are free now." [Search within 10 km] · Clear filters.
    - "No games booked yet. 14 arenas within 5 km have free slots this week."
    - Single-stroke court-line drawing instead of stock photos.
    - Used in: P07 · P13 · P18.
12. **Verification as a step list** (36).
    - Details sent ✓ · NIN matched ✓ · ID photo, being reviewed (hourglass) · Ready to take bookings, after approval (lock).
    - Add approved and rejected versions.
    - Used in: M03.

Smaller ones worth keeping: disabled CTAs that say why ("Check-in opens Sat 4:45pm", "Check-in needs a connection") · "Needs a look" group in Bookings · "Paid online, after ARENA's fee" on Earnings · "Upload on Wi-Fi only · Saves your data" in New post · "Change courts, hours and prices on arena.ng" in merchant More.

---

## 6. Open questions for the client

1. **Who made the floodlight-dark set, and has the client seen or approved any of it?** If they have, which parts (the lime, "Pitch" naming, the 4-tab layout) do they expect to keep?
2. **"Pitch" or "Court"?** The prior set says "Pitch A" for football and "Court 2" elsewhere. Should the label follow the sport (Pitch for football, Court for the rest), or always be "Court"?
3. **Where do tournaments live?** The prior set puts them inside Explore (4 tabs); the kit gives them a tab (5 tabs). For merchants, the prior set uses Today · Earnings · Alerts · Arena; the kit uses Today · Calendar · ＋ · Earnings · More.
4. **Ask: grey or green?** On the call Ope said "ask can be green" (37:44). The written summary says "gray can be used for ask". The kit uses grey.
5. **Timings the prior set invented.** Payment links "expire in 24 hours", refunds take "3 to 5 working days" (kit: 1–3) and verification takes "up to 24 hours" (kit: 1 working day). Which are right?
