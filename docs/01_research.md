# 01 · Research: context, audit, competitive teardown, insights

> Desk research done by the studio before design. Claude Code: extend this file with what you learn from the visual references (see `references/`). Don't delete findings; add to them.

## 1. Context: who and where

**Market facts (checked Dec 2026)**
- **Phones.** Nigeria is overwhelmingly Android: StatCounter puts it at about 82–87% of mobile OS share through mid to late 2026, with iOS around 13–18%. → **Design and test Android-first.** Budget Android phones (2–4 GB RAM, mid-range GPU) are the performance floor, not an edge case.
- **Data.** People pay for every megabyte. The NCC's Q1 2026 figures work out to roughly ₦800 per GB on average, and buyers of daily plans pay 3–5× more per MB. → Images load small first (blurhash/thumbhash → small → full on tap). No autoplay on cellular. Offline cache for bookings and tickets.
- **Network.** 4G is now dominant, but coverage still varies. → Optimistic UI where it's safe, clear offline banners, and retry everywhere.
- **Sharing runs on WhatsApp.** Owners take bookings over WhatsApp and phone. → Payment links and tournament pages must preview well in WhatsApp (OG image 1200×630, short title, price and date in the image).
- **Lagos geography.** 2 km can mean 40 minutes in traffic. The PRD asks for km. We show km and propose an optional travel-time estimate (see open questions). Neighbourhoods matter more than street addresses: use "Ikeja · 2.1 km".
- **Outdoors.** Players check the app courtside in harsh sun and at night under floodlights. → Strong contrast and big type for anything glanced at (time, court, status). Both themes must be usable outdoors.

## 2. Personas (prototype mock data uses these)

| Persona | Snapshot | Job to be done | Design implication |
|---|---|---|---|
| **Tunde, 26** | Organises Thursday 5-a-side for 10 colleagues in Ikeja. Tecno phone, daily data. | "Lock a pitch for 7pm and get the boys to pay their share before I'm out of pocket." | Fast rebook, share booking to WhatsApp, clear pay-at-venue vs prepay |
| **Ada, 31** | New to padel, Lekki, iPhone. Cautious with money. | "Find a decent court near me this Saturday and know exactly what I'll pay and what happens if I cancel." | The price breakdown and policy line up front. Trust signals (verified, reviews, photos) |
| **Mr. Okafor, 48** | Owns "Legends Court", 3 five-a-side pitches in Surulere. Lives on WhatsApp. Cash-heavy. | "See who's coming today, log the guys who called me, and stop losing pitches to no-shows." | Merchant Today view, quick add, release court, payment link, big obvious buttons |
| **Kemi, 29** | ARENA ops. Clears approvals and disputes all day. | "Clear the queue fast without making wrong calls." | Dense tables, keyboard shortcuts, the evidence (logs) next to the decision |

## 3. Audit of the old Figma UI ("Arena" file)

What exists: flash screens and onboarding, registration (many steps), Home, a hamburger menu, Arena Details (long scroll), Book Arena (bottom sheet), Tournaments (active, pending, previous), Tournament Details, Bookings, Personal Info, Booking History, Account Settings, and some owner screens (Edit Arena Details, Business Info).

**Keep**
- Dark, photographic, sporty mood. Expanded display type for titles. Green = go.
- Arena card with photo, rating, distance and status.

**Fix**
| Issue | Why it matters | Fix in the new design |
|---|---|---|
| Neon #0F0-style green everywhere, plus a navy-purple base | The logo book retired it. It reads as generic "gaming" | Green and black palette; Live green is used sparingly |
| "NGN 100,000.00 per game/arena usage" | Breaks the copy rules (₦, no kobo); price unit unclear | "₦12,500 /hr · Court 2" |
| Amenities shown as a long "Available, Available…" list | Wasted scroll; no information in it | Icon grid of what's there, plus a "Not available" row collapsed |
| Expanded display font on menu items and body copy | Hard to read; shouts | Expanded only for display and numbers; normal width for UI text |
| Hamburger menu for core destinations | Hides key areas; bad one-thumb reach | Bottom tab bar (5) + avatar for profile |
| Home = feed of huge arena cards only | No "what's next for me" (upcoming booking, check-in) | Home leads with *your next game*, then live now, then nearby |
| No courts (arena = 1 resource) | Broke the v1.1 data model at the time. On 18 Dec 2026 the owner decided the arena is the bookable unit (`docs/14`), so this now stands | Time picker per arena; sibling arenas listed at the venue |
| No states (empty, error, offline) | The PRD requires them | Every screen has a state matrix |
| Status: 🟢🟡🔴 emoji | Colour-only, and red overused | The six-status system with symbols |
| Indoor/Outdoor as the top-level tab | A weak primary split | Sport chips + filters; indoor/outdoor becomes a filter |
| Long registration (many screens) | Drop-off | Phone first + OTP; name after; email optional |

## 4. Competitive and analogous teardown

Benchmarks: what to **take** and what to **avoid**.

| Product | Take | Avoid |
|---|---|---|
| **Playtomic** (court booking) | Club → court → time model; "open matches"; split payment idea | Its own reviews complain of booking flows that feel confusing, cancellation terms worded two different ways on the same booking, and social clutter crowding out booking. **Lesson: one policy line, booking first, feed second.** |
| **Airbnb** | Trust stack on detail pages (photos → host → reviews → policy); a clear price breakdown before pay | Long scroll with no anchor CTA |
| **Uber / Bolt** | Map-first, one primary action, live state on a map, bottom sheet over map | Surge-like dark patterns |
| **Apple Fitness / Activity** | Rings as progress; restraint; numbers as heroes | — |
| **Fotmob / OneFootball** | Live score density, fixture lists, brackets that read well on mobile, live pulse | Ad clutter |
| **Strava** | Sport-native feed; one activity card format | Endless social features |
| **Linear / Superhuman** (for admin) | Keyboard-first, J/K navigation, command palette, speed | — |
| **Stripe Dashboard** (merchant web) | Money clarity, payouts table, calm density | — |
| **Paystack checkout** | Familiar local trust in the pay step | Don't rebuild Paystack's own UI; hand off to it cleanly and show our breakdown before |
| **Apple Wallet passes** | The confirmed booking as a "ticket" you can pull up offline | — |

## 5. Visual research (direction inputs)

**Brand inputs (fixed):** black #0A0B0A, dark green #0F3B2B, pitch green #1F9D63, live green #22E27A, chalk #F3F1EA, mint #DDEFE4. Six statuses with symbols. A rounded-stroke icon set (32 icons). Sports are drawn as **courts seen from above**.

**Visual territory we're designing in: "Floodlight"** (see `02_strategy.md`)
- Night stadium photography: black grounds and lit grass. Chalk lines painted on courts. Scoreboard numerals. Matchday tickets. Top-down court geometry.
- Typographic voice: wide, heavy, poster-like headlines (now Sora ExtraBold in capitals, which matches the Match Day direction) against calm, readable UI text.

**Visual references from the client:** pending. They go in `references/inbox/`. Claude Code runs the intake protocol in `references/README.md` and writes `references/SYNTHESIS.md` **before** Phase 1.

## 6. Key insights → design moves

1. **"Live" is the product.** No competitor shows who is playing *right now*. → Live green is reserved and precious: a pulsing floodlight dot on the map, arena cards, the court lane and the owner's Today view. Because green is scarce, it stands out.
2. **Trust beats choice at checkout.** Players fear hidden fees and unclear refunds. → One price breakdown component, used identically everywhere. The refund amount is always in naira. The policy is shown as a preset name plus one plain line.
3. **Owners live on WhatsApp.** → Every owner action that touches a player has a "Share on WhatsApp" path, with a pre-written message.
4. **The phone is the ticket.** → The confirmed booking becomes a pass-style "Matchday Ticket", cached offline, with check-in on the same card when the window opens.
5. **Check-in is the moment of truth.** It turns a booking into Live, and it prevents strikes. → Make it a signature moment: radar distance ring, press and hold, a haptic, and the pin lights green.
6. **Strikes must feel fair.** → Plain language, the evidence shown, the dispute one tap away, and no shaming tone.
7. **Budget Android is the floor.** → Every animation must hold 60fps on a mid-range Android profile, with a reduced-motion path.
