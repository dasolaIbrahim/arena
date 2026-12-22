# 08 · Front-end architecture & API contract (prototype)

The backend team is building the real APIs. **Our job is the front end.** Build against a **typed API client interface** with two adapters: `mock` (default for the prototype) and `http` (switched on per endpoint as backend APIs land). This means no UI rewrite when the backend arrives.

## Monorepo (mirrors BRD v1.1 so it drops into the real repo)
```
arena/
├── apps/
│   ├── mobile/        Expo (latest SDK), Expo Router, TypeScript, New Architecture
│   └── web/           Next.js (App Router) → (merchant)/, (admin)/, (public)/ route groups
├── packages/
│   ├── tokens/        tokens.json → TS theme objects + CSS variables (build script)
│   ├── ui-native/     RN components (design system) + Kitchen Sink
│   ├── ui-web/        React components for web (Tailwind v4 + Radix primitives, restyled)
│   ├── brand/         Logo, PinMark, MapPin, sport court glyphs, status symbols (SVG components for RN + web)
│   ├── icons/         32-icon set (one Icon API, RN + web)
│   ├── api/           types (zod schemas), ApiClient interface, mock adapter, http adapter
│   ├── mocks/         fixtures (Lagos venues, users, bookings…), scenario engine, fake realtime
│   ├── format/        naira, time, date, distance, phone (+ unit tests)
│   └── copy/          en.ts strings
└── turbo.json / pnpm-workspace.yaml
```
If the backend repo already exists with `packages/shared` and its types: **import their types and zod schemas instead of ours, and delete the duplicates.** Ask the backend team for their OpenAPI spec or types first (see the master prompt).

## Mobile stack
- Expo Router (file-based, typed routes). React Native **New Architecture**.
- **Reanimated** (worklets), **Gesture Handler**, **FlashList**, `expo-image` (thumbhash, caching), `react-native-svg`, `@gorhom/bottom-sheet`, `expo-haptics`, `expo-location`, `expo-camera` / `expo-image-picker`, `expo-calendar`, `expo-notifications` (local mocks), `expo-font` (Archivo static TTFs).
- Map: a `MapView` adapter → `react-native-maps` with custom JSON styles for the prototype (Chalk and Night). Keep the API small (`markers`, `clusters`, `camera`, `onMarkerPress`) so Mapbox can replace it.
- Data: **TanStack Query** (cache persisted with MMKV for offline tickets), **Zustand** for UI state (mode, theme, scenario).
- Styling: `StyleSheet` + a `useTheme()` hook from `packages/tokens`. No runtime CSS-in-JS.
- **Runs on Expo web** for fast visual QA and screenshots. The map has a web fallback (MapLibre GL or a static styled image).

## Web stack
- Next.js App Router, React Server Components for public pages, **Tailwind CSS v4** with tokens as CSS variables (`@theme`), **Radix** primitives restyled (no default shadcn look), `motion` for animation, **TanStack Table** + TanStack Query, `next/og` for OG images, MapLibre GL for maps, Recharts or visx for charts (follow the dataviz skill).

- **Share cards (22 Dec 2026, every share carries its design):** not `next/og` templates. The cards are the phone app's own components (`ShareCard` in `packages/ui-native/src/share.tsx`), captured at build time from the never-linked `/share-card` route by `scripts/build-share-images.mjs` (Playwright, 2×) into `/s/<kind>/<id>/og.png` (1200 × 630) and `story.png` (1080 × 1920) beside each page's og and twitter tags (`apps/web/app/(public)/s/`). The phone shares through `shareThing` (`apps/mobile/src/features/share`), the desk through `openShare` and `ShareDialog`; contract in `packages/api/src/share.ts`, endpoints in HANDOFF §3.

## Domain types (prototype contract; align with the backend)
```ts
type ID = string;
type Sport = 'football5' | 'basketball' | 'tennis' | 'volleyball' | 'padel' | 'track' | 'swimming';
type ArenaStatus = 'live' | 'available' | 'full' | 'ask' | 'closed';          // arena-level summary
type ArenaState = 'available' | 'booked' | 'live' | 'blocked' | 'closed';   // what the arena is doing now (docs/14: the arena is the unit)
type PaymentMode = 'prepay' | 'pay_at_venue';
type CancellationPreset = 'flexible' | 'moderate' | 'strict';
type BookingSource = 'online' | 'offline' | 'walk_in' | 'payment_link';
type BookingStatus = 'held' | 'released' | 'confirmed' | 'live' | 'completed' | 'cancelled' | 'no_show' | 'disputed';

interface Money { amount: number; currency: 'NGN' }   // amount in kobo
interface Arena { id: ID; slug: string; name: string; area: string; address: string; location: { lat: number; lng: number };
  sports: Sport[]; indoor: boolean; photos: Photo[]; rating: { avg: number; count: number }; verified: boolean;
  amenities: Amenity[]; paymentMode: PaymentMode; cancellationPreset: CancellationPreset; priceFrom: Money;
  status: ArenaStatus; state: ArenaState; liveUntil?: string; liveCount: number; venueName?: string; siblings?: ArenaSummary[]; priceWeekday: Money; priceWeekend: Money; owner: OwnerSummary; bufferMinutes: number; distanceKm?: number }
interface Court { id: ID; arenaId: ID; name: string; sport: Sport; priceWeekday: Money; priceWeekend: Money; state: CourtState; liveUntil?: string }
interface Slot { arenaId: ID; start: string; end: string; state: 'free' | 'taken' | 'live' | 'held_by_me' | 'past'; price: Money }
interface PriceBreakdown { slot: Money; serviceFee: Money; discount?: Money; total: Money; ownerNet?: Money; commission?: Money }
interface Hold { id: ID; slot: Slot; expiresAt: string }
interface Booking { id: ID; code: string; arena: ArenaSummary; start: string; end: string; status: BookingStatus;
  source: BookingSource; paymentMode: PaymentMode; paid: boolean; price: PriceBreakdown; policy: CancellationPreset;
  checkIn: { opensAt: string; closesAt: string; checkedInAt?: string; confirmedByOwnerAt?: string };
  strike?: Strike; refund?: Refund; player: PlayerSummary }
interface RefundPreview { refundable: Money; paystackFee: Money; youGetBack: Money; reasonLine: string }
interface Strike { id: ID; bookingId: ID; issuedAt: string; expiresAt: string; count: 1 | 2; dispute?: Dispute }
interface PlayerStanding { strikesIn30Days: 0 | 1 | 2; prepayRequiredUntil?: string; blockedByArenaIds: ID[] }
interface Tournament { id: ID; slug: string; name: string; sport: Sport; arena: ArenaSummary; format: 'knockout' | 'league' | 'groups_knockout';
  startsAt: string; endsAt: string; fee: Money; prize?: string; spots: { total: number; left: number };
  status: 'open' | 'few' | 'full' | 'closed' | 'ongoing' | 'finished' | 'cancelled' }  // publishes at once; no approval state (owner, 22 Dec 2026)
// + Team, Fixture, Standing, Post, Review, Notification, Merchant, KycSubmission, Payout, Transaction, ModerationItem, Dispute
```

## ApiClient interface (excerpt)
```ts
interface ApiClient {
  auth: { signUp(id, password): Promise<Session>; logIn(id, password): Promise<Session>; withProvider(provider, idToken): Promise<Session & { isNew }>;
    requestPasswordReset(id): Promise<void>; resetPassword(token, password): Promise<Session>; me(): Promise<User>; savePrefs(prefs): Promise<User> };  // passwords, never a code
  arenas: { search(q: SearchQuery): Promise<Page<Arena>>; get(id): Promise<Arena>; availability(arenaId, date, durationMin): Promise<Slot[]> };
  bookings: { hold(slot): Promise<Hold>; pay(holdId): Promise<PaystackInit>; confirmPayAtVenue(slot): Promise<Booking>;
    list(filter): Promise<Booking[]>; get(id): Promise<Booking>; refundPreview(id): Promise<RefundPreview>; cancel(id): Promise<Booking>;
    checkIn(id, coords): Promise<Booking>; dispute(strikeId, input): Promise<Dispute> };
  merchant: { today(arenaId): Promise<TodayView>; markInUse(arenaId, minutes): Promise<Arena>; addOffline(input): Promise<Booking>;
    paymentLink(bookingId, amount): Promise<PaymentLink>; markPaid(id): Promise<Booking>; confirmArrival(id): Promise<Booking>; release(id): Promise<Booking> };
  tournaments: {...}; feed: {...}; reviews: {...}; notifications: {...}; admin: {...};
  realtime: { subscribe(channel: `arena:${ID}` | `merchant:${ID}`, cb: (e: ArenaChanged | BookingChanged) => void): Unsubscribe };
}
```

## Mock adapter & scenario engine (essential for testing every state)
- Latency 250–900 ms (randomised). A `?scenario=` / dev menu sets failure modes.
- **Scenario switcher** (dev menu: shake the device or ⌘D on mobile; a floating panel on web, hidden in production builds). Scenarios:
  - `new_user`, `returning_user`, `password_wrong`, `account_exists`, `provider_cancelled`
  - `has_upcoming_booking`, `checkin_open`, `checkin_far`, `checkin_too_early`, `checkin_closed`, `location_denied`
  - `strike_1`, `prepay_required`, `blocked_by_arena`
  - `hold_expiring` (timer starts at 1:05), `hold_expired`, `payment_failed`, `late_payment_refund`, `slot_conflict_realtime`
  - `offline`, `slow_network`, `server_error`, `empty_everything`
  - `merchant_new`, `merchant_unverified`, `merchant_rejected` (`merchant_pending` and `tournament_pending_approval` removed 22 Dec 2026: nothing an owner submits waits for review)
  - `owner_cancelled_booking`
- A **fake realtime emitter** pushes `arena.changed` and `booking.changed` events: random Live changes every 20–40 s, plus deterministic events triggered by merchant actions in the same session (so you can demo "owner marks in use → player map updates" on two devices or two tabs via BroadcastChannel / a local WebSocket dev server).
- Fixtures: 30 arenas across 12 venues (docs/14 §4), 3 tournaments, 40 feed posts, 60 reviews, Unsplash-style local photos stored as small webp files in `packages/mocks/media` (license-safe; use placeholders if unsure).

## Business logic in the front end (display only; the backend is the source of truth)
- Price breakdown, refund preview and strike counts **come from the API**. The front end formats them and never calculates money itself, except in mocks, which mirror the BRD rules exactly (`packages/mocks/rules.ts`, unit-tested against the BRD table).
