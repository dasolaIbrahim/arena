// The filter model for Explore (P08). The ApiClient takes sport, text and sort; everything else narrows the page we
// already have, on the device, so the count in the sheet's button is instant.
import type { Amenity, Arena, PaymentMode, Sport } from "@arena/api";

export type Within = 2 | 5 | 10;
export type PriceBand = "low" | "mid" | "high";
export interface Filters {
  sports: Sport[];
  within?: Within;
  when?: "today" | "tomorrow";
  availableNow?: boolean;
  liveNow?: boolean;
  amenities: Amenity[];
  setting?: "indoor" | "outdoor";
  price?: PriceBand;
  payment?: PaymentMode;
  verified?: boolean;
}

export const EMPTY: Filters = { sports: [], amenities: [] };
export const WITHIN: readonly Within[] = [2, 5, 10];
export const SPORTS: readonly Sport[] = ["football5", "football11", "basketball", "tennis", "padel", "volleyball", "track", "swimming"];
export const AMENITIES: readonly Amenity[] = ["floodlights", "showers", "parking", "tuck_shop", "seating", "cctv", "accessible"];
/** Price bands in kobo: under ₦10,000, ₦10,000 to ₦20,000, over ₦20,000 an hour. Labels are formatted from these. */
export const PRICE_LOW = 1_000_000;
export const PRICE_HIGH = 2_000_000;

export function apply(items: readonly Arena[], f: Filters): Arena[] {
  return items.filter((a) => {
    if (f.sports.length && !f.sports.includes(a.sport)) return false;
    if (f.within !== undefined && (a.distanceKm ?? 0) > f.within) return false;
    if (f.when === "today" && a.status === "closed") return false;
    if (f.availableNow && a.status !== "available") return false;
    if (f.liveNow && a.status !== "live") return false;
    if (f.amenities.length && !f.amenities.every((x) => a.amenities.includes(x))) return false;
    if (f.setting && (f.setting === "indoor") !== a.indoor) return false;
    if (f.price === "low" && a.priceFrom.amount >= PRICE_LOW) return false;
    if (f.price === "mid" && (a.priceFrom.amount < PRICE_LOW || a.priceFrom.amount > PRICE_HIGH)) return false;
    if (f.price === "high" && a.priceFrom.amount <= PRICE_HIGH) return false;
    if (f.payment && a.paymentMode !== f.payment) return false;
    if (f.verified && !a.verified) return false;
    return true;
  });
}

/** How many filters are on, for the badge on the filter button. The sport chips count as one. */
export function activeCount(f: Filters): number {
  return (f.sports.length ? 1 : 0) + (f.within ? 1 : 0) + (f.when ? 1 : 0) + (f.availableNow ? 1 : 0) + (f.liveNow ? 1 : 0)
    + (f.amenities.length ? 1 : 0) + (f.setting ? 1 : 0) + (f.price ? 1 : 0) + (f.payment ? 1 : 0) + (f.verified ? 1 : 0);
}

export const toggleIn = <X,>(list: X[], x: X): X[] => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);
