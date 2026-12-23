# Admin portal: 9 screens (web, dense, keyboard-first)

Shell: an ink (#0A0B0A) left rail with queue counts; content on the Floodlight dark canvas by default (Light toggle available). The rail is ink.850 so it separates from the ink.950 canvas; the Live Pin mark in the rail. Built for speed:
- ⌘K command palette.
- `j/k` to move, `enter` to open, `a` approve, `r` reject (opens the reason picker), `e` escalate, `?` shortcuts sheet.
- Bulk select with `x`.
- Every decision records the admin ID and timestamp.
- Tables use admin density (body 14/20 allowed here).

| # | Screen | Content |
|---|---|---|
| A01 | SSO login | Centred card: lockup + "Sign in with Google Workspace" (SSO only). Error: "Your account isn't on the ARENA team. Ask an admin for access." |
| A02 | Overview | Pending queues (approvals, tournaments, moderation, disputes) as count tiles that link to the queues; bookings today; payment alerts (failed webhooks, mismatches); **service health** (API, realtime, Paystack webhooks, queue lag) with status dots |
| A03 | Merchant approvals (**dropped 22 Dec 2026**: owners need no review; the NIN is checked with NIMC on the spot. Admin keeps suspend.) | Split view: queue list (left) / review pane (right): business details, **NIN result** (match / partial / no match, with fields compared), ID photo (zoom), venue photos, map pin → **Approve** / **Reject with reason** (preset reasons + note) |
| A04 | Tournament approvals (**dropped 22 Dec 2026**: every owner publishes directly) | Queue of tournaments from unverified owners: details, owner history, fee, rules → Approve / Reject with reason |
| A05 | Moderation queue | Media grid or list with the **AI flag reason** chip ("Possible nudity 0.82", "Hate speech 0.64"), reporter count, post context (arena, user history) → Approve / Delete / Ban user. Blurred preview by default for high-risk flags (click to reveal) |
| A06 | Strike disputes | The case: player's statement, booking record, **check-in log** (attempts with distance and time), **owner confirmation log**, venue pin vs GPS points on a mini map → **Uphold** / **Remove strike** with a note |
| A07 | Payments reconciliation | Paystack transactions ⇄ bookings or tournaments, matched; a mismatches tab (amount, missing booking, late payment refunds); payout reports; filters; export |
| A08 | Users & merchants | Search; profile with history (bookings, strikes, reviews, posts, payments); suspend / unsuspend with a reason |
| A09 | Reports | Daily report preview + custom builder (metric, dimension, date range) → CSV / PDF export; scheduled reports list |

# Public web pages: 3 (SSR, mobile-first, OG images)

| # | Page | Content |
|---|---|---|
| PW1 | Arena page `/a/[slug]` | Hero gallery, name + verified, sports, price from, rating, live status (polled), location map, amenities, policies (one line each), reviews excerpt. **Open in app** (deep link) + **Get the app** (store badges). OG image: photo + name + "from ₦12,500/hr" + status |
| PW2 | Tournament page `/t/[slug]` | Hero, dates, fee, prize, spots left meter, venue, rules summary, **Join in the app**. **OG image designed for WhatsApp** (1200×630): sport court illustration (11-a-side has its own full-size pitch), name, date, fee, "6 spots left" in scoreboard numerals |
| PW3 | Landing `/` | Hero: the walkthrough's web version (scroll-linked scenes, `06b_walkthrough.md`) + "There's a game near you. It's on right now." For players (find, book, check in, tournaments) · For owners (fill your arenas, phone bookings, payment links, payouts) · live counter "23 games live in Lagos" · store links · footer. Lighthouse ≥ 95 mobile |
