# 11 · Open questions (the studio proceeds with the stated default; the client or backend confirms)

| # | Question | Default used in the prototype | Owner |
|---|---|---|---|
| 1 | API status: is there an OpenAPI spec or shared types yet? | Our types in `packages/api`; swap per endpoint | Backend |
| 2 | Commission split %, and service fee shown to the player? | Service fee 3% of the slot, shown as its own line | Business |
| 3 | Is the service fee refundable on cancellation? | Non-refundable | Business |
| 4 | Payout method (split payments vs Transfers) | Payout rows designed to work for both | Business / Paystack |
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
