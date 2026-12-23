// Domain schemas (docs/08 + docs/14: the arena is the bookable unit). The http adapter parses every response with these,
// so a backend change shows up as one clear error at the boundary, not a broken screen. Money is always kobo.
import { z } from "zod";

export const Sport = z.enum(["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"]);
export const ArenaStatus = z.enum(["live", "available", "full", "ask", "closed"]);
export const ArenaState = z.enum(["available", "booked", "live", "blocked", "closed"]);
export const PaymentMode = z.enum(["prepay", "pay_at_venue"]);
export const CancellationPreset = z.enum(["flexible", "moderate", "strict"]);
export const BookingSource = z.enum(["online", "offline", "walk_in", "payment_link"]);
export const BookingStatus = z.enum(["held", "released", "confirmed", "live", "completed", "cancelled", "no_show", "disputed"]);
export const SlotState = z.enum(["free", "taken", "live", "held_by_me", "past"]);
export const Amenity = z.enum(["floodlights", "showers", "parking", "tuck_shop", "seating", "cctv", "accessible", "changing_rooms", "water"]);

export const Money = z.object({ amount: z.number().int(), currency: z.literal("NGN") });
export const Photo = z.object({ url: z.string(), alt: z.string(), thumbhash: z.string().optional() });
export const OwnerSummary = z.object({ id: z.string(), name: z.string(), verified: z.boolean() });
export const ArenaSummary = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  venueName: z.string().optional(),
  area: z.string(),
  sport: Sport,
  status: ArenaStatus,
  photo: Photo.optional(),
});

export const Arena = ArenaSummary.extend({
  address: z.string(),
  location: z.object({ lat: z.number(), lng: z.number() }),
  indoor: z.boolean(),
  photos: z.array(Photo),
  rating: z.object({ avg: z.number(), count: z.number().int() }),
  verified: z.boolean(),
  amenities: z.array(Amenity),
  paymentMode: PaymentMode,
  cancellationPreset: CancellationPreset,
  priceFrom: Money,
  priceWeekday: Money,
  priceWeekend: Money,
  bufferMinutes: z.number().int(),
  state: ArenaState,
  liveCount: z.number().int(),
  liveUntil: z.string().optional(),
  openFrom: z.string(), // "HH:MM"
  openTill: z.string(),
  owner: OwnerSummary,
  distanceKm: z.number().optional(),
  siblings: z.array(ArenaSummary).optional(),
});

export const Slot = z.object({ arenaId: z.string(), start: z.string(), end: z.string(), state: SlotState, price: Money }); // ISO date-times
export const PriceBreakdown = z.object({
  slot: Money,
  serviceFee: Money,
  discount: Money.optional(),
  total: Money,
  ownerNet: Money.optional(),
  commission: Money.optional(),
});
export const TeamSummary = z.object({ id: z.string(), name: z.string(), members: z.number().int(), crestUrl: z.string().optional() });
/** Who a booking is for. Owner, 19 Dec 2026: "you can book a slot both as an individual and as a team". */
export const BookedFor = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("me") }),
  z.object({ kind: z.literal("team"), team: TeamSummary }),
]);
export const Hold = z.object({ id: z.string(), slot: Slot, price: PriceBreakdown, expiresAt: z.string(), bookedFor: BookedFor });
export const PlayerSummary = z.object({ id: z.string(), name: z.string(), avatarUrl: z.string().optional() });
export const Dispute = z.object({ id: z.string(), status: z.enum(["open", "upheld", "rejected"]), reason: z.string() });
export const Strike = z.object({ id: z.string(), bookingId: z.string(), issuedAt: z.string(), expiresAt: z.string(), count: z.union([z.literal(1), z.literal(2)]), dispute: Dispute.optional() });
export const Refund = z.object({ amount: Money, status: z.enum(["pending", "paid"]), reasonLine: z.string() });
export const Booking = z.object({
  id: z.string(),
  code: z.string(),
  arena: ArenaSummary,
  start: z.string(),
  end: z.string(),
  status: BookingStatus,
  source: BookingSource,
  paymentMode: PaymentMode,
  paid: z.boolean(),
  price: PriceBreakdown,
  policy: CancellationPreset,
  players: z.number().int(),
  checkIn: z.object({ opensAt: z.string(), closesAt: z.string(), checkedInAt: z.string().optional(), confirmedByOwnerAt: z.string().optional() }),
  strike: Strike.optional(),
  refund: Refund.optional(),
  player: PlayerSummary,
  bookedFor: BookedFor,
});
export const RefundPreview = z.object({ refundable: Money, paystackFee: Money, youGetBack: Money, reasonLine: z.string() });
export const PlayerStanding = z.object({
  strikesIn30Days: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  prepayRequiredUntil: z.string().optional(),
  /** The day the oldest strike in the last 30 days drops off; set while there is at least one. */
  strikesClearOn: z.string().optional(),
  blockedByArenaIds: z.array(z.string()),
});
/** When a player likes to play, picked at the end of sign-up (P05) or later in Profile. */
export const PlayTime = z.enum(["mornings", "afternoons", "evenings", "weekends"]);
/** How they book: on their own, with a team, or both (BRD: players book as individuals or as a team). */
export const PlayStyle = z.enum(["solo", "team", "both"]);
/** What a player plays and when; Home and Explore show these first. Every part can be empty: the step can be skipped. */
export const PlayerPrefs = z.object({ sports: z.array(Sport), times: z.array(PlayTime), style: PlayStyle.optional() });
export const User = z.object({ id: z.string(), name: z.string(), phone: z.string(), avatarUrl: z.string().optional(), area: z.string().optional(), standing: PlayerStanding, teams: z.array(TeamSummary), prefs: PlayerPrefs.optional() });
export const Session = z.object({ token: z.string(), user: User });
export const PaystackInit = z.object({ authorizationUrl: z.string(), reference: z.string() });
export const Page = <T extends z.ZodTypeAny>(item: T) => z.object({ items: z.array(item), next: z.string().optional() });

export const ArenaChanged = z.object({ type: z.literal("arena.changed"), arenaId: z.string(), status: ArenaStatus, state: ArenaState, liveCount: z.number().int(), liveUntil: z.string().optional() });
export const BookingChanged = z.object({ type: z.literal("booking.changed"), bookingId: z.string(), status: BookingStatus });
export const RealtimeEvent = z.union([ArenaChanged, BookingChanged]);

export type Sport = z.infer<typeof Sport>;
export type ArenaStatus = z.infer<typeof ArenaStatus>;
export type ArenaState = z.infer<typeof ArenaState>;
export type PaymentMode = z.infer<typeof PaymentMode>;
export type CancellationPreset = z.infer<typeof CancellationPreset>;
export type BookingStatus = z.infer<typeof BookingStatus>;
export type BookingSource = z.infer<typeof BookingSource>;
export type SlotState = z.infer<typeof SlotState>;
export type Amenity = z.infer<typeof Amenity>;
export type Money = z.infer<typeof Money>;
export type Photo = z.infer<typeof Photo>;
export type ArenaSummary = z.infer<typeof ArenaSummary>;
export type Arena = z.infer<typeof Arena>;
export type Slot = z.infer<typeof Slot>;
export type PriceBreakdown = z.infer<typeof PriceBreakdown>;
export type Hold = z.infer<typeof Hold>;
export type TeamSummary = z.infer<typeof TeamSummary>;
export type BookedFor = z.infer<typeof BookedFor>;
export type Booking = z.infer<typeof Booking>;
export type RefundPreview = z.infer<typeof RefundPreview>;
export type Strike = z.infer<typeof Strike>;
export type PlayerStanding = z.infer<typeof PlayerStanding>;
export type PlayTime = z.infer<typeof PlayTime>;
export type PlayStyle = z.infer<typeof PlayStyle>;
export type PlayerPrefs = z.infer<typeof PlayerPrefs>;
export type User = z.infer<typeof User>;
export type Session = z.infer<typeof Session>;
export type PaystackInit = z.infer<typeof PaystackInit>;
export type Page<T> = { items: T[]; next?: string };
export type ArenaChanged = z.infer<typeof ArenaChanged>;
export type BookingChanged = z.infer<typeof BookingChanged>;
export type RealtimeEvent = z.infer<typeof RealtimeEvent>;
