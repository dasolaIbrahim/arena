# Phase 11 · Copy pass (read-only audit)

22 Dec 2026, 19:20 to 20:10 WAT · UX writer · no code changed, no commits.

Rules applied: `docs/07_content_and_copy.md`, `docs/15_brand_final.md` §7 (the voice; it wins over docs/07 where they differ, e.g. "7 pm" not "6:45pm", court/pitch not venue), `CLAUDE.md` (copy in `packages/copy/src/en.ts`; money via `format.naira`, times via `format.time`; symbol + label; " · " between list items; no OTP, review or pending for owners; the locked decisions), and the owner's words in `docs/brain/decisions.md` (short supporting text, plain copy, dots between list items, "no Scenario badges", "no OTP", "nothing an owner submits waits for review").

Scope read: all 3,228 lines of `en.ts` (3,428 strings: 2,799 quoted values, 629 template literals), `packages/copy/src/status.ts`, `packages/format/src/index.ts`, and every `.tsx`/`.ts` under `apps/mobile/src` (183 files), `apps/web/features` (51), `apps/web/app` (81), `packages/ui-native/src` (27), `packages/ui-web/src` (20). Fixture, page and screenshot content was read as data only.

## Summary

1. The components are clean: zero JSX text literals and zero user-facing attribute literals in the product screens (`apps/mobile/src/features`, `apps/web/features`, both UI packages). Everything a player or owner reads comes from `en.ts`, with 29 small exceptions listed in §5 (18 browser-tab titles, 3 placeholders, a `kbd`, an a11y label, the empty admin page, a scaffold line, and one component that edits a copy string with `.replace()`).
2. The biggest voice slip is vocabulary that fights the brand: **"venue"** in 18 lines players and owners read (the brand says court, pitch; the arena is the unit, and the same file already says "Pay at the arena"), **"merchant"** in 6 lines (the web already says "Owner · Legends Court"), and **"pitch"** on 8 owner-form lines where a court or pool owner would read it as wrong.
3. Phone and web name the same thing two ways in 11 places: Sign in vs Log in, Verified label vs mark vs venue, "the verification badge" vs "Verified badge", "Check" vs "Review" for the owner's self-check step, "Live Feed" vs "Live", JPEG vs JPG, "Customer name" vs "Who's playing", "Offline" vs "By phone", "Pending" vs "on its way", "Registration" vs "sign-ups", "Alerts" vs "Notifications".
4. Owner-side review language survives only as the owner's own step names on the web ("Review and publish", "Review", "Back to review") and one "Reconnect to submit"; no OTP, code or pending-approval line is left. Four lines break the tone rules outright: "Sorry for the trouble", "Welcome back, Tobi" (web log-in toast; the phone dropped it), "Click a block", and the web Overview says "Good evening" at nine in the morning. Two lines contradict each other on when payouts land (Monday vs Tuesday and Friday).
5. About 100 strings in `en.ts` are no longer referenced by any component (five superseded web blocks, the old bare-text share messages, the old mode switch, a stray home title) and the empty-state and toast wording drifts between the copies; §6 lists them so one name can win.

Severity: **High** = a wrong product term, a decision conflict, or a wrong fact on a screen many people see · **Medium** = two names for one thing, a rule broken on one screen, an error without a next step · **Low** = polish.

## 1. Findings, ranked

| # | Sev | Where (en.ts key · line) | Current text | Rule | Proposed |
|---|---|---|---|---|---|
| 1 | High | `status.ask` 152 · `arena.verified` 164 · `checkIn.closedAt` 258 · `cancel.ownerCancelled` 267 · `errors.blocked_by_arena` 445 · `errors.checkin_closed` 448 · `core.explore.verifiedOnly` 568 · `core.arena.cantBook` 591 · `merchant.booking.payAtVenue` 740 · `merchant.signup.business.type` 892 · `radar.weak` 1129 · `radar.callVenue` 1134 · `strike.noCheckIn` 1163 · `strike.reasons[1]` 1165 · `merchantWeb.settingsDesk.csv.paidNo` 2564 · `merchantWeb.ownerStartDesk.business.errors.type` 2848 · `merchantWeb.policies.venue.title` 3100 · `merchantWeb.bookings.atVenue` 3131 | "Ask the venue" · "Verified venue" · "…ask the venue to confirm your arrival." · "The venue cancelled…" · "This venue isn't taking bookings…" · "Verified venues only" · "…Contact the venue." · "${amount} at the venue" · "Venue type" · "Call the venue" · "Venue cancelled" · "At the venue" · "Pay at venue" | Brand §7: court, pitch, not venue; docs/14: the arena is the unit. The file itself says "Pay at the arena" (`policy.payAtVenue` 184, `ticket.payAtVenue` 230, `bookingDetail.payAtVenue`) | "Ask the arena" · "Verified" · "ask the arena to confirm you" · "The arena cancelled" · "This arena isn't taking bookings from you. Try another near you." · "Verified arenas only" · "Call them instead." · "${amount} at the arena" · "Type of place" · "Call the arena" · "The arena cancelled" · "At the arena" · "Pay at the arena". Exact lines in §2. **Kept:** the grouping field "Venue (optional)" (`merchant.addArena.venue` 958, `merchantWeb.arenaEdit.venue` 2215) is the docs/14 `venueName` concept; the owner may want another word ("Grounds", "Site") |
| 2 | High | `mode.merchant` 300 · `mode.pill` 301 · `core.menu.switchMerchant` 506 · `merchant.signup.review.agree` 927 · `merchant.start.agree` 948 · `merchantWeb.ownerStartDesk.review.agree` 2878 | "Merchant" · "Merchant · ${arena}" · "Switch to merchant mode" · "…ARENA's merchant terms." | Brief: "owner" not "merchant" in anything a person reads; the web shell already says "Owner · ${venue}" (2033) and the hub says "Arena owners" | "Owner" · "Owner · ${arena}" · "Switch to owner mode" · "…ARENA's terms for owners." ("Merchant mode" stays the internal name in code and docs) |
| 3 | High | `merchantWeb.overview.evening` 2956 (page headline, `Overview.tsx:43,195`) | "Good evening, ${name}" at every hour | The phone's `home.greeting(hour)` adapts; a 9 am owner reads a wrong greeting | `greeting: (hour, name) => \`${en.home.greeting(hour)}, ${name}\`` (Overview passes the Lagos hour) |
| 4 | High | `merchantWeb.ownerStartDesk.login.welcome` 2834 (toast, `Start.tsx:166`) | "Welcome back, ${name}" | en.ts 345 records that "Welcome back" failed the docs/10 audit on the phone; brief lists "Welcome" with the hype words | Drop the toast (the dashboard appearing is the confirmation). If one must stay: "Logged in as ${name}" |
| 5 | High | `merchant.alerts.admin.body` 849 vs `merchantWeb.payouts.account.note` 3217 (and `account.benefits[2][1]` 1453 "Paid out weekly") | "Payouts now land every Tuesday and Friday." vs "Payouts land every Monday for the week before." | Two screens state two facts; docs/00 gives no cadence | One line on both: "Payouts land every Monday for the week before." (two of three agree) — the backend team confirms the real cadence |
| 6 | High | `source.offline` 305 (8 uses: booking rows, filters, timelines) · `merchantWeb.bookings.newOffline` 3120 · `merchantWeb.bookings.offline.title` 3135 | "Offline" · "New offline booking" · "Offline booking" | System jargon for a booking taken by phone; the website panel already says "By phone" (`site.owners.panel.source.offline` 1515) and the phone says "Add a booking" (`merchant.addBooking.title` 788) | "By phone" · "Add a booking" · "Phone or walk-in booking" |
| 7 | High | `strike.removedLine` 1172 | "We've removed this strike. Sorry for the trouble." | docs/07 and brief: no "Sorry" | "We've removed this strike. It no longer counts." |
| 8 | Med | `merchant.alerts.verification.body` 848 · `merchant.verify.badgeBenefits` 873 (label) vs `merchantWeb.badgeDesk.line.active` 2349 · `.line.expired` 2350 · `.line.none` 2351 · `.perks.mark` 2367 · `.perks.tournaments` 2368 · `.autoOff` (mark) | "Verified label" (phone) vs "Verified mark" (web) vs "Verified venue" (card) | Same thing, three names across phone, web and the player's card; the brain (13:33) says "the Verified label" | "Verified label" everywhere; the card says "Verified" (finding 1) |
| 9 | Med | `merchant.verify.badgeTitle` 872 · `merchant.verify.getBadge` 875 · `merchant.more.verification` 853 · `merchant.verify.title` 861 vs `merchantWeb.nav.badge` 2011 · `badgeDesk.title` 2341 | "The verification badge" · "Get the verification badge" · "Verification" vs "Verified badge" | Phone/web consistency | "The Verified badge" · "Get the Verified badge" · "Verified badge" (row and title) |
| 10 | Med | `merchantWeb.arenaEdit.steps.review.title` 2189 · `merchantWeb.arenaEdit.reviewEdit.title` 2191 · `merchantWeb.arenaEdit.steps.rules.title` 2188 · `merchantWeb.ownerStartDesk.steps.review.title` 2807 · `merchantWeb.ownerStartDesk.toReview` 2811 · `merchantWeb.tournamentDesk.new.steps.review` 2626 | "Review and publish" · "Review" · "Rules and policy" · "Review" · "Back to review" · "Review" | Owner rule (13:33): no review wording on the owner side; the phone's twin steps say "Check and publish" (953), "Check" (`signup.steps`), "Check your details" (924), "Rules" | "Check and publish" · "Check" · "Rules" · "Check" · "Back to Check" · "Check" |
| 11 | Med | `merchantWeb.ownerStartDesk.review.offline` 2886 | "You're offline. Reconnect to submit." | Brief: no "Submit"; nothing is submitted to ARENA | "You're offline. Reconnect to finish." |
| 12 | Med | `core.menu.signIn` 503 · `account.signedOut` 1457 · `merchantWeb.shell.signOut` 2027 · `merchantWeb.settingsDesk.tabs.security` 2460 · `merchantWeb.settingsDesk.security.title` 2499 · `.security.signOut` 2513 · `.signOutOthers` 2514 · `.signedOut` 2515 · `.signedOutAll` 2516 | "Sign in" · "Sign in to see your games" · "Sign out" · "Sign-in" · "Sign-in" · "Sign out" · "Sign out all others" · "Signed out of ${name}" · "Signed out of ${n} devices" | The flows say "Log in" (`auth.logIn` 350, `auth.loginTitle` 344, `ownerStartDesk.login.title`) and "Log out" (`account.logOut` 1446): one action, two verbs | "Log in" · "Log in to see your games" · "Log out" · "Logging in" · "Logging in" · "Log out" · "Log out all others" · "Logged out of ${name}" · "Logged out of ${n} devices" |
| 13 | Med | `merchant.chooser.allNote` 659 · `merchant.inUse.arena` 772 · `merchant.addBooking.arena` 789 · `merchant.addBooking.priceHelper` 793 · `merchant.addBooking.notePlaceholder` 795 · `merchant.addArena.payName.pay_at_venue` 1015 · `tournaments.create.decideLaterNote` 1284 · `merchantWeb.arenaEdit.paymentLine.pay_at_venue` 2201 · `merchantWeb.policies.venue.line` 3100 | "${n} pitches side by side" · "Which pitch" · "Pitch" · "Pre-filled from the pitch…" · "Anything the pitch should know" · "At the pitch" · "Pick a pitch before the first game" · "To you at the pitch" · "Players pay you at the pitch…" | docs/14: the arena is the unit; these are generic owner fields, so a court or pool owner reads "pitch" as wrong. The web's twin fields say "Arena" (3135) and the player's says "Pay at the arena". ("Run the pitch", "clear the pitch", "post from the pitch" are the brand's idiom and stay) | "${n} arenas side by side" · "Which arena" · "Arena" · "The arena's price. Change it if you agreed another." · "Anything your staff should know" · "At the arena" · "Pick an arena before the first game" · "To you at the arena" · "Players pay you at the arena…" |
| 14 | Med | `merchant.addBooking.customer` 790 vs `merchantWeb.bookings.offline.who` 3135 | "Customer name" vs "Who's playing" | Brand: players, not customers; one field, two names | "Who's playing" |
| 15 | Med | `tournament.status.open` 282 · `tournament.status.ongoing` 282 · `tournaments.sections.open` 1178 · `tournaments.closed` 1195 · `merchant.alerts.tournament.title` 846 | "Registration open" · "Ongoing" · "Registration open" · "Registration closed" · "New tournament registration" | The same screens say "sign-ups" (1556, 2738, `analytics.signups`) and the badge says "Live" (`tournament.badge.ongoing`); "registration" and "ongoing" are form words | "Open to join" · "Live" · "Open to join" · "Sign-ups closed" · "A team signed up" |
| 16 | Med | `merchantWeb.availability.hint` 3062 | "Drag on the grid to add open hours. Click a block to change it." | Brief: no "Click" | "Drag on the grid to add open hours. Pick a block to change it." |
| 17 | Med | `share.invite.playerReward` 1941 · `merchant.addArena.errors.price` 1065 · `merchantWeb.arenaEdit.errors.weekday` 2304 · `.errors.weekend` 2305 | "₦1,000 off your first game" · "Set ₦1,000 or more" · "Set a price of ₦1,000 or more" | CLAUDE.md: money from the API through `format.naira`; the reward is already a parameter everywhere else (`referral.player.helper` 1795 is the same sentence with `${reward}`); the price floor is typed twice in two wordings | `playerReward: (reward) => \`${reward} off your first game\`` (or reuse `referral.player.helper`) · `price: (min) => \`Set ${min} or more\`` on both phone and web |
| 18 | Med | `merchantWeb.arenaEdit.leave.go` 2313 · `merchantWeb.arenaEdit.notFound` 2326 vs `merchant.addArena.leave.go` 1054 · `merchant.addArena.notFound` 1055 | "Discard and leave" · "This arena isn't here" / "It may have been removed, or the link is old." vs "Discard changes" · "We can't find that arena" / "It may have been removed." | Same flow, phone and web | Web takes the phone's words: "Discard changes" · "We can't find that arena" / "It may have been removed." |
| 19 | Med | `errors.not_found` 435 · `errors.checkin_too_early` 446 · `live.failed` 1402 · `referral.errors.used` 1785 · `tournaments.create.arenasFailed` 1286 | "We can't find that any more." · "Check-in isn't open yet." · "Your post didn't go up." · "That code has already been used." · "Couldn't load arenas" | docs/07: every error says what happened and what to do next (docs/00: check-in opens 15 min before) | "We can't find that any more. It may have been removed." · "Check-in isn't open yet. It opens 15 minutes before kick-off." · "Your post didn't go up. Try again." · "That code has already been used. Try another." · "Couldn't load arenas. Try again." (unless a Try again button sits beside it) |
| 20 | Med | `apps/web/features/merchant/screens/Bookings.tsx:147–148` (component, not en.ts) | `W.arenaForm.errors.name.replace("arena", "player")` and `W.arenaForm.errors.phone` for the offline-booking form | Copy edited in a component; the keys belong to the superseded W03 block (`merchantWeb.arenaForm`, §6) | New keys `merchantWeb.bookings.offline.errors.name: "Add the player's name"`, `.errors.phone: "Add a phone number"`; `Arenas.tsx:99,152` take `W.arenaEdit.indoor/outdoor`; then `merchantWeb.arenaForm` can go |
| 21 | Med | `merchantWeb.nav.feed` 2007 · `merchantWeb.feedDesk.title` 2101 · route title `apps/web/app/(merchant)/m/feed/page.tsx:4` | "Live Feed" | Sentence case for labels; the player tab is "Live" | "Live feed" |
| 22 | Med | `home.poster.bookedSupport` 84 (passed as `support` from `posters.tsx:304`) | "${when} at ${venue}. It's held for you" | "Held" is the ten-minute hold before paying; a booked slot is "locked in" (`payment.booked` 250). Brand: "Booked · Thursday, 7 pm, Pitch 2. See you there" | "${when} at ${venue}. See you there". (Owner, 19 Dec 08:50: posters carry no supporting text; if `support` never renders, delete the eight `*Support` lines instead) |
| 23 | Low | `empty.caughtUp` 322 · `merchant.alerts.empty` 841 · `emptyStates.caughtUp` 1553 · `merchantWeb.reviewsDesk.caughtUpTitle` 2096 | "You're all caught up." · "You're all caught up." · "You're all caught up" · "All caught up" | One thing, three spellings | "You're all caught up" (no stop; it is a title) on 841 and 2096; 322 is unused (§6) |
| 24 | Low | `tournaments.run.copied` 1341 · `referral.copied` 1776 vs `merchant.payLink.copied` 816 · `referral.owner.codeCopied` 1820 | "Copied" · "Copied" vs "Link copied" · "Code copied" | Toast should say what was copied, as the others do | "Link copied" · "Code copied" |
| 25 | Low | `merchantWeb.reviewsDesk.save` 2078 → `.updated` 2084 · `merchantWeb.analyticsDesk.export` 2409 → `.exported` 2410 · `merchant.addBooking.save` 796 → `.savedTitle` 798 · `merchantWeb.blockedDesk.blocked` vs `merchantWeb.bookings.blocked` | "Save reply" → "Reply updated" · "Export CSV" → "CSV downloaded" · "Save booking" → "Booked" · "${name} is blocked" vs "${name} blocked" | A button and its result use one verb ("Publish" → "Published") | "Reply saved" · "CSV exported" · "Booking saved" · "${name} blocked" |
| 26 | Low | `merchant.today.stats.payout` 696 · `merchant.earnings.pending` 826 · `merchantWeb.payouts.pending` 3201 · `merchantWeb.payouts.status.pending` 3208 | "Pending payout" · "Pending payout" · "Pending" · "Pending" | Brief: no "pending" on the owner side; the same screens already say "on its way" (829, `payouts.onTheWay`). A money state, not a review, so Low | "Payout on its way" · "Payout on its way" · "On its way" · "On its way" |
| 27 | Low | `merchant.tabs.alerts` 646 · `merchant.alerts.title` 840 vs `merchantWeb.shell.notifications` 2021 · `account.notifications` 1418 · `account.preferences` 1422 | "Alerts" (Dugout) vs "Notifications" (web, player) · "Alert preferences" next to "Notifications" on the player's Profile | Two words for one thing; the tab word is fine as a short tab | Keep "Alerts" as the Dugout tab; `account.preferences` → "Notification settings" |
| 28 | Low | `account.personal` 1431 | "Personal info" | "Info" is casual; the same screen family says "Your details" (483, 924) | "Your details" |
| 29 | Low | `core.terms.items[3].body` 483 | "We use your number to sign you in and your location to find games near you. We never sell them." | Stale since 14:54 (phone or email) and "sign in" (finding 12) | "We use your number or email to log you in, and your location to find games near you. We never sell them." |
| 30 | Low | `live.checking` 1401 | "Your post is being checked and will appear shortly." | Passive; the voice is verb first | "We're checking your post. It'll be up in a moment." |
| 31 | Low | `merchantWeb.settingsDesk.email.cancelled` 2583 | "Email called back" | Unclear idiom | "Email cancelled" |
| 32 | Low | `merchantWeb.policies.example` 3101 · `.exampleNone` 3109 | "A ${total} booking cancelled ${hours} hours before → player gets ${back} back" | An arrow glyph in prose and a missing article | "A ${total} booking, cancelled ${hours} hours before: ${back} back" · "…: nothing back" |
| 33 | Low | `share.sheet.noImage` 1843 | "Just made, so the link shows an ARENA card for now. Yours follows soon." | No subject; "Yours" is unclear | "New, so the link shows an ARENA card for now. Its own card follows soon." |
| 34 | Low | `merchantWeb.payouts.lines.tournament` 3211 | "Tournament refund recovery" | Finance jargon | "Tournament refunds taken back" |
| 35 | Low | `merchantWeb.arenaEdit.dropTypes` 2241 · JPEG vs JPG: `merchant.signup.photo.accepts` 911 · `merchantWeb.ownerStartDesk.steps.photo.line` 2806 · `.photo.accepts` 2866 · `.photo.wrongType` 2867 vs `arenaEdit.dropTypes` 2241 | "JPG, PNG or WebP · up to 10" · "JPEG or PNG" ×3, "Use a JPEG or PNG." vs "JPG…" | "Up to 10" what; two spellings of one format | "JPG, PNG or WebP · up to 10 photos" · "JPG" everywhere (the extension people see) |
| 36 | Low | `merchant.coach.cards[1].title` 651 | "Tap ＋ to log walk-ins and phone bookings" | Seven words; "log" is system talk | "Tap ＋ for walk-ins and phone bookings" |
| 37 | Low | `bookings.noPastBody` 1101 · `merchant.earnings.emptyBody` 837 · `emptyStates.payments.body` 1560 | "Games you've played show up here." · "Your first paid booking shows up here." · "Your first booking shows up here." | docs/07: an empty state invites an action | "Play a game and it shows up here." · "Share your arena link to get the first one." · "Book a slot and it shows up here." |
| 38 | Low | `merchant.verify.status.none.line` 864 vs `merchantWeb.badgeDesk.offer.need` 2374 | "It takes a few minutes." vs "It takes about two minutes." | One flow, two durations | "about two minutes" on both |
| 39 | Low | `merchant.signup.nin.helper` 901 vs `merchantWeb.badgeDesk.checkout.ninHelper` 2387 | "11 digits. Dial *346# to get yours." vs "11 digits, from your NIN slip or the NIMC app" | One field, two helpers | "11 digits. Dial *346# to get yours." on both |
| 40 | Low | `core.menu.lightLater` 505 · `account.lightLater` 1436 · `merchantWeb.shell.themeLight` 2025 | "Light comes later" · "Light is on its way. Dark for now." · "Light · later" | Three phrasings of one note | "Light comes later" on 1436; the web tag can stay |
| 41 | Low | `tournaments.create.heads` 1269 · `.createdHead` 1303 · `referral.player.headline` 1788 · `referral.owner.headline` 1804 · `share.*` headlines 1830+ · `merchantWeb.badgeDesk.head` 2343–2346 · `tournamentDesk.new.done.head` 2670 | Typed in CAPITALS ("WHO'S PLAYING", "IT'S LIVE") while the walkthrough and Home headlines are sentence case and the display style sets the case (comment at 1462) | Two conventions in one file; screen readers can spell out short all-caps words | Engineering note: type every headline in sentence case and let the display style capitalise, as the walkthrough does |
| 42 | Low | `home.poster.free` 89 | "Your court is free at ${time}" (display caps) | Seven words; headlines are six at most | "Court free at ${time}" |
| 43 | Low | `merchantWeb.settingsDesk.csv.problems.source` 2546 | "Source must be offline, walk_in or payment_link" | Raw values with underscores shown to an owner; they are what the CSV column must hold, so a note only | Keep; the template download carries the values |

Checked and kept, so nobody re-opens them:
- "Pull up!" in the two share texts (638 unused, 1867): docs/07 allows it for sharing only.
- "Under review" for a player's strike dispute (220, 276, 1116, 1123, 1171): ARENA does review disputes; the no-review rule is for owners.
- An owner approving teams in their own tournament ("Approve", "Approved", "Waiting", 2711–2717): kept by the 13:33 decision.
- "Publish arena" / "Publish tournament" ending on "${name} is live" / "IT'S LIVE": the result does not echo the verb, but the words are the owner's 13:33 rule ("live at once").
- `site.hero.title` (eight words) is a screen-reader-only `h1`, not a display headline.
- "Booking code" (`ticket.code`, `payment.code`): a booking reference, not a sign-in code.
- Times: every time on a screen is a `format` value; the literal times in copy are in the "7 pm" form ("6 am to 11 pm", "9:30 am", "after 7 pm"); "18:00" at 2542 is the CSV column spec.
- Buttons that speak as the user ("Text me a link", "Keep my booking", "See my bookings") against the app's "your": a consistent convention.
- The player's list is "Your games" under the Bookings tab: a booking is the ticket, a game is what you play.
- No "Scenario" wording reaches a user (the one mention, 2037, is a comment); no OTP, code or pending-approval line is left on the owner side; no American spellings; no "Please", "Oops", "Successfully", "Click" beyond finding 16.
- Lists use " · " throughout; the commas left are a11y strings (`home.tournamentCard`, `sponsored.a11y`, the `a11y.*` keys), where speech needs them, and date-time pairs, which the owner keeps.

## 2. Patch list (en.ts, apply as written)

Findings 1 and 2 (venue, merchant):
- `status.ask: "Ask the venue"` → `"Ask the arena"`
- `arena.verified: "Verified venue"` → `"Verified"`
- `checkIn.closedAt: "Check-in closed at ${at}. If you're here, ask the venue to confirm your arrival."` → `"Check-in closed at ${at}. If you're here, ask the arena to confirm you."`
- `cancel.ownerCancelled: "The venue cancelled. You'll get back every naira."` → `"The arena cancelled. You'll get back every naira."`
- `errors.blocked_by_arena: "This venue isn't taking bookings from you right now."` → `"This arena isn't taking bookings from you. Try another near you."`
- `errors.checkin_closed: "Check-in has closed. If you're here, ask the venue to confirm your arrival."` → `"Check-in has closed. If you're here, ask the arena to confirm you."`
- `core.explore.verifiedOnly: "Verified venues only"` → `"Verified arenas only"`
- `core.arena.cantBook: "You can't book this arena. Contact the venue."` → `"You can't book this arena. Call them instead."`
- `merchant.booking.payAtVenue: "${amount} at the venue"` → `"${amount} at the arena"`
- `merchant.signup.business.type: "Venue type"` → `"Type of place"`
- `radar.weak: "We can't get a good signal. Step outside or ask the venue to confirm you."` → `"We can't get a good signal. Step outside, or ask the arena to confirm you."`
- `radar.callVenue: "Call the venue"` → `"Call the arena"`
- `strike.noCheckIn: "Nobody checked in and the venue didn't confirm arrival."` → `"Nobody checked in and the arena didn't confirm you were there."`
- `strike.reasons[1]: "Venue cancelled"` → `"The arena cancelled"`
- `merchantWeb.settingsDesk.csv.paidNo: "At the venue"` → `"At the arena"`
- `merchantWeb.ownerStartDesk.business.errors.type: "Pick a venue type"` → `"Pick the type of place"`
- `merchantWeb.policies.venue.title: "Pay at venue"` → `"Pay at the arena"`
- `merchantWeb.policies.venue.line: "Players pay you at the pitch. Easier for walk-ins, more no-shows."` → `"Players pay you at the arena. Easier for walk-ins, more no-shows."`
- `merchantWeb.bookings.atVenue: "${amount} at the venue"` → `"${amount} at the arena"`
- `mode.merchant: "Merchant"` → `"Owner"`
- `mode.pill: "Merchant · ${arena}"` → `"Owner · ${arena}"`
- `core.menu.switchMerchant: "Switch to merchant mode"` → `"Switch to owner mode"`
- `merchant.signup.review.agree: "By finishing you agree to ARENA's merchant terms."` → `"By finishing you agree to ARENA's terms for owners."`
- `merchant.start.agree: "By continuing you agree to ARENA's merchant terms."` → `"By continuing you agree to ARENA's terms for owners."`
- `merchantWeb.ownerStartDesk.review.agree: "By finishing you agree to ARENA's merchant terms."` → `"By finishing you agree to ARENA's terms for owners."`

Findings 3 to 7:
- `merchantWeb.overview.evening: (name) => "Good evening, ${name}"` → `greeting: (hour, name) => "${en.home.greeting(hour)}, ${name}"` (Overview.tsx passes `inLagos(now).getUTCHours()`)
- `merchantWeb.ownerStartDesk.login.welcome: "Welcome back, ${name}"` → remove the key and the toast call in `Start.tsx:166` (keep `D.reset.saved`); fallback `"Logged in as ${name}"`
- `merchant.alerts.admin.body: "Payouts now land every Tuesday and Friday."` → `"Payouts land every Monday for the week before."`
- `source.offline: "Offline"` → `"By phone"`
- `merchantWeb.bookings.newOffline: "New offline booking"` → `"Add a booking"`
- `merchantWeb.bookings.offline.title: "Offline booking"` → `"Phone or walk-in booking"`
- `strike.removedLine: "We've removed this strike. Sorry for the trouble."` → `"We've removed this strike. It no longer counts."`

Findings 8 to 12:
- `merchantWeb.badgeDesk.line.active: "Players see the Verified mark on your arenas and tournaments."` → `"Players see the Verified label on your arenas and tournaments."`
- `merchantWeb.badgeDesk.line.expired: "It ended on ${on}. Players no longer see the Verified mark."` → `"It ended on ${on}. Players no longer see the Verified label."`
- `merchantWeb.badgeDesk.line.none: "Put the Verified mark on your arenas and tournaments."` → `"Put the Verified label on your arenas and tournaments."`
- `merchantWeb.badgeDesk.perks.mark: "Verified mark on ${arenas}" / "Verified mark on every arena"` → `"Verified label on ${arenas}" / "Verified label on every arena"`
- `merchantWeb.badgeDesk.perks.tournaments: "Verified mark on ${n} tournaments" / "Verified mark on your tournaments"` → `"Verified label on …"` (both branches)
- `merchantWeb.badgeDesk.autoOff: "Off. The mark comes off your arenas on ${on}."` → `"Off. The label comes off your arenas on ${on}."`
- `merchant.verify.badgeTitle: "The verification badge"` → `"The Verified badge"`
- `merchant.verify.getBadge: "Get the verification badge"` → `"Get the Verified badge"`
- `merchant.more.verification: "Verification"` → `"Verified badge"`
- `merchant.verify.title: "Verification"` → `"Verified badge"`
- `merchantWeb.arenaEdit.steps.review.title: "Review and publish"` → `"Check and publish"`
- `merchantWeb.arenaEdit.reviewEdit.title: "Review"` → `"Check"`
- `merchantWeb.arenaEdit.steps.rules.title: "Rules and policy"` → `"Rules"`
- `merchantWeb.ownerStartDesk.steps.review.title: "Review"` → `"Check"`
- `merchantWeb.ownerStartDesk.toReview: "Back to review"` → `"Back to Check"`
- `merchantWeb.tournamentDesk.new.steps.review: "Review"` → `"Check"`
- `merchantWeb.ownerStartDesk.review.offline: "You're offline. Reconnect to submit."` → `"You're offline. Reconnect to finish."`
- `core.menu.signIn: "Sign in"` → `"Log in"`
- `account.signedOut: "Sign in to see your games"` → `"Log in to see your games"`
- `merchantWeb.shell.signOut: "Sign out"` → `"Log out"`
- `merchantWeb.settingsDesk.tabs.security: "Sign-in"` → `"Logging in"`
- `merchantWeb.settingsDesk.security.title: "Sign-in"` → `"Logging in"`
- `merchantWeb.settingsDesk.security.signOut: "Sign out"` → `"Log out"`
- `merchantWeb.settingsDesk.security.signOutOthers: "Sign out all others"` → `"Log out all others"`
- `merchantWeb.settingsDesk.security.signedOut: "Signed out of ${name}"` → `"Logged out of ${name}"`
- `merchantWeb.settingsDesk.security.signedOutAll: "Signed out of ${plural(n, "device", "devices")}"` → `"Logged out of ${plural(n, "device", "devices")}"`

Findings 13 to 19:
- `merchant.chooser.allNote: "${plural(n, "pitch", "pitches")} side by side"` → `"${plural(n, "arena", "arenas")} side by side"`
- `merchant.inUse.arena: "Which pitch"` → `"Which arena"`
- `merchant.addBooking.arena: "Pitch"` → `"Arena"`
- `merchant.addBooking.priceHelper: "Pre-filled from the pitch. Change it if you agreed another."` → `"The arena's price. Change it if you agreed another."`
- `merchant.addBooking.notePlaceholder: "Anything the pitch should know"` → `"Anything your staff should know"`
- `merchant.addArena.payName.pay_at_venue: "At the pitch"` → `"At the arena"`
- `tournaments.create.decideLaterNote: "Pick a pitch before the first game"` → `"Pick an arena before the first game"`
- `merchantWeb.arenaEdit.paymentLine.pay_at_venue: "To you at the pitch"` → `"To you at the arena"`
- `merchant.addBooking.customer: "Customer name"` → `"Who's playing"`
- `tournament.status.open: "Registration open"` → `"Open to join"`
- `tournament.status.ongoing: "Ongoing"` → `"Live"`
- `tournaments.sections.open: "Registration open"` → `"Open to join"`
- `tournaments.closed: "Registration closed"` → `"Sign-ups closed"`
- `merchant.alerts.tournament.title: "New tournament registration"` → `"A team signed up"`
- `merchantWeb.availability.hint: "Drag on the grid to add open hours. Click a block to change it."` → `"Drag on the grid to add open hours. Pick a block to change it."`
- `share.invite.playerReward: "₦1,000 off your first game"` → `(reward: string) => "${reward} off your first game"` (callers pass `naira(programme.playerReward)`)
- `merchant.addArena.errors.price: "Set ₦1,000 or more"` → `(min: string) => "Set ${min} or more"`
- `merchantWeb.arenaEdit.errors.weekday: "Set a price of ₦1,000 or more"` → `(min: string) => "Set ${min} or more"`
- `merchantWeb.arenaEdit.errors.weekend: "Set a price of ₦1,000 or more"` → `(min: string) => "Set ${min} or more"`
- `merchantWeb.arenaEdit.leave.go: "Discard and leave"` → `"Discard changes"`
- `merchantWeb.arenaEdit.notFound.title: "This arena isn't here"` → `"We can't find that arena"`
- `merchantWeb.arenaEdit.notFound.body: "It may have been removed, or the link is old."` → `"It may have been removed."`
- `errors.not_found: "We can't find that any more."` → `"We can't find that any more. It may have been removed."`
- `errors.checkin_too_early: "Check-in isn't open yet."` → `"Check-in isn't open yet. It opens 15 minutes before kick-off."`
- `live.failed: "Your post didn't go up."` → `"Your post didn't go up. Try again."`
- `referral.errors.used: "That code has already been used."` → `"That code has already been used. Try another."`
- `tournaments.create.arenasFailed: "Couldn't load arenas"` → `"Couldn't load arenas. Try again."`

Findings 20 to 22:
- add `merchantWeb.bookings.offline.errors: { name: "Add the player's name", phone: "Add a phone number" }`; `Bookings.tsx:147–148` read them instead of `W.arenaForm.errors.*.replace(...)`
- `Arenas.tsx:99,152`: `W.arenaForm.indoor` / `W.arenaForm.outdoor` → `W.arenaEdit.indoor` / `W.arenaEdit.outdoor`
- `merchantWeb.nav.feed: "Live Feed"` → `"Live feed"`
- `merchantWeb.feedDesk.title: "Live Feed"` → `"Live feed"`
- `apps/web/app/(merchant)/m/feed/page.tsx:4 title: "Live Feed"` → `en.merchantWeb.nav.feed`
- `home.poster.bookedSupport: "${when} at ${venue}. It’s held for you"` → `"${when} at ${venue}. See you there"`

Findings 23 to 42 (Low):
- `merchant.alerts.empty: "You're all caught up."` → `"You're all caught up"`
- `merchantWeb.reviewsDesk.caughtUpTitle: "All caught up"` → `"You're all caught up"`
- `tournaments.run.copied: "Copied"` → `"Link copied"`
- `referral.copied: "Copied"` → `"Code copied"`
- `merchantWeb.reviewsDesk.updated: "Reply updated"` → `"Reply saved"`
- `merchantWeb.analyticsDesk.exported: "CSV downloaded"` → `"CSV exported"`
- `merchant.addBooking.savedTitle: "Booked"` → `"Booking saved"`
- `merchantWeb.blockedDesk.blocked: "${name} is blocked"` → `"${name} blocked"`
- `merchant.today.stats.payout: "Pending payout"` → `"Payout on its way"`
- `merchant.earnings.pending: "Pending payout"` → `"Payout on its way"`
- `merchantWeb.payouts.pending: "Pending"` → `"On its way"`
- `merchantWeb.payouts.status.pending: "Pending"` → `"On its way"`
- `account.preferences: "Alert preferences"` → `"Notification settings"`
- `account.personal: "Personal info"` → `"Your details"`
- `core.terms.items[3].body: "We use your number to sign you in and your location to find games near you. We never sell them."` → `"We use your number or email to log you in, and your location to find games near you. We never sell them."`
- `live.checking: "Your post is being checked and will appear shortly."` → `"We're checking your post. It'll be up in a moment."`
- `merchantWeb.settingsDesk.email.cancelled: "Email called back"` → `"Email cancelled"`
- `merchantWeb.policies.example: "A ${total} booking cancelled ${hours} hours before → player gets ${back} back"` → `"A ${total} booking, cancelled ${hours} hours before: ${back} back"`
- `merchantWeb.policies.exampleNone: "A ${total} booking cancelled ${hours} hours before → player gets nothing back"` → `"A ${total} booking, cancelled ${hours} hours before: nothing back"`
- `share.sheet.noImage: "Just made, so the link shows an ARENA card for now. Yours follows soon."` → `"New, so the link shows an ARENA card for now. Its own card follows soon."`
- `merchantWeb.payouts.lines.tournament: "Tournament refund recovery"` → `"Tournament refunds taken back"`
- `merchantWeb.arenaEdit.dropTypes: "JPG, PNG or WebP · up to 10"` → `"JPG, PNG or WebP · up to 10 photos"`
- `merchant.signup.photo.accepts: "JPEG or PNG"` → `"JPG or PNG"`
- `merchantWeb.ownerStartDesk.steps.photo.line: "JPEG or PNG"` → `"JPG or PNG"`
- `merchantWeb.ownerStartDesk.photo.accepts: "JPEG or PNG · up to 10 MB"` → `"JPG or PNG · up to 10 MB"`
- `merchantWeb.ownerStartDesk.photo.wrongType: "That's a ${kind} file. Use a JPEG or PNG."` → `"That's a ${kind} file. Use a JPG or PNG."`
- `merchant.coach.cards[1].title: "Tap ＋ to log walk-ins and phone bookings"` → `"Tap ＋ for walk-ins and phone bookings"`
- `bookings.noPastBody: "Games you've played show up here."` → `"Play a game and it shows up here."`
- `merchant.earnings.emptyBody: "Your first paid booking shows up here."` → `"Share your arena link to get the first one."`
- `emptyStates.payments.body: "Your first booking shows up here."` → `"Book a slot and it shows up here."`
- `merchant.verify.status.none.line: "Players trust verified arenas. It takes a few minutes."` → `"Players trust verified arenas. It takes about two minutes."`
- `merchantWeb.badgeDesk.checkout.ninHelper: "11 digits, from your NIN slip or the NIMC app"` → `"11 digits. Dial *346# to get yours."`
- `account.lightLater: "Light is on its way. Dark for now."` → `"Light comes later"`
- `home.poster.free: "Your court is free at ${time}"` → `"Court free at ${time}"`

Comments, not copy (fix when passing): the header comments of `merchantWeb.settingsDesk` ("Owners sign in with their phone and a code; there is no password") and `merchantWeb.ownerStartDesk` ("an account with a phone and a code") describe the pre-14:10 world. `docs/07` still lists "Ask the venue" and "6:45pm" times; the brand book (docs/15 §7) is the rule, so docs/07 wants the same two edits.

## 3. Phone and web, side by side

| Concept | Phone (`merchant.*`) | Web (`merchantWeb.*`) | Verdict |
|---|---|---|---|
| Today / Overview | Today · Needs you · "Nothing needs you right now." · Taken today · stat cards | Overview · Needs you · "Nothing needs you right now." · Bookings today · Fill rate | Consistent; only the greeting differs (finding 3) |
| Arrival, payment, release | They're here · Mark as paid · Release the arena · "${name} is in" · "${arena} released" | They're here · Mark as paid · Release the arena · "${name} is in" · "${arena} released" | Consistent. The booking sheet's "Confirm arrival" (`merchant.booking.confirmArrival`) is the same action as Today's "They're here"; docs/07 names it "They're here" |
| Pay at the arena | "${amount} at the venue" | "${amount} at the venue" (bookings) · "At the venue" (CSV) | Both wrong against the player's "Pay at the arena" (finding 1) |
| Add a booking | Add a booking · Pitch · Customer name · Save booking → Booked | New offline booking · Arena · Who's playing · Add booking → "Added ${name}'s booking" | Findings 6, 13, 14, 25 |
| Add arena | steps "The basics · Where it is · Photos · Hours and price · Rules · Check and publish" · Discard changes | "The basics · Where it is · Photos · Hours and price · Rules and policy · Review and publish" · Discard and leave | Findings 10, 18 |
| Verified badge | Verification · The verification badge · Verified label | Verified badge · Verified mark | Findings 8, 9 |
| Tournaments | Open · Few spots · Full · Live · Finished (badge); "Registration open" (status) | Draft · Published · Live · Finished · Cancelled; "sign-ups" | Finding 15 |
| Referrals | Refer an owner · BRING ANOTHER ARENA · "Copied" | Referrals · Copy code · "Code copied" · Share invite | Finding 24; otherwise one voice |
| Settings / More | More: Verification · Share your arena link · Web dashboard · Refer an owner · Show the tips again · Switch to player mode | Settings: Business · Contacts · Sign-in · CSV upload · Email players · Chat with ARENA | Different scopes by design; "Sign-in" → "Logging in" (finding 12) |
| Alerts | Alerts tab | Notifications | Finding 27, Low |
| Log in / out | Log in (auth) · Log out (player Profile) · "Sign in" (Menu row) | Log in (start) · Sign out (shell, settings) | Finding 12 |

## 4. Local model read (owner's rule: local models do what they can)

Method: `qwen2.5:14b` through the local Ollama server, the same call `scripts/ollama.sh` makes (`POST /api/generate`), with `num_ctx` raised to 12,288 so a 150-line chunk is never cut, temperature 0, 22 chunks of 150 numbered lines, each with the eight voice rules and the instruction to cite line and exact text. Runner: `/private/tmp/claude-501/s/605042529028/scratchpad/ollama/review.py`; raw answers in `results.json` beside it. About 90 to 145 seconds a chunk.

_Run in progress at the time of writing; this section is completed below when the run ends. Every claim is checked against the file before it counts._

## 5. Hardcoded strings (text written in components instead of en.ts)

Product screens (the lint rule in docs/07 should catch these):

| File:line | String | Proposed key |
|---|---|---|
| `apps/web/app/(merchant)/m/page.tsx:4` and 17 sibling `page.tsx` files (`arenas`, `arenas/new`, `arenas/[id]`, `availability`, `badge`, `blocked`, `bookings`, `feed`, `payouts`, `policies`, `referrals`, `reviews`, `settings`, `tournaments`, `tournaments/new`, `tournaments/[id]`, `analytics`) | `metadata.title`: "Overview", "Arenas", "New arena", "Edit arena", "Availability", "Verified badge", "Blocked players", "Bookings", "Live Feed", "Payouts", "Policies", "Referrals", "Reviews", "Settings", "Tournaments", "New tournament", "Tournament", "Analytics" | `en.merchantWeb.nav.*` for the 14 nav pages; `merchantWeb.arenaEdit.newTitle`, `merchantWeb.arenaEdit.editTitle`, `merchantWeb.tournamentDesk.new.title`, `merchantWeb.tournamentDesk.title` for the rest. "Live Feed" → "Live feed" on the way |
| `apps/web/app/(public)/page.tsx:15` | `title: "ARENA · Prototypes"` | `en.hub.pageTitle` |
| `apps/web/app/layout.tsx:13` | `title: "ARENA"` | `en.brand.name` |
| `apps/web/features/merchant/screens/Availability.tsx:249` | `placeholder="Maintenance"` | `merchantWeb.availability.block.labelPlaceholder` |
| `apps/web/features/merchant/screens/TournamentNew.tsx:351` | `placeholder="50,000"` | `merchantWeb.tournamentDesk.new.feePlaceholder` |
| `apps/web/features/merchant/screens/TournamentNew.tsx:365` | `placeholder="300,000"` | `merchantWeb.tournamentDesk.new.prizePlaceholder` |
| `apps/web/features/merchant/screens/Bookings.tsx:147–148` | `W.arenaForm.errors.name.replace("arena", "player")`, `W.arenaForm.errors.phone` | `merchantWeb.bookings.offline.errors.name` / `.phone` (finding 20) |
| `packages/ui-web/src/chrome.tsx:229` | `<kbd>esc</kbd>` | `merchantWeb.shell.escKey: "Esc"` (beside `searchKey: "⌘K"`) |
| `apps/mobile/src/features/walkthrough/Splash.tsx:80` | `accessibilityLabel="ARENA"` | `en.brand.name` |
| `apps/web/app/(admin)/admin/page.tsx:4–5` | "ARENA", "Admin" | `en.admin.title`, `en.admin.line` (the Phase 9 placeholder route) |
| `apps/mobile/src/features/shared/Placeholder.tsx:12` | "In the build." | Studio scaffold ("never ships" per its own comment); key as `common.inBuild` or leave |

Demo kits (lower priority: the design system's own demos, but Floodlight shows them):
- `apps/web/app/kitchen-sink/KitchenSink.tsx:48` `placeholder="Search arenas, bookings, actions"` → `merchantWeb.shell.search` (the product says "Search bookings, players and arenas"; the kit should show the product's words).
- `apps/web/app/kitchen-sink/Controls.tsx:46` and `apps/mobile/src/dev/KitchenSink.tsx:104` `placeholder="0803 123 4417"` → `merchantWeb.settingsDesk.contacts.phonePlaceholder` ("0803 123 4567"; two example numbers exist today).
- `apps/web/app/kitchen-sink/Controls.tsx:49` and `apps/mobile/src/dev/KitchenSink.tsx:106` `label="Venue"` → `merchant.addArena.venue`.
- `apps/web/app/design-system/Nav.tsx:48,50,59` aria-labels "Design system menu", "Floodlight, the ARENA design system", "Design system" → `hub.designSystem` ("Floodlight design system") plus two new keys.
- Counts of literals that remain in the kits (mostly the kits' own `Spec label=` annotations and documentation prose): `apps/web/app/kitchen-sink` 13 JSX texts + 102 attributes; `apps/mobile/src/dev` 42 + 145; `apps/web/app/design-system` 29 + 24 (team prose such as `page.tsx:92`, `PhoneApp.tsx:58`); `apps/web/app/studio` tiles 64 + 40 (the Phase 1 archive, not on the site).

No `Alert.alert`, `toast("…")`, `setError("…")` or `throw new Error("…")` string reaches a user: every toast call passes an `en.*` key (checked across `apps/mobile/src/features/**` and `apps/web/features/**`).

## 6. Dead copy (no component references; alias-aware search over `apps/`, `packages/`, `scripts/`)

Delete after the engineer confirms, so only one name survives for each thing:
- `merchantWeb.reviews` (3161–3174), `merchantWeb.feed` (3175–3184), `merchantWeb.blocked` (3185–3198), `merchantWeb.pricing` (3043–3058): superseded by `reviewsDesk`, `feedDesk`, `blockedDesk` and `arenaEdit`. `merchantWeb.arenaForm` (3007–3042) keeps four stray uses (finding 20), then goes.
- `merchantWeb.later` (2925–2928, "Coming in the next batch": studio wording) and its `ComingSoon` in `apps/web/features/merchant/shared.tsx:90`, which no page renders.
- `merchantWeb.payouts.empty` is used (`Payouts.tsx:51`); `emptyStates.payouts` (1559) is not: one of the two can go.
- The bare-text share messages the 14:36 rule replaced: `core.share.arena` (466), `core.menu.inviteMessage` (509), `core.confirmed.share` and `.shareTeam` (638–639), `merchant.today.shareMessage` (707), `progress.sheet.shareText`, `progress.card.shareText`, `referral.player.message`, `referral.owner.message`. (`tournaments.run.inviteMessage` is still the text beside the tournament card: keep.)
- `home.title` (43), `walkthrough.continuePhone` (1474), `merchant.modeSwitch` (934), `account.savedEmpty` (1448), `empty.caughtUp` (322).

## 7. Counts

- `en.ts`: 3,228 lines · 3,428 strings (2,799 quoted values, 629 template literals) · 362 component files searched.
- Findings: **43** rows · 7 High · 15 Medium · 21 Low · touching **126 lines of en.ts** (18 venue, 6 merchant, 9 log in/out, 9 pitch, 8 Verified, 6 review, 5 registration, 5 errors, 4 money, 4 JPEG, 4 pending, 4 caught up, the rest single lines).
- Patch list: **115** exact changes in §2 (113 in `en.ts`, 2 component lines in finding 20), plus the `feed/page.tsx` title.
- Hardcoded strings: **29** in product code (18 route titles, 3 placeholders, 1 `kbd`, 1 a11y label, 1 layout title, 1 hub title, 2 admin lines, 1 scaffold line, 1 `.replace()` on a copy string) · 355 in the demo kits and design-system pages (13 + 102, 42 + 145, 29 + 24) · 104 in the Phase 1 studio-tile archive.
- Dead copy: 5 whole blocks + 15 keys, about 100 strings.
- Checked and kept: 11 items listed under §1.
- Local model: see §4 (completed below).
