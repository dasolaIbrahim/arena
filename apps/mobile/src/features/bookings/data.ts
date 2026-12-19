// TODO(api): bookings.list and bookings.get should return every booking the player has. The mock client seeds only
// tonight's game, so this adapter merges in the history fixtures (and stays empty for new_user / empty_everything, as the
// API does). refundPreview / cancel / checkIn on those fixture bookings follow the same rules the mock uses.
// TODO(api): bookings.dispute(id, { reason, details, photo }) does not exist yet; the strike form resolves locally (P17).
// TODO(api): OwnerSummary needs phone and WhatsApp (OWNER_CONTACT stands in); the refund needs the card's last digits (CARD_LAST4).
import { ApiError, type Booking, type RefundPreview } from "@arena/api";
import { BOOKING_BY_ID, BOOKING_HISTORY, BOOKING_MORE_UPCOMING, is, refundPreview as previewRule } from "@arena/mocks";
import { api } from "@/lib/api";

const seeded = () => !(is("new_user") || is("empty_everything"));
const notFound = (e: unknown) => e instanceof ApiError && e.code === "not_found";

export async function listBookings(filter: "upcoming" | "past"): Promise<Booking[]> {
  const live = await api().bookings.list(filter);
  if (!seeded()) return live;
  const extra = filter === "upcoming" ? BOOKING_MORE_UPCOMING : BOOKING_HISTORY;
  const all = [...live, ...extra.filter((b) => !live.some((x) => x.id === b.id))];
  return all.sort((a, b) => (filter === "upcoming" ? a.start.localeCompare(b.start) : b.start.localeCompare(a.start)));
}

export async function getBooking(id: string): Promise<Booking> {
  try {
    return await api().bookings.get(id);
  } catch (e) {
    const f = BOOKING_BY_ID.get(id);
    if (f && notFound(e)) return f;
    throw e;
  }
}

export async function previewRefund(b: Booking): Promise<RefundPreview> {
  try {
    return await api().bookings.refundPreview(b.id);
  } catch (e) {
    if (!notFound(e) || !BOOKING_BY_ID.has(b.id)) throw e;
    return previewRule({ totalKobo: b.price.total.amount, paid: b.paid, preset: b.policy, hoursBefore: (Date.parse(b.start) - Date.now()) / 36e5, cancelledBy: "player" });
  }
}

export async function cancelBooking(b: Booking, preview: RefundPreview): Promise<Booking> {
  try {
    return await api().bookings.cancel(b.id);
  } catch (e) {
    const f = BOOKING_BY_ID.get(b.id);
    if (!f || !notFound(e)) throw e;
    f.status = "cancelled";
    if (b.paid) f.refund = { amount: preview.youGetBack, status: "pending", reasonLine: preview.reasonLine };
    return f;
  }
}

export async function checkInBooking(b: Booking, coords: { lat: number; lng: number }): Promise<Booking> {
  try {
    return await api().bookings.checkIn(b.id, coords);
  } catch (e) {
    const f = BOOKING_BY_ID.get(b.id);
    if (!f || !notFound(e)) throw e;
    f.status = "live";
    f.checkIn.checkedInAt = new Date().toISOString();
    return f;
  }
}
