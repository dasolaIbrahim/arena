# apps/mobile/src/features

Screen code lives here, by area; the files in `src/app/` are thin Expo Router routes that render one feature screen each.
Shared pieces that more than one area needs go to `packages/ui-native` (with a web twin) once they settle.

| Folder | Screens | Routes in `src/app/` |
|---|---|---|
| `shared/` | `Screen`, `TopBar`, `Placeholder`, scroll and tab-bar hooks | — |
| `walkthrough/` | P00 splash, P01 walkthrough + Welcome | `(onboarding)/walkthrough.tsx` |
| `auth/` | P02 sign up and log in (a phone number or email with a password, Apple, Google, the social row), the reset, your name, P04 location, preferences | `(onboarding)/sign-up.tsx`, `log-in.tsx`, `with-phone.tsx`, `reset-password.tsx`, `your-name.tsx`, `location.tsx`, `preferences.tsx` (`otp.tsx` only sends an old link on to sign up) |
| `home/` | P05 Home, the Menu | `(player)/home.tsx`, `menu.tsx` |
| `explore/` | P06 map, P07 list, P08 filters | `(player)/explore.tsx` |
| `arena/` | P09 arena detail | `arena/[id]/index.tsx` |
| `book/` | P10 time picker, P11 checkout, P12 confirmed | `arena/[id]/times.tsx`, `checkout.tsx`, `booked/[id].tsx` |
| `bookings/` | P13 list, P14 detail, P15 check-in, P16 cancel, P17 strike | `(player)/bookings.tsx`, `booking/[id]/…` |
| `tournaments/` | P18–P20 | `tournaments/…` |
| `feed/` | P21 live feed, P22 create post, P23 review | `(player)/live.tsx`, `post/new.tsx`, `review/[bookingId].tsx` |
| `account/` | P24 notifications, P25 profile, P26 saved, P27 become a merchant | `notifications.tsx`, `profile.tsx`, `saved.tsx`, `become-a-merchant.tsx` |
| `merchant/` | M01–M10 (Dugout chrome) | `(merchant)/…` |

Rules for every screen: `docs/screens/*.md` is the spec, `docs/brain/design.md` is the look, components and tokens only,
copy from `@arena/copy`, data from `api()` through TanStack Query, every state reachable from the Scenarios sheet.
