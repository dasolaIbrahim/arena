// The one interface every screen talks to (docs/08). Two adapters implement it: mock (@arena/mocks) and http (./http).
// Screens never import an adapter; they get the client from context, so swapping mock → http is one line at the app root.
import type { Arena, Booking, Hold, Page, PaystackInit, PlayerPrefs, RealtimeEvent, RefundPreview, Session, Slot, Sport, User } from "./schema";
import type { OwnerReferralEntry, PlayerReferralEntry } from "./referral";

export interface SearchQuery {
  near?: { lat: number; lng: number };
  sport?: Sport;
  text?: string;
  /** "now" sorts what's on first; the default. */
  sort?: "now" | "distance" | "price" | "rating";
  /** The `next` of the page before; leave out for the first page. */
  cursor?: string;
  /** Page size. Lists leave it out (the server's default; the mock's is 8); the map asks for every pin in one go (up to 50). */
  limit?: number;
}

export type BookingFilter = "upcoming" | "past" | "all";
export type Unsubscribe = () => void;
export type Channel = `arena:${string}` | `merchant:${string}` | "arenas";

/** Every failure a screen must handle has a code, so each one gets its own designed state (never a generic error). */
export type ApiErrorCode =
  | "offline"
  | "server_error"
  | "timeout"
  | "not_found"
  | "password_wrong"
  | "password_weak"
  | "account_exists"
  | "no_account"
  | "provider_cancelled"
  | "slot_taken"
  | "hold_expired"
  | "payment_failed"
  | "prepay_required"
  | "blocked_by_arena"
  | "checkin_too_early"
  | "checkin_far"
  | "checkin_closed"
  | "location_denied"
  | "invalid_response";

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message?: string,
  ) {
    super(message ?? code);
    this.name = "ApiError";
  }
}

/** The companies you can sign up or log in with, beside a phone number and password (owner, 22 Dec 2026, 14:10 and about
 * 14:21: "social media (fb, x, IG, Tiktok)"). Instagram's own sign-in serves business and creator accounts; the backend
 * team should confirm what it accepts before launch. */
export type AuthProvider = "apple" | "google" | "facebook" | "x" | "instagram" | "tiktok";
/** Who is signing up, logging in or resetting: a phone number or an email address (owner, 22 Dec 2026, about 14:54:
 * "user should be able to switch between the phone or to email within the input"). Exactly one of the two is set. */
export type SignInId = { phone: string; email?: undefined } | { email: string; phone?: undefined };

/** Who to book for: the player alone, or one of their teams (by id, from `auth.me().teams`). */
export type BookFor = { kind: "me" } | { kind: "team"; teamId: string };

export interface ApiClient {
  auth: {
    // Every account uses a password, never a code (owner, 22 Dec 2026, 14:10: "phone, gmail, appleid, social link.. and
    // all uses passeword .. no OTP"). Players and owners alike.
    /** A new account from a Nigerian number (+234…) and a password of at least 8 characters. */
    signUp(id: SignInId, password: string): Promise<Session>;
    logIn(id: SignInId, password: string): Promise<Session>;
    /** Sign up or log in with Apple, Google or Facebook. `idToken` is what the company's own sign-in sheet returns; `isNew` says which it was. */
    withProvider(provider: AuthProvider, idToken: string): Promise<Session & { isNew: boolean }>;
    /** Texts a link to set a new password (a link, never a code). */
    requestPasswordReset(id: SignInId): Promise<void>;
    /** Sets the new password from the link's token and signs in. */
    resetPassword(token: string, password: string): Promise<Session>;
    me(): Promise<User>;
    /** Replaces the player's preferences (sports, times, style) and returns the updated user. */
    savePrefs(prefs: PlayerPrefs): Promise<User>;
  };
  arenas: {
    search(q: SearchQuery): Promise<Page<Arena>>;
    get(id: string): Promise<Arena>;
    /** Hour slots for one arena on one day ("YYYY-MM-DD"). */
    availability(arenaId: string, date: string, durationMin: number): Promise<Slot[]>;
  };
  bookings: {
    /** Holds a slot for the player alone or for one of their teams (default: just me). */
    hold(slot: Pick<Slot, "arenaId" | "start" | "end">, bookFor?: BookFor): Promise<Hold>;
    pay(holdId: string): Promise<PaystackInit>;
    /** Mock: completes the payment as Paystack's redirect would. http: polls the backend for the webhook result. */
    confirmPayment(holdId: string, reference: string): Promise<Booking>;
    confirmPayAtVenue(holdId: string): Promise<Booking>;
    list(filter: BookingFilter): Promise<Booking[]>;
    get(id: string): Promise<Booking>;
    refundPreview(id: string): Promise<RefundPreview>;
    cancel(id: string): Promise<Booking>;
    checkIn(id: string, coords: { lat: number; lng: number }): Promise<Booking>;
  };
  merchant: {
    markInUse(arenaId: string, minutes: number): Promise<Arena>;
    release(arenaId: string): Promise<Arena>;
    /** The owners this owner invited and where each one stands, newest first (owner, 23 Dec 2026: "show referal history in the refer screens"). */
    referralHistory(cursor?: string): Promise<Page<OwnerReferralEntry>>;
  };
  referral: {
    /** The friends this player invited and where each one stands, newest first. */
    history(cursor?: string): Promise<Page<PlayerReferralEntry>>;
  };
  realtime: {
    subscribe(channel: Channel, cb: (e: RealtimeEvent) => void): Unsubscribe;
  };
}
