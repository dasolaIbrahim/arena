# 11 · Open questions (the studio proceeds with the stated default; the client or backend confirms)

| # | Question | Default used in the prototype | Owner |
|---|---|---|---|
| 1 | API status: is there an OpenAPI spec or shared types yet? | Our types in `packages/api`; swap per endpoint | Backend |
| 2 | Commission split %, and service fee shown to the player? | Service fee 3% of the slot, shown as its own line | Business |
| 3 | Is the service fee refundable on cancellation? | Non-refundable | Business |
| 4 | Payout method and timing | **Answered (owner, 23 Dec 2026, 02:13: "Payout should happen everyday.. holding the money in escrow").** Every payment goes to ARENA and is held in escrow; a booking's money is released when its game ends and a tournament's fees when the tournament ends (a disputed game stays held until ARENA decides). Every day ARENA pays each owner what was released the day before, by Paystack Transfer (no split payments). Refunds come out of escrow, so owners never pay anything back. Backend: confirm Paystack Transfers can pay daily. | Backend / Paystack |
| 5 | Does Paystack return its fee on refunds? | The refund preview deducts it (BRD: whoever cancels pays) | Backend |
| 6 | Amber, grey and red exact hexes for the statuses | #F5A524, #8C938F, #E5484D (matched from logo book p. 6) | Prodoktiv |
| 7 | Final master SVGs for the Live Pin, sport pins and 32 icons | Studio redraws in `brand/svg` | Prodoktiv |
| 8 | Map provider | Adapter; react-native-maps for the prototype; Mapbox recommended | Tech lead |
| 9 | Show travel time next to km (Lagos traffic)? | Off; designed slot for "~18 min drive" behind a flag | Product |
| 10 | Split payment between players (like Playtomic) | Out of scope; share to WhatsApp instead | Product |
| 11 | Team registration detail for tournaments (players required at sign-up?) | Team name + captain required; players optional | Product |
| 12 | Social sign-in (Google / Apple)? | Phone + OTP primary; Google / Apple buttons designed but hidden by a flag | Product |
| 13 | Admin SSO provider | Google Workspace | Ops |
| 14 | Drive folder shared in the brief (could not be opened during the studio pass; the connector needed re-authorisation) | Not used. Add anything important to `references/inbox/` | Client |
| 15 | Trademark: the name ARENA and the Live Pin have not been searched or registered (brand book ed. 2, p 68) | Run the search and file in Nigeria before launch, then each launch market | Owner |
| 16 | Team bookings: does the cost split between team members (each pays a share through Paystack), or does the booker pay the whole slot? Who in the team may book or cancel for it? | The booker pays the whole slot, checks in, and can cancel; split pay later | Owner |
| 17 | Who pays Paystack's fees on a payout? | **Answered (owner, 23 Dec 2026, 02:37: "the owner absorbs the fees").** Paystack's fees come off the owner's share in each payout (the Paystack fees line in the payout breakdown). Unchanged: the player's 3% service fee at checkout, and the refund rule that whoever cancels pays the Paystack fee (#5). | Business / Paystack |
