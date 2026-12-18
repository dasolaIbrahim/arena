import type { Booking } from "./schema";

/** Where a booking's ticket stands at `now` (ms). Shared by the web and native tickets. */
export type TicketState = "upcoming" | "checkin" | "live" | "completed" | "cancelled" | "no_show";

export function ticketState(b: Booking, now: number): TicketState {
  if (b.status === "cancelled") return "cancelled";
  if (b.status === "no_show" || b.status === "disputed") return "no_show";
  if (b.status === "completed") return "completed";
  if (b.status === "live" || b.checkIn.checkedInAt) return Date.parse(b.end) < now ? "completed" : "live";
  if (now >= Date.parse(b.checkIn.opensAt) && now <= Date.parse(b.checkIn.closesAt)) return "checkin";
  return "upcoming";
}
