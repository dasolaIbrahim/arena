// TODO(api): GET /me/notifications, POST /me/notifications/:id/clear, GET and PUT /me/alert-preferences, GET /me/stats,
// GET and PUT /me/saved-arenas, GET /me/payment-method. The player's notifications (P24) and the small account facts the
// profile and saved screens show (P25, P26). Read through apps/mobile/src/features/account/data.ts.
import type { Sport } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { TODAY, TONIGHT, at } from "./showcase";

export type PlayerNotificationType = "booked" | "checkin_open" | "live" | "cancelled" | "strike" | "dispute" | "tournament" | "promo";
export type PlayerNotificationAction = "checkIn" | "viewRefund" | "viewStrike" | "viewFixture" | "book";
export interface PlayerNotification {
  id: string;
  type: PlayerNotificationType;
  title: string;
  body: string;
  at: string;
  unread?: boolean;
  /** The screen it opens. */
  href: string;
  action?: PlayerNotificationAction;
}

const on = (n: number, hhmm: string) => at(lagosDay(n), hhmm);

// Bodies are one short line, eight words at most (owner's short-supporting-text rule; QA 22 Dec 2026 found three clamped mid-sentence).
export const NOTIFICATIONS: readonly PlayerNotification[] = [
  { id: "pn_1", type: "checkin_open", title: "Check-in is open", body: "Pitch A · Legends Court · 7 pm", at: at(TODAY, "18:45"), unread: true, href: `/booking/${TONIGHT.id}/check-in`, action: "checkIn" },
  { id: "pn_2", type: "live", title: "Live now", body: "6 playing at Yaba Sports Hub", at: at(TODAY, "08:05"), unread: true, href: "/arena/arena_04", action: "book" },
  { id: "pn_3", type: "booked", title: "Booked", body: "Yaba Sports Hub · tomorrow, 6 pm", at: at(TODAY, "07:15"), href: "/booking/booking_hoops" },
  { id: "pn_4", type: "tournament", title: "Surulere 5s is tomorrow", body: "Your first game is at 9:40 am", at: on(-1, "19:00"), href: "/tournaments/t_1", action: "viewFixture" },
  { id: "pn_5", type: "cancelled", title: "Refund on its way", body: "Back to your card in 1 to 3 days", at: on(-6, "12:20"), href: "/booking/booking_cancelled", action: "viewRefund" },
  { id: "pn_6", type: "strike", title: "Strike 1 of 2", body: "No one checked in at Court 2", at: on(-10, "19:25"), href: "/strike/booking_noshow", action: "viewStrike" },
  { id: "pn_7", type: "dispute", title: "Dispute received", body: "We'll answer within 2 days", at: on(-14, "21:40"), href: "/strike/booking_disputed" },
  { id: "pn_8", type: "promo", title: "Padel at Ikoyi · ₦2,000 off", body: "Weekday mornings this month", at: on(-3, "10:00"), href: "/arena/arena_13", action: "book" },
];

export const PLAYER_STATS = { gamesPlayed: 23, favouriteArenaId: "arena_01" } as const;
export const PLAYER_SPORTS: readonly Sport[] = ["football5", "basketball"];
export const SAVED_ARENA_IDS: readonly string[] = ["arena_01", "arena_04", "arena_13"];
export const CARD_LAST4 = "4417";
