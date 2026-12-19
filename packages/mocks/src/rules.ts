// The BRD v1.1 money and policy rules, mirrored for the mocks only (docs/00 §rules, docs/08). The real numbers come from the
// API; screens never compute money. Values the BRD leaves open are marked ASSUMPTION and logged in docs/DECISIONS.md.
import type { CancellationPreset, Money, PriceBreakdown, RefundPreview } from "@arena/api";

export const naira = (kobo: number): Money => ({ amount: Math.round(kobo), currency: "NGN" });

/** ASSUMPTION: the player's service fee is 3 % of the slot (₦12,500 → ₦375, as in the approved tiles). */
export const SERVICE_FEE_RATE = 0.03;
/** ASSUMPTION: ARENA's commission on Paystack payments is 5 % of the slot, taken from the owner's side. Cash bookings pay none. */
export const COMMISSION_RATE = 0.05;
/** The slot hold while checking out (BRD: 10 minutes). */
export const HOLD_MINUTES = 10;
/** Pay-at-venue no-shows: 2 strikes in 30 days → prepay required for 60 days (BRD). */
export const STRIKE_WINDOW_DAYS = 30;
export const PREPAY_DAYS = 60;
export const STRIKES_FOR_PREPAY = 2;

export function priceBreakdown(slotKobo: number, opts: { online: boolean }): PriceBreakdown {
  const serviceFee = Math.round(slotKobo * SERVICE_FEE_RATE);
  const commission = opts.online ? Math.round(slotKobo * COMMISSION_RATE) : 0;
  return {
    slot: naira(slotKobo),
    serviceFee: naira(serviceFee),
    total: naira(slotKobo + serviceFee),
    commission: naira(commission),
    ownerNet: naira(slotKobo - commission),
  };
}

/**
 * Paystack Nigeria, local cards: 1.5 % + ₦100, the ₦100 waived under ₦2,500, capped at ₦2,000. In kobo.
 * ASSUMPTION: refunds settle in whole naira, so the fee rounds up to the naira and players never see kobo.
 */
export function paystackFee(totalKobo: number): number {
  const pct = totalKobo * 0.015;
  const flat = totalKobo >= 250000 ? 10000 : 0;
  return Math.min(toNaira(pct + flat, "up"), 200000);
}

/** Kobo to whole naira (still in kobo): up for fees, nearest for refund shares. */
const toNaira = (kobo: number, way: "up" | "nearest") => (way === "up" ? Math.ceil(kobo / 100) : Math.round(kobo / 100)) * 100;

/** The share of the total the policy refunds, by hours left before the slot starts. */
export function refundShare(preset: CancellationPreset, hoursBefore: number): number {
  switch (preset) {
    case "flexible":
      return hoursBefore >= 2 ? 1 : 0;
    case "moderate":
      return hoursBefore >= 24 ? 1 : 0.5;
    case "strict":
      return hoursBefore >= 48 ? 0.5 : 0;
  }
}

const POLICY_LINE: Record<CancellationPreset, string> = {
  flexible: "Flexible: full refund up to 2 hours before",
  moderate: "Moderate: full refund up to 24 hours before, then half",
  strict: "Strict: half back up to 48 hours before, then nothing",
};
export const policyLine = (p: CancellationPreset) => POLICY_LINE[p];

/**
 * What the player gets back if they cancel now. Who cancels pays the Paystack fee: the player when they cancel, nobody when the
 * owner cancels (full refund). Nothing paid (pay at venue) → nothing to refund.
 */
export function refundPreview(input: { totalKobo: number; paid: boolean; preset: CancellationPreset; hoursBefore: number; cancelledBy: "player" | "owner" }): RefundPreview {
  if (!input.paid) return { refundable: naira(0), paystackFee: naira(0), youGetBack: naira(0), reasonLine: "You haven't paid, so there's nothing to refund" };
  if (input.cancelledBy === "owner") {
    return { refundable: naira(input.totalKobo), paystackFee: naira(0), youGetBack: naira(input.totalKobo), reasonLine: "The arena cancelled, so you get everything back" };
  }
  const share = refundShare(input.preset, input.hoursBefore);
  const refundable = toNaira(input.totalKobo * share, "nearest");
  const fee = refundable > 0 ? Math.min(paystackFee(input.totalKobo), refundable) : 0;
  return { refundable: naira(refundable), paystackFee: naira(fee), youGetBack: naira(refundable - fee), reasonLine: policyLine(input.preset) };
}

/** Strike count after a pay-at-venue no-show, and whether prepay is now required. Prepaid no-shows get no strike. */
export function afterNoShow(input: { paymentMode: "prepay" | "pay_at_venue"; strikesIn30Days: number }): { strikes: number; prepayRequired: boolean } {
  if (input.paymentMode === "prepay") return { strikes: input.strikesIn30Days, prepayRequired: input.strikesIn30Days >= STRIKES_FOR_PREPAY };
  const strikes = Math.min(input.strikesIn30Days + 1, STRIKES_FOR_PREPAY);
  return { strikes, prepayRequired: strikes >= STRIKES_FOR_PREPAY };
}
