# ARENA website · content

Written 23 Dec 2026 for the website the owner asked for at 00:45 ("an official website ... loader screens ... pages for each user groups ... a menu page ... animated footer ... a help/guide page with guides categorized by user group"). This file and `packages/copy/src/site.ts` say the same thing: **`site.ts` is the string source the build reads; this file is the readable copy of it** (generated from it, then given its notes). Change a line in `site.ts` first, then here.

## How to read it

- **Headlines** are six words or fewer, no full stop. Shown here in capitals, the way display sets them; `site.ts` stores them in sentence case, as `en.ts` does, and the display style sets the capitals.
- **Lines** are one short line. **Items** are inline lists: show them with " · " between. **Cards** are a title and one line.
- **Screens** name the real prototype screen that illustrates a section. The phone app is served at `/phone/<route>`, the owner dashboard at `/m/<route>`, a shared page at `/s/<kind>/<id>`. Ids are the mock fixtures' (`arena_01`, `booking_hoops`, `t_1`, `ob_07`); a designer may swap any for another in the same state.
- Every "get the app" goes to the waitlist, `/coming-soon/`: the app isn't in the stores. Two labels are written for it: **Get the app** (nav, hero) and **Join the waitlist** (section ends). Both link to `/coming-soon/`.
- Privacy, Terms and some Help sections are text pages and name no screen.
- Voice: docs/15 §7 and docs/07. Players · court, pitch · book a slot · it's on · near you · 7 pm · ₦3,000 · 5-a-side · your team. Button names are `en.ts`'s own words, exactly.
- Nothing here states a fee, a price for owners, a date, a count of users or arenas, a testimonial, a partner or press. Two money figures are sourced and marked: the **₦1,000** player referral (HANDOFF.md, owner-confirmed 22 Dec 2026) and the owner referral **free month** (same line).

## Open flags (read these first)

| Flag | Where | What is needed |
|---|---|---|
| **LAWYER'S REVIEW** | `/website/privacy/` and `/website/terms/` | Plain facts from the product only. Not legal text. Both carry `legalReview: true`. |
| **Handles and numbers** | Menu socials, Help, About | No social handle exists in any source. The support WhatsApp number in the app is a placeholder (`2348012345600`). Neither is written here. |
| **Privacy details** | Privacy, "Your choices" | When the page was last updated, how a person asks for their data to be deleted, and how long it is kept: no source says. Marked "To confirm" on the page. |
| **Owners' terms** | Terms | The sign-up says "you agree to ARENA's terms for owners". That text isn't written anywhere. |

## Sitemap (the baseline, plus what was added)

| Page | URL | Sections |
|---|---|---|
| Home | `/website/` | 9 |
| Players | `/website/players/` | 12 |
| Arena owners | `/website/owners/` | 17 |
| Tournaments | `/website/tournaments/` | 9 |
| About | `/website/about/` | 7 |
| Help centre | `/website/help/` | 4 |
| Help guide (30) | `/website/help/<group>/<guide>/` | steps, tips, related |
| Privacy | `/website/privacy/` | 7 · needs a lawyer |
| Menu overlay · Footer · Loader · 404 | on every page | below |
| **Added:** Help group lists | `/website/help/players/` · `/website/help/owners/` | the guides of one group (the URL `/website/help/<group>/<guide>/` implies them) |
| **Added:** Terms | `/website/terms/` | 3 · needs a lawyer. The app's sign-up says "you agree to ARENA's terms", so the footer needs a page to point to |

## Global parts

### Loader

Three beats, then the page. Label for screen readers: "Loading ARENA". Between pages the short loader says **ARENA**.

1. `pin` — The Live Pin draws itself in chalk line. No words.
2. `words` — **Find · Book · Play · Share** — The four words land one at a time, Chalk on Black.
3. `on` — **It's on** — The dot lights Signal green, the loader lifts and the page rises.

### Full-screen menu (overlay on every page)

- Open: "Menu" · Close: "Close" · label "Site menu"
- Pages:
  - **Home** → `/website/` · Start here
  - **For players** → `/website/players/` · Find, book, play
  - **For arena owners** → `/website/owners/` · Fill your arena
  - **Tournaments** → `/website/tournaments/` · Join or start one
  - **About** → `/website/about/` · Why ARENA
  - **Help** → `/website/help/` · Guides for everyone
- Pick your side:
  - **I play** — Find a game near you → `/website/players/`
  - **I run an arena** — Fill your arena → `/website/owners/`
- Help: **Help centre** — Guides for players and arena owners → `/website/help/`
- Get the app: **Get the app** — Coming soon. Join the waitlist. → `/coming-soon/`
- Follow ARENA: Instagram · TikTok · X · WhatsApp (handles to come from the owner)
- Footnote: © 2026 ARENA · Lagos
- Screens: none. The menu is the site's own surface.

### Footer (with the big animated logo)

- Logo: **ARENA** (read as "ARENA, the home of local sport") · line: Find, book and play near you · Launching in Lagos
- Play: For players · Tournaments · Player help
- Run an arena: For arena owners · Owner help · List your arena
- ARENA: About · Help centre · Privacy · Terms
- Contact: Email us help@arena.ng · Back to top · © 2026 ARENA · Lagos
- Screens: none. The wordmark is the Live Pin's Sora ExtraBold lockup, drawn as outlines.

### 404

- Headline: **THAT PAGE IS OFFSIDE**
- Line: The link may be old or mistyped.
- Buttons: [Go to Home](/website/)  [Open the help centre](/website/help/)
- Screens: `/phone/+not-found` — The app's own not-found screen, for the same moment

## Home

URL `/website/` · SEO title: ARENA · The home of local sport in Lagos · Description: Find, book, play and share. Local sport near you, for players and arena owners in Lagos.

**1. hero**

- Headline: **THERE'S A GAME NEAR YOU**
- Line: Find, book, play and share. Starting in Lagos.
- Buttons: [Get the app](/coming-soon/)  [See how it works](#how)
- Screens:
  - `/phone/walkthrough` — The Find scene: a night map, pins dropping, live dots breathing
  - `/phone/home` — Home: the next-game card and the Live now shelf

**2. how**

- Headline: **FROM PHONE TO PITCH**
- Line: Everything a game needs.
- Cards:
  - **Find** — Every court near you, the live ones lit.
  - **Book** — Two taps. The price you see is what you pay.
  - **Play** — Check in and go live, from 5-a-side to a tournament.
  - **Share** — Post the score, then bring your team next time.
- Screens:
  - `/phone/explore` — Find: the map with live pins and a peek card
  - `/phone/arena/arena_01/times` — Book: the day strip and one lane of free slots
  - `/phone/booking/booking_hoops/check-in` — Play: the check-in radar closing on the arena
  - `/phone/live` — Share: a post from the pitch in the feed

**3. live**

- Headline: **GREEN MEANS IT'S ON**
- Line: Read any arena at a glance.
- Cards:
  - **Live** — People are playing now
  - **Available** — You can book a slot
  - **Booked** — Your slot is confirmed
  - **Full** — No slots left today
  - **Ask** — Check with the arena first
  - **Closed** — Closed today
- Screens:
  - `/phone/explore` — The map: the Live Pin with each status badge on its shoulder

**4. players**

- Headline: **PLAY TONIGHT, NEAR YOU**
- Line: A game tonight, not next week.
- Buttons: [For players](/website/players/)
- Screens:
  - `/phone/home` — Home: your next game, Free now and the Near you shelf

**5. owners**

- Headline: **FILL YOUR ARENA EVERY NIGHT**
- Line: Bookings, walk-ins and payouts in one place.
- Buttons: [For arena owners](/website/owners/)
- Screens:
  - `/m/` — Overview: today's lanes, one lane per arena, and Needs you

**6. tournaments**

- Headline: **JOIN OR START A TOURNAMENT**
- Line: From the office league to the school cup.
- Buttons: [See tournaments](/website/tournaments/)
- Screens:
  - `/phone/tournaments` — The Tournaments tab: Open to join, with spots left
  - `/phone/tournaments/t_1` — A bracket with your team stepped up

**7. sports**

- Headline: **WHATEVER YOU PLAY**
- Line: Find your sport on the map.
- Items: 5-a-side · Basketball · Tennis · Volleyball · Padel · Track · Swimming
- Screens:
  - `/phone/explore` — Filters: Sport, with the court-from-above icons

**8. money**

- Headline: **SEE WHAT YOU PAY**
- Line: The price and your refund, before you commit.
- Cards:
  - **Price first** — Slot price, service fee and total, before you pay.
  - **Refund first** — The exact naira back, before you cancel.
  - **Paystack** — Card, bank transfer or USSD.
- Screens:
  - `/phone/checkout` — Checkout: the price breakdown and What if I cancel?
  - `/phone/booking/booking_hoops/cancel` — Cancel: You paid, Arena price back, You'll get back

**9. cta**

- Headline: **TAP THE GREEN DOT**
- Line: Get the app and find a game near you.
- Buttons: [Join the waitlist](/coming-soon/)
- Note: Launching in Lagos
- Screens:
  - `/phone/walkthrough` — The Welcome: There's a game near you. It's on right now

## Players

URL `/website/players/` · SEO title: For players · ARENA · Description: Find a court near you, book a slot, check in and play. Book as yourself or as a team, and pay with Paystack.

**1. hero**

- Headline: **LIGHTS ON, PLAY TONIGHT**
- Line: Find a court, book a slot, check in and play.
- Buttons: [Get the app](/coming-soon/)
- Screens:
  - `/phone/home` — Home: your next game, then Live now and Near you

**2. find**

- Headline: **FIND A GAME NEAR YOU**
- Line: Every court near you, the live ones lit.
- Items: Map · List · Sport · Distance · Price · Amenities
- Screens:
  - `/phone/explore` — The map with live pins, the search box and Filters
  - `/phone/arena/arena_01` — An arena: photos, price per hour, what's here, reviews

**3. book**

- Headline: **BOOK IT IN SECONDS**
- Line: Two taps. The price you see is what you pay.
- Items: Pick a day · Pick a time · Pay
- Screens:
  - `/phone/arena/arena_01/times` — The day strip, the duration and one lane of free slots
  - `/phone/checkout` — Checkout with the 10-minute hold countdown

**4. pay**

- Headline: **PAY WITH PAYSTACK**
- Line: Card, bank transfer or USSD. You pay when you book.
- Screens:
  - `/phone/checkout` — Pay with Paystack: card, bank transfer or USSD

**5. checkIn**

- Headline: **CHECK IN AND IT'S ON**
- Line: Arrive, hold to check in, and the arena lights up.
- Items: Opens 15 min before · Within 200 m · Hold to check in
- Screens:
  - `/phone/booking/booking_hoops/check-in` — The radar: your distance from the arena pin, and Hold to check in

**6. team**

- Headline: **BOOK IT FOR YOUR TEAM**
- Line: Book as yourself or as a team. Share the slot on WhatsApp.
- Items: Just me · Your team
- Screens:
  - `/phone/checkout` — Booking for: Just me, or a team chip
  - `/phone/booked/booking_team` — A team booking: the Team row on the ticket

**7. cancel**

- Headline: **SEE YOUR REFUND FIRST**
- Line: The exact naira back, shown before you cancel.
- Items: Flexible · Moderate · Strict
- Screens:
  - `/phone/booking/booking_hoops/cancel` — You paid, Arena price back, Paystack fee, You'll get back

**8. progress**

- Headline: **EARN YOUR BADGES**
- Line: A score that only goes up, a trophy cabinet and a player card.
- Screens:
  - `/phone/trophies` — A new badge, then the trophy cabinet: earned and locked badges
  - `/phone/player-card` — The player card: rating, form and best awards

**9. tournaments**

- Headline: **JOIN OR START A TOURNAMENT**
- Line: From the office league to the school cup.
- Buttons: [See tournaments](/website/tournaments/)
- Screens:
  - `/phone/tournaments` — Open to join, with spots left and Start one

**10. invite**

- Headline: **BRING YOUR PEOPLE**
- Screens:
  - `/phone/invite` — Your code, Share your invite, and Invited · Played · Earned

**11. questions**

- Headline: **GOOD TO KNOW**
- Line: Short answers. The help centre has the rest.
- Cards:
  - **Do I need an account to look around?** — No. Continue as a guest to browse. You sign up when you book.
  - **How do I sign in?** — Google, Apple, a social account, or a phone number or email with a password. No codes.
  - **How do I pay?** — Online, when you book, through Paystack: card, bank transfer or USSD. Every arena works the same way.
  - **What if I miss check-in?** — Check-in closes 15 minutes after kick-off. Ask the arena to confirm you.
  - **What if the arena cancels?** — You get every naira back.
  - **What if I can't make it?** — Cancel in the app. The arena's refund rule says how much comes back.
- Buttons: [Player help](/website/help/players/)
- Screens:
  - `/phone/booking/booking_hoops/cancel` — Cancel: You paid, Arena price back, You'll get back

**12. cta**

- Headline: **TAP THE GREEN DOT**
- Line: Get the app and find a game near you.
- Buttons: [Join the waitlist](/coming-soon/)
- Note: Launching in Lagos
- Screens:
  - `/phone/home` — Home on a map-lit night: a Live pin and the next-game card

## Arena owners

URL `/website/owners/` · SEO title: For arena owners · ARENA · Description: List your arena, take bookings and walk-ins, send payment links and track every payout. Live as soon as you publish.

**1. hero**

- Headline: **GO LIVE, PAID DAILY**
- Line: Bookings, walk-ins and payouts in one place.
- Buttons: [List your arena](/coming-soon/)
- Screens:
  - `/m/` — Overview: Bookings today, Fill rate, today's lanes and Needs you

**2. fill**

- Headline: **FILL YOUR ARENAS**
- Line: Players near you see your free hours live.
- Screens:
  - `/phone/arena/arena_01` — Your arena as players see it
  - `/m/arenas` — Arenas: Active, In search and Fill rate

**3. live**

- Headline: **LIVE AS SOON AS YOU PUBLISH**
- Line: Add your arena in six steps. Nothing waits for review.
- Items: The basics · Where it is · Photos · Hours and price · Rules · Check and publish
- Screens:
  - `/phone/add-arena` — Add arena: the step bar and Publish arena

**4. verify**

- Headline: **VERIFY WITH YOUR NIN**
- Line: Checked with NIMC on the spot.
- Items: Account · Business · NIN · ID photo · Check
- Screens:
  - `/m/start` — List your arena: the NIN step, Checking with NIMC, then Matched

**5. today**

- Headline: **RUN THE DAY FROM YOUR PHONE**
- Line: Who's next, who's late, who's paid.
- Items: They're here · Release the arena · Call the player
- Screens:
  - `/phone/today` — Today: the lanes with the now line, and Needs you

**6. calendar**

- Headline: **EVERY BOOKING IN ONE CALENDAR**
- Line: Add a call or a walk-in in seconds.
- Items: Online · By phone · Walk-in · Payment link
- Screens:
  - `/m/bookings` — Bookings: the week view with sources and the booking drawer
  - `/phone/add-booking` — Add a booking: arena, hour, player, price

**7. links**

- Headline: **SEND A PAYMENT LINK**
- Line: Send a link on WhatsApp. They pay with Paystack.
- Screens:
  - `/phone/payment-link` — Send payment link: the WhatsApp message and Share on WhatsApp

**8. rules**

- Headline: **SET YOUR OWN RULES**
- Line: Players pay online when they book. You pick Flexible, Moderate or Strict.
- Items: Flexible · Moderate · Strict
- Screens:
  - `/m/policies` — Policies: the worked example in naira for each rule

**9. payouts**

- Headline: **EVERY NAIRA, TRACKED**
- Line: Held until the game is played. Paid to your bank every day.
- Screens:
  - `/m/payouts` — Payouts: Held, Next payout, History and the breakdown
  - `/phone/earnings` — Earnings: This week, Held, Next payout and the 7-day chart

**10. tournaments**

- Headline: **HOST A TOURNAMENT**
- Line: Publish at once. Teams sign up and pay.
- Items: Knockout · League · Groups, then knockout
- Screens:
  - `/m/tournaments/new` — New tournament: Basics, Format, Fee and prize, Bracket, Check

**11. reviews**

- Headline: **HEAR FROM YOUR PLAYERS**
- Line: Reply to reviews. Highlight the best post on your arena page.
- Screens:
  - `/m/reviews` — Reviews: ratings per arena and Needs reply
  - `/m/feed` — Live feed: posts tagged at your arenas, with Highlight

**12. numbers**

- Headline: **KNOW YOUR NUMBERS**
- Line: Fill rate, revenue and no-shows.
- Screens:
  - `/m/analytics` — Analytics: Fill rate by hour, Revenue, No-shows

**13. badge**

- Headline: **EARN THE VERIFIED LABEL**
- Line: Players trust verified arenas.
- Screens:
  - `/m/badge` — Verified badge: GET VERIFIED, and what you get

**14. refer**

- Headline: **BRING ANOTHER ARENA**
- Line: A free month for you when their first booking lands.
- Screens:
  - `/m/referrals` — Referrals: your code and Signed up · Live · First booking

**15. devices**

- Headline: **ONE ACCOUNT, TWO SCREENS**
- Line: Your phone for the day. Your laptop for the rest.
- Items: Today · Earnings · Alerts · Overview · Availability · Payouts
- Screens:
  - `/phone/more` — More: Web dashboard and Switch to player mode
  - `/m/` — The dashboard: Run the pitch, Grow and Account

**16. questions**

- Headline: **GOOD TO KNOW**
- Line: Short answers. The help centre has the rest.
- Cards:
  - **Does ARENA review my arena first?** — No. Publish it and it's live at once.
  - **What ID do I need?** — Your NIN, checked with NIMC on the spot, and a photo of your ID.
  - **I have three pitches. What do I do?** — List each as its own arena. They can share a venue name and address.
  - **Can I take phone bookings?** — Yes. Add a call or a walk-in in seconds, and send a payment link on WhatsApp.
  - **How do players pay?** — Online with Paystack, when they book. Every arena works the same way.
  - **What if I cancel on a player?** — They get a full refund and you pay the Paystack fee.
- Buttons: [Owner help](/website/help/owners/)
- Screens:
  - `/m/settings` — Settings: Business, Contacts and Chat with ARENA

**17. cta**

- Headline: **LIST YOUR ARENA**
- Line: Join the waitlist and tell us you run an arena.
- Buttons: [Join the waitlist](/coming-soon/)
- Note: Launching in Lagos
- Screens:
  - `/phone/become-a-merchant` — Fill your arenas: three benefits and What you need

## Tournaments

URL `/website/tournaments/` · SEO title: Tournaments · ARENA · Description: Join a tournament near you, or start your own for the office, your friends, a school or a college. League or knockout.

**1. hero**

- Headline: **LEAGUE OR KNOCKOUT, NEAR YOU**
- Line: Join a tournament, or start your own.
- Buttons: [Get the app](/coming-soon/)
- Screens:
  - `/phone/tournaments` — The Tournaments tab: Open to join, Happening now, Finished

**2. join**

- Headline: **JOIN IN A FEW TAPS**
- Line: Pick a tournament, add your team and pay with Paystack.
- Items: Team name · Captain · Pay
- Note: If the organiser cancels, you get a full refund.
- Screens:
  - `/phone/tournaments/t_2` — A tournament open to join: format, dates, entry fee and prize, then Join

**3. follow**

- Headline: **FOLLOW EVERY SCORE**
- Line: Every fixture, table and result.
- Items: Fixtures · Bracket · Standings · Results · Stats
- Screens:
  - `/phone/tournaments/t_1` — The bracket, with your team stepped up
  - `/phone/tournaments/t_1/stats` — Stats: top scorers, players and teams

**4. start**

- Headline: **START YOUR OWN**
- Line: For the office, your friends, a school or a college.
- Items: Workplace · Friends · School · College · Other
- Screens:
  - `/phone/tournaments` — The Tournaments tab, then Start one: Who's playing

**5. formats**

- Headline: **LEAGUE OR KNOCKOUT**
- Line: Pick how it's played. We make the fixtures.
- Cards:
  - **League** — Everyone plays everyone.
  - **Knockout** — Lose and you're out.
- Screens:
  - `/phone/tournaments/t_5` — A league: the standings table
  - `/phone/tournaments/t_1` — A knockout: the bracket

**6. host**

- Headline: **HOST ONE AT YOUR ARENA**
- Line: Publish at once. Teams sign up and pay in the app.
- Buttons: [For arena owners](/website/owners/)
- Screens:
  - `/m/tournaments/new` — New tournament: Fee and prize, then Publish tournament

**7. share**

- Headline: **SHARE THE BRACKET**
- Line: Results go out as a designed card, never a bare link.
- Screens:
  - `/s/results/t_5` — The shared results card and its public page

**8. accolades**

- Headline: **WIN THE ACCOLADES**
- Line: Earn them on the pitch. Share them anywhere.
- Items: Player of the match · Top scorer · Clean sheets · Champions
- Screens:
  - `/phone/trophies` — A new badge, then Accolades in the trophy cabinet

**9. cta**

- Headline: **GET IN THE GAME**
- Line: Join the waitlist and we'll tell you when tournaments open near you.
- Buttons: [Join the waitlist](/coming-soon/)
- Note: Launching in Lagos
- Screens:
  - `/phone/tournaments` — Tournaments near you

## About

URL `/website/about/` · SEO title: About · ARENA · Description: ARENA is the home of local sport, starting in Lagos. Our purpose: get more people playing.

**1. hero**

- Headline: **THE HOME OF LOCAL SPORT**
- Line: ARENA helps people in Lagos find a game, book a slot and play.
- Buttons: [Get the app](/coming-soon/)
- Screens:
  - `/phone/walkthrough` — The Welcome: There's a game near you

**2. purpose**

- Headline: **GET MORE PEOPLE PLAYING**
- Line: Every pitch and court near you, one tap from a game.
- Screens:
  - `/phone/explore` — The map: every arena near you, the live ones lit

**3. values**

- Headline: **THE RULES WE PLAY BY**
- Line: What ARENA runs on.
- Cards:
  - **No surprises** — The exact price and refund, before you pay.
  - **Paid online** — Every booking, through Paystack, when it's made.
  - **Held until played** — Owners are paid every day, after the game.
  - **Live at once** — What an owner adds goes live straight away.
  - **One clear action** — One main button on every screen.
  - **Fair by design** — Strikes and refunds show the evidence.

**4. lagos**

- Headline: **STARTING IN LAGOS**
- Line: Prices in naira. Payments with Paystack. Areas you know.
- Screens:
  - `/phone/explore` — Explore: arenas by area, with prices in naira

**5. fair**

- Headline: **HOW WE PLAY FAIR**
- Line: Clear money, and a fair deal for both sides.
- Cards:
  - **Price first** — The slot price, the service fee and the total, before you pay.
  - **Refund first** — The exact naira back, before you cancel.
  - **Fair to both sides** — Players can dispute a strike. Owners can block a player.
- Screens:
  - `/phone/checkout` — Checkout: the breakdown and the cancel policy
  - `/phone/strike/booking_noshow` — A strike, with Dispute this strike

**6. groups**

- Headline: **ONE APP, TWO SIDES**
- Line: Players find the game. Arena owners fill the pitch.
- Buttons: [For players](/website/players/)  [For arena owners](/website/owners/)
- Screens:
  - `/phone/home` — The player's Home
  - `/phone/today` — The owner's Today, in the Dugout chrome

**7. contact**

- Headline: **SAY HELLO**
- Line: Chat on WhatsApp or email help@arena.ng.
- Buttons: [Email us](mailto:help@arena.ng)  [Chat on WhatsApp](#whatsapp)
- Screens:
  - `/phone/profile` — Help & support: Chat on WhatsApp and Email us

**8. cta**

- Headline: **TAP THE GREEN DOT**
- Line: Get the app and find a game near you.
- Buttons: [Join the waitlist](/coming-soon/)
- Note: Launching in Lagos
- Screens:
  - `/phone/home` — Home with a Live pin

### Words for the four pages' parts (`site.pagesUi`, 23 Dec 2026)

- **Hero headlines** are drawn word by word around a live control; each page's `hero.headline` above is the h1 that says them for screen readers.
  - Players: LIGHTS · [Floodlights switch] · ON / PLAY · [the slot: 7 pm, then Booked, then It's on] · TONIGHT. Note: Flip it on, watch the lights. Pill: the player, Player · their area.
  - Arena owners: GO · [Live switch] · LIVE / PAID · [₦12,500] · DAILY. Note: Flip it on, open for bookings.
  - Tournaments: LEAGUE · [Knockout switch] · KNOCKOUT / NEAR YOU. Note: Flip it, pick a format.
  - About: THE HOME OF / LOCAL · [the Live Pin] · SPORT.
- **Stacking cards:** How it works · They stack as you scroll · "Step 1 of 4" (screen readers only).
- **Players:** If you cancel 6 hours before · The arena's rule · ₦1,000, Off their first game · ₦1,000, For you when they play it (the two figures replace the invite's old line, owner 10:46).
- **Arena owners:** If a player cancels 6 hours before · Your rule · Paid online · Held by ARENA · Game played · Paid to your bank · On your phone · On your laptop.
- **Tournaments:** Results · Champions.
- **About:** Copy · Copied · Email · WhatsApp, In the app, under Help & support · Based in, Lagos, Nigeria.
- **No lone short words** (owner, 10:43): in `site.ts`, every "a", "an", "the", "of", "to", "in", "or", "on", "at", "by", "as" and "no" on these four pages is tied to the next word with a no-break space (`\u00a0`), and each time or unit to its number (7 pm, 6 hours); this file shows plain spaces. Words the pages take from the app's own copy (the awards, the refund rule's line) are tied as they are drawn (`tie()` in `features/site/pages/parts.tsx`).
- **The core values** (owner, 10:47: "add core values to about us page") are built only from the brand book's voice, the strategy's principles and the locked decisions; nothing in them is a new claim.

## Help centre

URL `/website/help/` · SEO title: Help · ARENA · Description: Guides for every part of ARENA, for players and arena owners. Step by step, with the screens.

**1. hero**

- Headline: **HELP FOR EVERY GAME**
- Line: Guides for players and arena owners.
- Screens:
  - `/phone/profile` — Help & support in Profile, the app's own door to this centre

**2. groups**

- Headline: **PICK YOUR GUIDE**
- Line: Short steps, with the screen beside each one.
- Cards:
  - **Players** — Find, book, play and share.
  - **Arena owners** — Run your arenas, bookings and payouts.

**3. popular**

- Headline: **START HERE**
- Line: The guides people open first.

**4. talk**

- Headline: **TALK TO A PERSON**
- Line: Chat on WhatsApp or email us.
- Buttons: [Chat on WhatsApp](#whatsapp)  [Email us](mailto:help@arena.ng)
- Screens:
  - `/phone/profile` — Help & support: Chat on WhatsApp and Email us

- Search: placeholder "Search the guides" · no result: Nothing matches "xyz". Try another word.
- Start here guides: players/book-a-slot · players/pay-and-refunds · players/bookings-and-check-in · owners/getting-started · owners/add-an-arena · owners/payments-and-payouts

### Group pages (added)

- `/website/help/players/` — **Players** — Find, book, play and share. · 15 guides · screens: `/phone/home`
- `/website/help/owners/` — **Arena owners** — Run your arenas, bookings and payouts. · 15 guides · screens: `/phone/today`, `/m/`

### Words around a guide

Steps · Tips · Related guides · "On screen" · Step 2 of 5 · 5 steps · Next guide · Previous guide · STILL STUCK: Talk to a person. [Talk to us] · Open it in the app (a waitlist link until the app is in the stores)

**Added by the help build (23 Dec 2026), all in `site.ts`:** `help.search.clear` "Clear search" · `help.breadcrumb` "Breadcrumb" and "Help" · `help.guide.openScreen` "Open the screen" · `help.guide.newTab` "Opens in a new tab" · `help.guide.seoTitle` and `seoDescription` (a guide's page title is "<title> · Help · ARENA") · `help.groupInfo.<group>.seo` (Player help · ARENA, Owner help · ARENA) · `legal.draft` "A draft, waiting for a legal review" (the one line on Privacy and Terms) · `legal.contents` "On this page" · (07:43, for the guide cards) `help.topics.<group>.<slug>`, the label above each guide's title, a word or two in sentence case ("Booking", "Payouts", "Fair play") · `help.groupInfo.<group>.label` ("Player app", "Owner dashboard"). **Not drawn, on purpose:** "Open it in the app" (it would promise an app that is not in the stores, and each step opens the prototype), the WhatsApp button (no number in any source; it appears when `contact.whatsappNumber` is set), the "Short steps, with the screen beside each one" line under "Pick your guide" (the screens open in the prototype), and every "To confirm" and "To write" note.

## Guides · Players (15)

### Get started with ARENA

`/website/help/players/getting-started/` · Sign up, set your area and see games near you

1. Open the app. Watch the walkthrough, or tap Skip  
   Screen: `/phone/walkthrough` — The four scenes: Find, Book, Play, Share
2. Tap Sign up, or Continue as a guest to look around first  
   Screen: `/phone/walkthrough` — The Welcome: Sign up, Continue as a guest, I have an account
3. Pick Continue with Google or Apple, a social button, or Continue with phone or email  
   Screen: `/phone/sign-up` — The chooser: Google, Apple, the social row, then phone or email
4. Choose a password of at least 8 characters  
   Screen: `/phone/with-phone` — One field that switches between Phone and Email, and the password rule
5. Type your name, then tap Continue  
   Screen: `/phone/your-name` — What's your name, with the name filled in from Google or Apple
6. Tap Turn on location, or Choose my area instead  
   Screen: `/phone/location` — See games near you
7. Pick your sports, how you play and when, or tap Skip for now  
   Screen: `/phone/preferences` — What do you play: sports, style and times

Tips:
- There are no codes. You sign in with a password, or with Google, Apple or your social account.
- A guest can browse every arena. You sign up when you book.

Related: Find an arena · Your account

### Find an arena

`/website/help/players/find-an-arena/` · Search the map or the list and see who's playing now

1. Tap Explore, then switch between Map and List  
   Screen: `/phone/explore` — The map with live pins, and the list beside it
2. Tap a pin or a card to open the arena  
   Screen: `/phone/explore` — A pin's peek card with its status and price
3. Tap Filters to narrow by Sport · Distance · Price · Amenities, then tap Show  
   Screen: `/phone/explore` — The Filters sheet with the Show button
4. Sort by Nearest · Live now · Price · Rating  
   Screen: `/phone/explore` — The sort control on the list
5. Read the arena page: photos, price per hour, what's here, where it is and reviews  
   Screen: `/phone/arena/arena_01` — An arena page, top to bottom
6. Tap Save arena to keep it. Your saved arenas are in Profile  
   Screen: `/phone/saved` — Saved arenas, each with its live status

Tips:
- Green means people are playing now. Live now on Home shows those first.
- An arena marked Sponsored is a paid listing. It always says so.

Related: Book a slot · Post, review and the Live feed

### Book a slot

`/website/help/players/book-a-slot/` · Pick a time and pay with Paystack

1. Open an arena and tap See times  
   Screen: `/phone/arena/arena_01` — The arena page with See times at the bottom
2. Pick a day, then 1 hour, 90 min or 2 hours  
   Screen: `/phone/arena/arena_01/times` — The day strip and the duration
3. Tap a free hour, then tap Continue  
   Screen: `/phone/arena/arena_01/times` — One lane of Free, Taken and Live slots, and the bottom bar with the price
4. Under Booking for, pick Just me or one of your teams  
   Screen: `/phone/checkout` — Checkout with the 10-minute hold countdown
5. Check the total and the cancel policy. You see your refund before you pay  
   Screen: `/phone/checkout` — The price breakdown and What if I cancel?
6. Tap Pay with Paystack  
   Screen: `/phone/checkout` — Pay with Paystack: card, bank transfer or USSD
7. See You're booked, then tap Calendar to add it  
   Screen: `/phone/booked/booking_hoops` — The ticket with its booking code

Tips:
- The slot is held for you for 10 minutes while you pay. If the hold ends, tap Hold it again.
- Check-in opens 15 minutes before kick-off. Tap Check in when you arrive.

Related: Pay and refunds · Your bookings and check-in · Teams

### Pay and refunds

`/website/help/players/pay-and-refunds/` · Pay with Paystack and see your refund before you cancel

1. Read the slot price, service fee and total at checkout  
   Screen: `/phone/checkout` — The price breakdown
2. Tap Pay with Paystack and choose card, bank transfer or USSD  
   Screen: `/phone/checkout` — Pay with Paystack
3. To cancel, open the booking and tap Cancel booking  
   Screen: `/phone/booking/booking_hoops` — The ticket with Cancel booking
4. Check You paid, Arena price back, Paystack fee and You'll get back  
   Screen: `/phone/booking/booking_hoops/cancel` — The refund in naira
5. Pick a reason, then hold Hold to cancel  
   Screen: `/phone/booking/booking_hoops/cancel` — Why are you cancelling, and the hold button
6. Look for your refund on your card in 1 to 3 working days  
   Screen: `/phone/booking/booking_cancelled` — A cancelled booking with its refund line

Tips:
- Each arena sets Flexible, Moderate or Strict. Flexible is a full refund up to 2 hours before. Moderate is a full refund up to 24 hours before, then 50%. Strict is 50% back up to 48 hours before, then nothing.
- If the arena cancels, you get every naira back. A payment that lands after someone else took the slot is refunded for you.

Related: Book a slot · Your bookings and check-in · Strikes and disputes

### Your bookings and check-in

`/website/help/players/bookings-and-check-in/` · Find your ticket, check in on arrival and review after

1. Tap Bookings, then Upcoming or Past  
   Screen: `/phone/bookings` — Your games, with Upcoming and Past
2. Tap a booking to open its ticket and booking code  
   Screen: `/phone/booking/booking_hoops` — The ticket: date, time, arena, players, code, payment
3. Tap Directions to find the arena  
   Screen: `/phone/booking/booking_hoops` — Directions on the ticket
4. From 15 minutes before kick-off, tap Check in  
   Screen: `/phone/booking/booking_hoops/check-in` — The radar, Getting your location
5. Stand within 200 m of the arena, then hold Hold to check in  
   Screen: `/phone/booking/booking_hoops/check-in` — The ring closing in, then You're here
6. See You're live. The arena now shows Live  
   Screen: `/phone/booking/booking_hoops/check-in` — The live state
7. After the game, tap Write a review  
   Screen: `/phone/review/booking_played` — How was the arena: stars, tags, comment

Tips:
- Check-in closes 15 minutes after kick-off. If you're there and it closed, ask the arena to confirm you.
- Weak signal? Step outside, or tap Call the arena.

Related: Strikes and disputes · Post, review and the Live feed · Book a slot

### Strikes and disputes

`/website/help/players/strikes-and-disputes/` · What a strike is, and how to dispute one

1. See your strikes on Home: 1 of 2 strikes, and when it clears  
   Screen: `/phone/home` — The strikes tile
2. Open the strike from See strike, or from the booking  
   Screen: `/phone/strike/booking_noshow` — Strike 1 of 2 and what happened
3. Tap Dispute this strike  
   Screen: `/phone/strike/booking_noshow` — The dispute form
4. Pick a reason: I was there · The arena cancelled · Couldn't check in · Other  
   Screen: `/phone/strike/booking_noshow` — The reason chips
5. Tell us what happened. Add a photo if you can  
   Screen: `/phone/strike/booking_noshow` — Tell us what happened, Add a photo
6. Tap Send dispute. It shows Under review  
   Screen: `/phone/booking/booking_disputed` — A booking with Dispute under review
7. Read the answer: Strike removed, or The strike stands  
   Screen: `/phone/booking/booking_strike_removed` — A removed strike

Tips:
- A strike drops off after 30 days.

Related: Your bookings and check-in · Pay and refunds

### Teams

`/website/help/players/teams/` · Book for your team and bring them along

1. Tap Menu, then Your teams, to see your teams and their players  
   Screen: `/phone/profile` — Your teams, with a player count on each
2. At checkout, tap your team under Booking for  
   Screen: `/phone/checkout` — The Booking for chips: Just me and your teams
3. Pay as the booker. The team's name goes on the ticket  
   Screen: `/phone/booked/booking_team` — A team ticket with its Team row
4. Tap Share and send the slot to your team on WhatsApp  
   Screen: `/phone/booked/booking_team` — The share sheet with the designed booking card
5. To play a tournament as a team, add the team name and a captain when you join  
   Screen: `/phone/tournaments/t_1` — Join: team name and captain

Tips:
- The person who books pays and checks in.
- The arena sees the team's name too, so they know who's coming.

Related: Book a slot · Tournaments · Share from ARENA

### Tournaments

`/website/help/players/tournaments/` · Join a tournament and follow every game

1. Tap Tournaments and browse Open to join · Happening now · Finished  
   Screen: `/phone/tournaments` — The three sections with spots left
2. Tap a tournament to see its format, dates, fee, prize, arena and rules  
   Screen: `/phone/tournaments/t_1` — A tournament page
3. Tap Join with the fee, then add your team name and captain  
   Screen: `/phone/tournaments/t_1` — The join form
4. Pay with Paystack. You see You're in  
   Screen: `/phone/tournaments/t_1` — You're in as your team
5. Follow Fixtures · Bracket · Standings · Results · Stats  
   Screen: `/phone/tournaments/t_1/stats` — The tabs, with your team stepped up
6. Find the ones you joined under Your tournaments  
   Screen: `/phone/tournaments/mine` — Your tournaments, each with its next fixture

Tips:
- It's full? Tap Tell me if a spot opens.
- If the organiser cancels, you get a full refund.

Related: Start a mini tournament · Awards and your player card · Share from ARENA

### Start a mini tournament

`/website/help/players/mini-tournaments/` · Run a league or knockout for the office, friends or a school

1. On Tournaments, tap Start one  
   Screen: `/phone/tournaments` — The Start one pill beside the Tournaments headline
2. Pick who's playing and name it: Workplace · Friends · School · College · Other  
   Screen: `/phone/tournaments/new` — Step 1: Who's playing
3. Choose the sport, League or Knockout, and 3 to 16 teams  
   Screen: `/phone/tournaments/new` — Step 2: Pick the game, with the shape of the fixtures
4. Pick an arena, or Decide later, then the first game and kick-off  
   Screen: `/phone/tournaments/new` — Step 3: Where and when
5. Choose Invite only or Open to players nearby, and Free or Per team. Tap Create tournament  
   Screen: `/phone/tournaments/new` — Step 4: Who can join
6. Tap Copy link or Share on WhatsApp, then Add teams  
   Screen: `/phone/tournaments/new` — The created state: INVITE YOUR PEOPLE
7. With 3 teams or more, tap Start tournament. Tap Enter score after each game  
   Screen: `/phone/tournaments/<your tournament>` — The organiser's view: Teams, Next up, Enter score

Tips:
- Fixtures are made when you start. No new teams can join after that.
- Changed your mind? Tap Cancel tournament and every team gets its fee back.

Related: Tournaments · Share from ARENA · Awards and your player card

### Awards and your player card

`/website/help/players/awards-and-player-card/` · Earn points, collect badges and share your player card

1. Play, check in on time and review arenas to earn points  
   Screen: `/phone/home` — Your player score and level
2. Watch This week: Games · Hours · Friends, and your streak  
   Screen: `/phone/home` — The week's three rings and the streak
3. Open the trophy cabinet to see your badges and accolades  
   Screen: `/phone/trophies` — Earned and locked badges, and the monthly challenge
4. Tap a badge to see how to earn it  
   Screen: `/phone/trophies` — A badge sheet: how, progress, points
5. Open your player card, and tap it to flip  
   Screen: `/phone/player-card` — The front and the back of the card
6. Tap Share card to send it  
   Screen: `/phone/player-card` — Share card

Tips:
- Your score only goes up. Strikes never take points away.
- Your rating is your last 90 days: games, time keeping and results.

Related: Share from ARENA · Tournaments

### Post, review and the Live feed

`/website/help/players/live-feed/` · Post from the pitch and review after you play

1. Tap Live, then Near me · Following · Arena  
   Screen: `/phone/live` — The feed with its three filters
2. Tap a video to play it, and tap the heart to like  
   Screen: `/phone/live` — A post with Tap to play and the like count
3. Tap New post, then Camera or Gallery  
   Screen: `/phone/post/new` — New post: capture or pick
4. Add a caption and tag the arena  
   Screen: `/phone/post/new` — Caption and the Arena tag
5. Choose Share to, then tap Post  
   Screen: `/phone/post/new` — Feed, WhatsApp and Instagram, then We're checking your post
6. After you play, tap Write a review: stars, tags and a comment  
   Screen: `/phone/review/booking_played` — How was the arena

Tips:
- Posts are checked first, so yours may take a moment. Tap Report on any post that shouldn't be there.
- You can review an arena once you've played there.

Related: Share from ARENA · Your bookings and check-in

### Share from ARENA

`/website/help/players/sharing/` · Send arenas, games and awards as designed cards

1. Tap Share on an arena, a booking, a team, a tournament, a result or a badge  
   Screen: `/phone/booked/booking_hoops` — Share on the ticket
2. Tap Share, Copy link or Save image  
   Screen: `/phone/booked/booking_hoops` — The share sheet with the card preview
3. Pick WhatsApp or any app  
   Screen: `/phone/booked/booking_hoops` — Shared with its card
4. Your friend opens the link and sees the same card, with Open in ARENA  
   Screen: `/s/arena/arena_01` — The public page behind a shared link

Tips:
- Everything leaves ARENA as its designed card, never a bare link.
- Invites, your player card and payment links share the same way.

Related: Refer a friend · Awards and your player card

### Refer a friend

`/website/help/players/referrals/` · Share your code. You both get ₦1,000

1. Tap Menu, then Invite  
   Screen: `/phone/invite` — Your code and the invite card
2. Tap Share your invite  
   Screen: `/phone/invite` — Share your invite
3. Your friend signs up with your code and gets ₦1,000 off their first game  
   Screen: `/phone/invite` — Your invites: Waiting · Joined · Played
4. Get ₦1,000 credit when they play it. It comes off your next booking  
   Screen: `/phone/invite` — Invited · Played · Earned
5. Got a friend's code? Tap Got a code?, type it and tap Apply  
   Screen: `/phone/invite` — The Got a code? sheet

Tips:
- One code per new player.
- Waiting, Joined, Played: check where each invite is.

Related: Share from ARENA · Your account

### Notifications

`/website/help/players/notifications/` · See your alerts and choose which ones you get

1. Tap the bell on Home  
   Screen: `/phone/notifications` — Notifications, grouped Today and Earlier
2. Tap an alert to act: Check in · View refund · See strike · See fixture · Book  
   Screen: `/phone/notifications` — An alert with its action
3. Swipe an alert to clear it  
   Screen: `/phone/notifications` — Swipe to Clear
4. Tap the settings icon to open Notification settings  
   Screen: `/phone/profile` — The alert switches in Profile
5. Switch Bookings · Check-in reminders · Live near you · Tournaments · Offers on or off  
   Screen: `/phone/profile` — The five switches

Tips:
- Offers stay off until you switch them on.
- One alert per event. Nothing from 10 pm to 7 am, unless your game is within the hour.

Related: Your account · Your bookings and check-in

### Your account

`/website/help/players/your-account/` · Your details, your game and how you log in

1. Tap Menu, then View profile  
   Screen: `/phone/menu` — The Menu with your avatar and View profile
2. Tap Your details to see your name, phone and area  
   Screen: `/phone/profile` — Your details
3. Tap Your game to change your sports, how you play and when  
   Screen: `/phone/preferences` — Your game
4. Switch Data saver on for smaller photos and no video until you tap  
   Screen: `/phone/profile` — Appearance and Data saver
5. Open Payment history, Reviews written or Saved arenas  
   Screen: `/phone/saved` — Saved arenas
6. Tap Help & support to Chat on WhatsApp or Email us  
   Screen: `/phone/profile` — Help & support
7. Tap Log out when you're done  
   Screen: `/phone/profile` — Log out at the foot of Profile

Tips:
- Forgot your password? Tap Forgot password? and we text or email you a link. There are no codes.
- To change your number, message support.

Related: Get started with ARENA · Notifications

## Guides · Arena owners (15)

### Get started and verify with your NIN

`/website/help/owners/getting-started/` · Create your owner account and verify with your NIN

1. In the player app, tap Own a pitch? List it on ARENA, then tap Start  
   Screen: `/phone/become-a-merchant` — Fill your arenas: three benefits and What you need
2. Create your account with Google, Apple, a social account, or a phone number or email and a password  
   Screen: `/m/start` — Step 1: Account, the same chooser as players
3. Add your business: name, type, phone, email and address  
   Screen: `/phone/merchant-signup` — Your business
4. Type your 11-digit NIN. It's checked with NIMC on the spot  
   Screen: `/phone/merchant-signup` — Your NIN: Checking with NIMC, then Matched
5. Take a photo of your ID: fill the frame, good light, no glare  
   Screen: `/phone/merchant-signup` — Your ID photo, with the tips and Take photo
6. Check your details, then tap Finish  
   Screen: `/phone/merchant-signup` — Check your details, with the NIN masked
7. See You're verified, then tap Add your first arena  
   Screen: `/m/start` — Done: You're verified, Add your first arena

Tips:
- Don't know your NIN? Dial *346# to get it. No match? Check the digits, or use the NIN of the person named on the business.
- Not ready? Tap Save and finish later, and pick up where you left off.

Related: Add an arena · The Verified badge · The phone and the web dashboard

### Add an arena

`/website/help/owners/add-an-arena/` · Six steps from name to published

1. Tap More, then Your arenas, then Add arena  
   Screen: `/phone/my-arenas` — Your arenas, with Active and Hidden
2. Name it, like Pitch A. Pick the sport, surface and indoor or outdoor  
   Screen: `/phone/add-arena` — Step 1: The basics
3. Add the street address and area. Drag the pin to the entrance  
   Screen: `/phone/add-arena` — Step 2: Where it is, with the 200 m check-in ring
4. Add photos. The first one is the cover  
   Screen: `/phone/add-arena` — Step 3: Photos
5. Set your opening hours and your price per hour  
   Screen: `/phone/add-arena` — Step 4: Hours and price
6. Read what players pay and what you get, then choose your cancel policy  
   Screen: `/phone/add-arena` — Step 5: Rules, with a worked naira example
7. Check it, then tap Publish arena  
   Screen: `/phone/add-arena` — Step 6: Check and publish, then Players can find and book it now

Tips:
- Three pitches? Add three arenas. They can share a venue name and an address.
- Nothing waits for review: it's live as soon as you publish. Tap Save and finish later to keep a draft.

Related: Prices and hours · Payment and cancellation rules · Bookings and the calendar

### Prices and hours

`/website/help/owners/prices-and-hours/` · Set your price, your hours and the days you're closed

1. Open Arenas and tap Pricing & hours  
   Screen: `/m/arenas` — Arenas: Table or Cards, with Pricing & hours
2. Set your Weekdays and Weekends price per hour  
   Screen: `/m/arenas/arena_01` — Pricing & hours: Players see from ₦ per hour
3. Set when you open and close, and the Gap between bookings  
   Screen: `/m/arenas/arena_01` — Open hours and the buffer
4. Open Availability and drag on the week grid to add open hours  
   Screen: `/m/availability` — The week grid: Open, Blocked, One-off, Buffer
5. Add One-off changes or Blackout dates for days you're closed  
   Screen: `/m/availability` — One-off changes and Blackout dates
6. Tap Publish changes. Players see it within 2 minutes  
   Screen: `/m/availability` — Changes not published, and Publish changes

Tips:
- Taking bookings off hides the arena from search and stops new bookings. The ones you already have stay.
- Use Copy week to… or Apply to all arenas to set every pitch at once.

Related: Payment and cancellation rules · Add an arena

### Payment and cancellation rules

`/website/help/owners/rules/` · Choose how refunds work

1. Open Policies and pick the arena  
   Screen: `/m/policies` — Policies, with the arena picker
2. Under If a player cancels, pick Flexible, Moderate or Strict  
   Screen: `/m/policies` — The three cancellation presets
3. Read the worked example in naira  
   Screen: `/m/policies` — A booking cancelled 3 hours before, with what comes back
4. Tap Save policies  
   Screen: `/m/policies` — Policies saved. New bookings follow them
5. Check the Changes log to see who changed what  
   Screen: `/m/policies` — The change log

Tips:
- Changes apply to new bookings only.
- Every player pays online when they book, so you never chase cash, and a no-show still pays.

Related: Prices and hours · Payments, earnings and payouts · Bookings and the calendar

### Bookings and the calendar

`/website/help/owners/bookings-and-calendar/` · See every arena by the hour and handle what needs you

1. Open Today to see each arena as a lane, with a line for now  
   Screen: `/phone/today` — Today: the lanes and the now line
2. Check Needs you for late players  
   Screen: `/phone/today` — Needs you: Release Pitch A?
3. Tap They're here, or hold Release the arena when nobody checks in  
   Screen: `/phone/merchant-booking/ob_07` — A late booking with Confirm arrival and Hold to release the arena
4. On a laptop, open Bookings and switch between Day and Week  
   Screen: `/m/bookings` — The day lanes and the week view
5. Tap a booking to see the player, payment, You get and ARENA's fee  
   Screen: `/m/bookings` — The booking drawer with its timeline
6. To cancel, tap Cancel booking. The player gets a full refund  
   Screen: `/m/bookings` — Cancel this booking?

Tips:
- If you cancel, you pay the Paystack fee, and repeated cancellations lower your arena's search ranking.
- Tap Block player to stop someone booking your arenas. Undo it under Blocked players.

Related: Phone bookings and walk-ins · Payment and cancellation rules · Payments, earnings and payouts

### Phone bookings and walk-ins

`/website/help/owners/phone-bookings/` · Log calls and walk-ins, and send a payment link

1. On Today, tap Add, then Add a booking  
   Screen: `/phone/add-booking` — Add a booking: For phone bookings and regulars
2. Pick the arena and the hour. Add the player's name and phone  
   Screen: `/phone/add-booking` — Arena, Who's playing, Phone
3. Check the price, then tap Save booking  
   Screen: `/phone/add-booking` — Booking saved
4. To get paid by link, tap Send payment link  
   Screen: `/phone/payment-link` — Your WhatsApp message, previewed
5. Tap Share on WhatsApp, or Copy link  
   Screen: `/phone/payment-link` — Share on WhatsApp, Copy link, Other apps
6. Watch it go from Link sent · Awaiting payment to Paid  
   Screen: `/phone/merchant-booking/ob_11` — The timeline: Payment link sent, Paid by link
7. For a walk-in right now, tap Mark in use, pick the arena and how long  
   Screen: `/phone/today` — Mark in use: Which arena, For how long

Tips:
- A booking blocks the hour for online players straight away.
- Got a sheet of past phone bookings? On the web, open Settings, then CSV upload, and importing blocks the slots.

Related: Bookings and the calendar · Payments, earnings and payouts

### Payments, earnings and payouts

`/website/help/owners/payments-and-payouts/` · Track every naira, from booking to your bank

1. Open Earnings to see This week · Held · Next payout · Paid out  
   Screen: `/phone/earnings` — Earnings, with the 7-day chart
2. Check each transaction: what you get, and the fee  
   Screen: `/phone/earnings` — Transactions: to you, fee
3. On a laptop, open Payouts  
   Screen: `/m/payouts` — Held · Next payout · Paid this month
4. Under Payout account, add your bank, account number and name. Tap Save account  
   Screen: `/m/payouts` — Payout account
5. Open a payout to see its breakdown  
   Screen: `/m/payouts` — Bookings, ARENA's fee, Paystack fees, Refunds
6. Tap Download statement  
   Screen: `/m/payouts` — Download statement

Tips:
- ARENA holds each payment until the game is played, then pays you the next day. Payouts land every day.
- Every booking is paid online, so each payout matches your bookings.

Related: Payment and cancellation rules · Bookings and the calendar · Your numbers


### Tournaments

`/website/help/owners/tournaments/` · Create a tournament, publish it and run it

1. Open Tournaments and tap Create tournament  
   Screen: `/m/tournaments` — Tournaments: Current and Past
2. Name it, pick the arena and the dates  
   Screen: `/m/tournaments/new` — Step 1: Basics
3. Choose Knockout, League or Groups, then knockout. Set the teams and the rules  
   Screen: `/m/tournaments/new` — Step 2: Format, with the rules box
4. Set the entry fee per team and an optional prize  
   Screen: `/m/tournaments/new` — Step 3: Fee and prize, with what you get a team
5. Check it, then tap Publish tournament  
   Screen: `/m/tournaments/new` — IT'S LIVE: Teams can sign up and pay now
6. Tap Share, then manage Teams · Fixtures and results · Bracket · Announcements  
   Screen: `/m/tournaments/<id>` — The manage tabs

Tips:
- Teams can sign up and pay as soon as you publish. Nothing waits for review.
- If you cancel, every team gets a full refund. Tap Save draft to keep your place.

Related: Add an arena · The live feed and reviews

### The live feed and reviews

`/website/help/owners/live-feed-and-reviews/` · Highlight the best posts and reply to reviews

1. Open Live feed to see posts tagged at your arenas  
   Screen: `/m/feed` — Live feed: Posts, by arena
2. Tap Highlight to show a post first on your arena page  
   Screen: `/m/feed` — Highlighted: Shown first on your arena page
3. Tap Report post if one shouldn't be there, and pick a reason  
   Screen: `/m/feed` — Report this post
4. Open Reviews to see ratings for each arena  
   Screen: `/m/reviews` — Ratings and the review list
5. Filter by Needs reply, then tap Reply  
   Screen: `/m/reviews` — Needs reply and the reply box

Tips:
- A reported post stays up while ARENA looks, and its highlight comes off.
- Mentioned most shows what players keep saying, like Good lighting.

Related: Your numbers · The Verified badge

### Your numbers

`/website/help/owners/analytics/` · Read fill rate, revenue and no-shows

1. Open Analytics and pick 7, 30 or 90 days  
   Screen: `/m/analytics` — The period switch
2. Read Fill rate by hour to find your busiest and quietest hours  
   Screen: `/m/analytics` — The fill-rate grid and Busiest
3. Check Revenue against the period before  
   Screen: `/m/analytics` — Revenue by day
4. Check No-shows and the last 12 weeks  
   Screen: `/m/analytics` — No-shows trend
5. See where your bookings come from  
   Screen: `/m/analytics` — Online, by phone, walk-in, payment link
6. Tap Export CSV to take the numbers with you  
   Screen: `/m/analytics` — Export CSV

Tips:
- A stricter refund policy cuts no-shows. Try it under Policies.
- Switch to Table if you'd rather read numbers than charts.

Related: Payment and cancellation rules · Payments, earnings and payouts

### The Verified badge

`/website/help/owners/verified-badge/` · Put the Verified label on your arenas and tournaments

1. Open Verified badge  
   Screen: `/m/badge` — GET VERIFIED, with what you get
2. Read what you get: the Verified label on every arena and tournament  
   Screen: `/m/badge` — What you get
3. Tap Get verified and enter your NIN  
   Screen: `/m/badge` — Checkout: your NIN, 11 digits
4. Pay with Paystack  
   Screen: `/m/badge` — Pay and You're verified from today
5. Check VERIFIED TILL and the days left  
   Screen: `/m/badge` — The active state
6. Tap Renew with Paystack, or switch on Renew automatically  
   Screen: `/m/badge` — Renew automatically

Tips:
- The badge lasts 12 months from the day you start. If it lapses, the label comes off your arenas until you renew.
- Overview tells you before it runs out.

Related: Get started and verify with your NIN · The live feed and reviews

### The phone and the web dashboard

`/website/help/owners/phone-and-web/` · One account, and what each screen is best for

1. In the player app, tap Menu, then Switch to owner mode  
   Screen: `/phone/menu` — The Menu with Switch to owner mode
2. Use Today · Earnings · Alerts · More on your phone  
   Screen: `/phone/today` — Owner mode: the Dugout tabs
3. In More, tap Web dashboard  
   Screen: `/phone/more` — More: Web dashboard, Verified badge, Refer an owner
4. On a laptop, log in with the same phone or email and password  
   Screen: `/m/start` — Log in: Use the way you signed up
5. Use Run the pitch · Grow · Account in the side menu  
   Screen: `/m/` — The dashboard's side menu
6. Press ⌘K to search bookings, players and arenas  
   Screen: `/m/` — The search box
7. Tap Switch to player mode in More to go back  
   Screen: `/phone/more` — Switch to player mode

Tips:
- Your phone is for the day: who's next, check-ins and walk-ins. Your laptop is for setup, availability, payouts and numbers.
- Both show the same bookings, live.

Related: Get started and verify with your NIN · Bookings and the calendar

### Refer an owner

`/website/help/owners/referrals/` · Bring another arena and get a free month

1. In More, tap Refer an owner  
   Screen: `/phone/referrals` — Referrals: your code
2. Tap Share your invite and send it to another arena owner  
   Screen: `/phone/referrals` — Share your invite
3. They sign up with your code and pay no ARENA fee for their first month  
   Screen: `/m/referrals` — Their invite card
4. Track them: Signed up · Live · First booking  
   Screen: `/m/referrals` — The referred owners list
5. Get a free month when their first booking lands  
   Screen: `/m/referrals` — Your free month
6. Got a code? Tap Got a code? and enter it  
   Screen: `/m/referrals` — Got a code?

Tips:
- One code per new owner.
- A code is your business's first word in capitals, then three digits.

Related: Get started and verify with your NIN · The phone and the web dashboard

### Notifications

`/website/help/owners/notifications/` · Know who booked, who's late and who paid

1. Tap the Alerts tab  
   Screen: `/phone/alerts` — Alerts: new bookings, cancellations, links paid
2. Tap an alert to open the booking  
   Screen: `/phone/merchant-booking/ob_07` — The booking behind the alert
3. On a late player, tap Release or They're here  
   Screen: `/phone/alerts` — Release Pitch A? with its two buttons
4. On a cancellation, check the exact refund  
   Screen: `/phone/alerts` — A cancellation: the hour is free again
5. On the web, tap the bell  
   Screen: `/m/` — The notifications bell

Tips:
- You get an alert for a new booking, a cancellation, a late player, a payment link paid, a tournament sign-up, a review and a payout.
- One alert per event. Nothing from 10 pm to 7 am, unless a game starts within the hour.

Related: Bookings and the calendar · Payments, earnings and payouts

### Your account

`/website/help/owners/your-account/` · Your business, contacts and how you log in

1. On a laptop, open Settings  
   Screen: `/m/settings` — Settings: Business, Contacts, Logging in
2. Under Business, update the name and address, then tap Save changes  
   Screen: `/m/settings` — Business
3. Under Contacts, tap Add contact for the people ARENA calls: Owner · Manager · Pitch staff  
   Screen: `/m/settings` — Contacts
4. Under Logging in, change your password, or tap Log out all others  
   Screen: `/m/settings` — Logging in: devices signed in
5. Under Email players, write to past players who said yes to emails  
   Screen: `/m/settings` — Email players: one email a week
6. Tap Chat with ARENA when you need us  
   Screen: `/m/settings` — Chat with ARENA

Tips:
- Forgot your password? We text or email you a link. There are no codes.
- Switch to player mode any time. Your player account stays as you left it.

Related: The phone and the web dashboard · Get started and verify with your NIN

## What changed against the starting guide list

| Starting list | Written as | Why |
|---|---|---|
| Players: tournaments and mini tournaments | Two guides: **Tournaments** and **Start a mini tournament** | Joining and running one are different jobs with different screens. |
| Owners: bookings, the calendar and offline bookings | Two guides: **Bookings and the calendar** and **Phone bookings and walk-ins** | Same reason. Payment links sit with phone bookings. |
| Owners: the community feed | **The live feed and reviews** | The product calls it Live feed; Reviews sit beside it in the same group of the dashboard. |
| Players: teams | **Teams**, covering only what exists | The app has no screen to create or edit a team. It has the Menu's Your teams row, the Booking for chips, the team ticket and joining a tournament as a team. |
| (added) Players | **Strikes and disputes** · **Post, review and the Live feed** | Both are real screens that players hit and no list item covered. |
| (added) Owners | **Payment and cancellation rules** · **Your numbers** · **The Verified badge** | Policies, Analytics and the badge each have their own dashboard page. |
| Dropped | none | Every item on the list exists in the product. |

15 player guides, 15 owner guides.

## Where the claims come from

| Claim | Source |
|---|---|
| One arena is one bookable unit; three pitches are three arenas | docs/14, CLAUDE.md, `en.addArena.venueHelper` |
| Paystack is the only online payment; card, bank transfer or USSD | CLAUDE.md; `en.core.checkout.paystackWays` |
| Every booking is paid online, at every arena (owner, 23 Dec 2026) | HANDOFF.md; docs/00 |
| Sign-in: Google, Apple, the social row, then phone or email and a password; no codes | `en.signIn`, `en.auth`; HANDOFF.md (22 Dec) |
| A guest browses and signs up when they book | `en.walkthrough.guest` and its comment |
| NIN is 11 digits, checked with NIMC on the spot; "Dial *346#" | `en.merchant.signup.nin`; CLAUDE.md |
| Nothing an owner creates waits for review; an arena is live when published; a tournament publishes at once | CLAUDE.md (owner, 22 Dec 13:33); `en.merchant.addArena.liveNote`; `en.merchantWeb.tournamentDesk.new.done` |
| Slot held 10 minutes at checkout | docs/00 booking state machine |
| Check-in from 15 min before to 15 min after kick-off, within 200 m | docs/00; `en.errors.checkin_*`; `en.merchant.addArena.pinRadius` |
| Flexible, Moderate, Strict refund rules | docs/00; `en.policy` |
| Refund shown in exact naira before you cancel; arrives in 1 to 3 working days | docs/00; `en.cancelFlow.refundLine` |
| Owner cancels: full refund, and the owner pays the Paystack fee; repeated cancellations lower search ranking | docs/00; `en.merchant.booking.cancelWarn` |
| A payment that lands after the slot was taken is refunded | docs/00; `en.payment.lateRefund` |
| A prepaid no-show gets no refund and no strike; there is no "pay online for 60 days" rule (owner, 23 Dec 2026) | docs/00 |
| Release prompt 15 min after start with no check-in | docs/00; `en.owner.releaseTitle` |
| Mini tournaments: 3 to 16 teams, League or Knockout, invite link, 3 teams to start, fixtures made at start | docs/screens/player.md P28 and P29; `en.tournaments.create`, `.run` |
| Owner tournaments: Knockout, League, Groups then knockout; Publish tournament; "Teams can sign up and pay now" | `en.merchantWeb.tournamentDesk` |
| Player score only goes up; levels; This week rings; trophy cabinet; player card rating over 90 days | `en.progress`, `en.playerCard` |
| ₦1,000 off a friend's first game; ₦1,000 credit for you when they play it; comes off your next booking; one code per new account | HANDOFF.md, Referrals (owner-confirmed 22 Dec); `en.share.invite.playerReward` |
| Owner referral: no ARENA fee for the new owner's first month; a free month for the referrer on their first booking | HANDOFF.md, Referrals; `en.share.invite.ownerReward` |
| Pay-at-the-arena bookings carry no ARENA fee; payment-link bookings do | `en.merchant.addArena.venueEx`; `en.merchant.payLink.commission` |
| Sponsored listings are always labelled | docs/screens/sponsored.md §4; `en.sponsored` |
| Seven sports: 5-a-side, Basketball, Tennis, Volleyball, Padel, Track, Swimming | `en.sport` |
| Posts are checked before they show; reporting a post leaves it up while ARENA looks | `en.live.checking`; `en.merchantWeb.feedDesk.reportStays` |
| One alert per event; nothing 10 pm to 7 am unless a game is within the hour | `en.pushPage` notes (the push prototype's rule) |
| Terms (four lines) | `en.core.terms`, copied |
| We never sell your number, email or location | `en.core.terms` ("We never sell them") |
| help@arena.ng; Chat on WhatsApp | `en.core.help` |
| Sports from above: icon sets, the Live Pin's six statuses | docs/00; docs/15 |

## Claims I could not verify

- **The experiment site** (https://arena-theta-plum.vercel.app) did not load: two tries timed out, one inside the sandbox and one outside it. Its copy was not read, and none of its story is used. The story here comes from the brand book's line, purpose and four pillars (`en.brand`, `en.pillars`) and from `en.site`, the earlier website copy.
- **Teams.** No screen creates, renames or leaves a team, so no guide says how to make one. "The person who books pays and checks in" is the studio's assumption (docs/DECISIONS.md, 19 Dec 2026), and how a team splits the cost is still open.
- **Verification.** CLAUDE.md says "NIN only". The sign-up on the phone and the web still asks for an ID photo after the NIN, so the guide follows the screens. The product also says "You're verified. Players now see the Verified label" after sign-up, and sells the Verified badge yearly through Paystack: the guide follows the badge screens. These two don't agree. No price is stated anywhere in this copy.
- **Payouts** "every Monday for the week before" is a studio default: marked in the owners guide and left off the Owners page.
- **Quiet hours** (10 pm to 7 am) come from the push prototype's own note, not from a backend rule.
- **Response times.** `en.ts` says support "replies in minutes" and chat "usually answers within an hour · 8 am to 10 pm". Neither is written here.
- **Social handles, the support WhatsApp number and whether help@arena.ng is live.** None is in a source worth trusting.
- **Privacy:** last-updated date, data deletion, how long data is kept.
- **The waitlist.** `en.comingSoon` still asks for a phone number; the brief asks for an email. The agent building the coming-soon page owns those words, so they are not in this file.

## Questions for the owner

1. Payouts "every Monday for the week before": confirmed, or still a default?
2. Does the Verified label come with the NIN check at sign-up, or only with the yearly badge? And does sign-up still need an ID photo?
3. Can a player create and edit a team? Who pays when a team books?
4. Social handles, the support WhatsApp number, and is help@arena.ng a real inbox?
5. Privacy and terms: who reviews them, how a person deletes their data, and the owners' terms.
6. Two added pages (the Terms page and the help group lists): keep them?
7. May the public site say "₦1,000" for the referral reward? (The Players page does.)
8. Button label: "Get the app" in the nav and hero, "Join the waitlist" at section ends. One word for both?

## How it was made

Written against the sources above on 23 Dec 2026. The local models (qwen2.5:14b through `scripts/ollama.sh`) were tried for first drafts of the guides; their drafts were too thin and in places wrong (a button that doesn't exist, a step that skips one), so every guide was written from the product's own strings instead. The local model was kept for the proofreading pass at the end. Checks run: the copy package's tests and typecheck; a script over every string in `site.ts` (no exclamation marks, dashes, emoji, curly quotes or double spaces; headlines six words or fewer, no full stop; each guide 3 to 7 steps and 1 or 2 tips; related slugs exist); and a script that looks up every button name used in a step in `en.ts`.
