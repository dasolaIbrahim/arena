# Emails

> Owner, 23 Dec 2026, 01:32: "the last card should me imail templates, for all email templates scenerios: https://arena-design-system.netlify.app .. when you click and opens in a new tab we should see the templates one after the other"

Every email ARENA sends: **28 templates in four groups**, built as real email HTML. You can see them in three places:

- **`/emails/`**, the hub's ninth card ("Email templates", it opens in a new tab). Every email comes one after the other, by group.
- **Floodlight › Web components › Emails** lists the building blocks next to one email made from them.
- **The code**, for the backend team (see "Porting" below).

## The rules the emails keep

- **Links only, never a one-time code** (owner, 23 Dec 2026). The reset email carries a link, and that link works once.
- **Nothing an owner makes waits for review** (owner, 22 Dec 2026, 13:33), so there is no "in review" email. An arena and a tournament are live as soon as the owner publishes them, and the NIN check ends with "You're verified".
- **Paystack only. Every booking is paid online when it is made** (owner, 23 Dec 2026, 01:49). No email mentions paying at the arena, paying later or cash.
- **ARENA holds each payment until the game is played and pays owners out every day** (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow"). The payout email covers one day's games. Refunds come out of the payment ARENA holds, so a payout never takes money back. The receipt, the new-booking email and the player-cancelled email each say so in one short line.
- **Every share carries its design** (owner, 22 Dec 2026, 14:36). An email that sends something out shows that thing's own share card, 1200 × 630, linked to its page. That covers the tournament entry, a tournament going live, final results, a new badge, both referral emails and an arena going live.
- **No gradients** (owner, 22 Dec 2026, 15:46). No glows, fades or scrims. Depth comes from solid tone steps: the ground is Black, the panel one step up, blocks one more, and the ticket sits on Night.
- **The brand's type and voice** (docs/15 §7, docs/07). Headlines are Sora ExtraBold capitals at 24, six words at most, with no full stop. Reading text is 17/26 and small lines are 14/20. Money comes from `format.naira` ("₦12,875") and times read "7 pm". List items are separated by " · ". There is one Signal button per email, and it is the main action.

## Email-safe build

- **One 600 px column.** Layout is tables with inline styles and `bgcolor` attributes. An Outlook (MSO) table pins the width. Below 600 px the phone layout takes over: 20 px side padding and a full-width button.
- **Dark on purpose:** the email sets `color-scheme: dark` and `supported-color-schemes: dark` and paints its own grounds. The colours are the Floodlight tokens. Translucent tokens (hairlines, muted text on Night) are laid over their ground once, in code, because mail apps can't be trusted to blend them.
- **Type:** Sora through `@font-face` where the mail app loads it (Apple Mail, iOS), then Helvetica and Arial.
- **Images are PNG only, because Gmail drops SVG:** the lockup (116 × 28 at 3×), the app icon (32), the tick on the ticket (16), and the share cards. They are made by `packages/brand/scripts/build-email-assets.mjs` from the brand geometry and live in `apps/web/public/emails/` together with Sora and its OFL licence.
- **The inbox line:** a hidden preview text follows the subject, with filler after it so the body doesn't leak into the inbox preview.
- **Every email has a plain-text part.**

## Building blocks (`apps/web/features/emails/kit.ts`)

| Block | What it is |
| --- | --- |
| Header | The lockup on the panel, 28 tall, 40 px in from the edge |
| Headline | Sora ExtraBold capitals at 24, 48 px under the lockup |
| Text, note, facts | 17 px to read, 14 px for the line under a block, facts in one line with " · " |
| Steps | A short sequence (the welcome emails) on a raised block, hairlines between steps |
| Rows | Label and value on a raised block. The total is set bigger (score M) |
| Ticket | The matchday ticket on Night: arena and venue, the tick and "Booked", the time big, the facts, a dashed perforation, the code |
| Card | A shared thing's own card image (1200 × 630), radius 16, linked to its public page |
| Button | The one Signal pill (Black label, 56 tall), full width on a phone |
| Link | A quiet underlined link after a lead-in, used where a Signal button would shout (the security notice) |
| From, title, message | An arena's own news: the venue, their subject in sentence case (their words), their message |
| Footer | The two-tone foot (a Signal third on Pitch), the app tile with "ARENA · Find, book and play near you", why you got it, "Questions? help@arena.ng · ARENA · Lagos", plus Unsubscribe on marketing mail (the waitlist, an arena's news) |

## The 28 emails

Subjects are the demo's. Copy is in `packages/copy/src/emails.ts`.

### Account

| Email | To | When it is sent | Subject (demo) |
| --- | --- | --- | --- |
| Welcome, player | Players | Right after sign-up with an email | Welcome to ARENA |
| Welcome, arena owner | Arena owners | Right after an owner creates their account | Welcome to ARENA |
| Reset your password | Players and owners | When someone asks for a reset link by email | Reset your password |
| Password changed | Players and owners | Right after the password changes | Your password changed |

### Waitlist

| Email | To | When it is sent | Subject (demo) |
| --- | --- | --- | --- |
| On the waitlist | The waitlist | Right after the coming-soon form is sent | You're on the list |
| ARENA is open, for players | The waitlist | Launch day, to the waitlist (I play, or no answer) | ARENA is open in Lagos |
| ARENA is open, for owners | The waitlist | Launch day, to the waitlist (I own an arena) | ARENA is open. List your arena |

### Players

| Email | To | When it is sent | Subject (demo) |
| --- | --- | --- | --- |
| Booking confirmed | Players | Right after Paystack confirms the payment | Booked · Tonight, 7 pm at Legends Court |
| Receipt | Players | With the booking, once Paystack confirms the payment | Receipt · ₦12,875 for Legends Court |
| Game tomorrow | Players | The day before the game, at 6 pm | Tomorrow, 6 pm at Yaba Sports Hub |
| You cancelled | Players | Right after the player cancels | Cancelled · ₦9,891 on its way back |
| The arena cancelled | Players | Right after the arena cancels a booking | Legends Court cancelled your booking |
| Refund sent | Players | When Paystack confirms the refund went out | Refund sent · ₦9,891 |
| Tournament entry | Players | Right after the team's entry fee is paid | Surulere Stars are in · Surulere 5s |
| Tournament tomorrow | Players | The evening before, once the fixtures are out | Surulere 5s is tomorrow |
| Tournament called off | Players | Right after the organiser calls it off | Ikeja Christmas 5s is off · full refund |
| Final results | Players | When the final result is in | Ikeja Winter League · Agege Rovers are champions |
| New badge | Players | When a player earns a badge | New badge · Four weeks in a row |
| Referral reward | Players | When a friend plays their first game with the player's code | ₦1,000 for you · Seun played |
| News from an arena | Players | When an arena emails its past players, once a week at most | Friday nights are back |

### Arena owners

| Email | To | When it is sent | Subject (demo) |
| --- | --- | --- | --- |
| ID checked | Arena owners | Right after the NIN and ID photo check out | You're verified |
| Arena is live | Arena owners | Right after the owner publishes an arena | Pitch C · Legends Court is live on ARENA |
| New booking | Arena owners | Right after a player books and pays | Dayo Ola booked Pitch C · Tonight, 8 pm |
| A player cancelled | Arena owners | Right after a player cancels | Blessing Okon cancelled Pitch A · Tomorrow, 7 pm |
| Payout sent | Arena owners | The day after the games, when the money leaves ARENA | Payout sent · ₦68,120 to GTBank ending 4417 |
| Tournament is live | Arena owners | Right after the owner publishes a tournament | Surulere 5s is live |
| A free month | Arena owners | When an owner they brought takes a first booking | A free month for you · Kola Bankole took a booking |
| Verified badge receipt | Arena owners | Right after the badge is bought or renewed | Receipt · Verified badge, ₦25,000 |

## Emails ARENA doesn't send, and why

- **Booking changed:** the product has no reschedule. A player cancels and books again.
- **Game, team and tournament invites:** these go out from the player's own share sheet as the designed card plus a link, not from ARENA's mail.
- **Weekly summary:** the product has none. The daily payout email carries the day's lines.
- **Strikes and no-show disputes:** every booking is now paid up front, a no-show keeps the slot paid, and the rules give no strike. Those emails went with pay-at-the-arena.
- **Team signed up, tournament no-show:** these are push alerts only (see /push/).
- **One-time codes:** none, ever. Links only.

## Studio defaults, to confirm with the owner

- **Paystack fees** (answered, owner, 23 Dec 2026, 02:37: "the owner absorbs the fees"): they come off the owner's share in each payout, as the payout email's breakdown shows.
- **help@arena.ng** is used as the help and reply address. Is it a real inbox?
- **The reset link** works once, for 1 hour.
- **The game reminder** goes the day before at 6 pm.
- **The receipt** is its own email beside the booking confirmation. It could be folded into the confirmation.
- **Unsubscribe** on the waitlist and arena-news emails is a `mailto:` placeholder until the sender gives a real one-click link (and the `List-Unsubscribe` header).
- **The admin portal's scheduled reports** (for example the 7 am daily report to team@arena.ng) are not designed here. The code doesn't say whether they go out as email.

## The page (`/emails/`)

- **On a wide screen** the rail stays in view while the emails scroll: back to the hub, the title, one line, the group index (the group in view is lit) and a note on the format. To its right, each group's title (capitals at 24) and its count, then each email:
  - the quiet header: name, Copy HTML, then To, When, Subject and Preview;
  - the email itself in a sandboxed frame (`srcdoc`, no scripts, links open in a new tab), which grows to its content.
- **Widths:** 600 px on a desktop. Below 1100 px the rail goes on top and the index becomes a row. On a phone the email runs edge to edge, as in a mail app.
- **Copy HTML** gives the email file with full addresses (`https://arena-design-system.netlify.app/…`) and without the preview's `<base>`.
- **Share card images** come from the export build (`scripts/build-share-images.mjs`), so they show on the deployed site but not on the dev server.

## Porting (backend team)

- **`kit.ts` and `templates.ts`** import only `@arena/tokens`, `@arena/copy`, `@arena/format` and types from `@arena/api`: no React, no Next. They run in Node as they are. Each template is a typed function: data in, `{ subject, preview, html, text }` out.
- **`Ctx` says where links and pictures point:** `assets` (the origin of `/emails/*.png`, the font and `/s/*/og.png`), `app(route)` (the app's universal links), `web(path)` (the owner's dashboard), `site(path)` (the public website), and `now` (for "Tonight" and "Tomorrow"). The demo uses the prototype's own paths (`catalog.ts`, `PREVIEW`).
- **`catalog.ts`** fills every template from `@arena/mocks` for the page. Production calls the templates with real data.
- **Before launch:** send from a verified domain (SPF, DKIM, DMARC), add `List-Unsubscribe` to marketing mail, host the images on the CDN, and check the set in Litmus or Email on Acid. Gmail on iOS and Android may invert dark emails, so check them there too.
