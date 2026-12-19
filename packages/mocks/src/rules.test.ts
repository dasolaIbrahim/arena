import { describe, expect, it } from "vitest";
import { afterNoShow, paystackFee, priceBreakdown, refundPreview, refundShare } from "./rules";

describe("price", () => {
  it("adds the 3 % service fee: ₦12,500 → ₦12,875", () => {
    const p = priceBreakdown(1250000, { online: true });
    expect(p.serviceFee.amount).toBe(37500);
    expect(p.total.amount).toBe(1287500);
    expect(p.ownerNet?.amount).toBe(1250000 - 62500);
  });
  it("takes no commission on cash", () => {
    expect(priceBreakdown(1250000, { online: false }).commission?.amount).toBe(0);
  });
});

describe("Paystack fee", () => {
  it("1.5 % + ₦100 from ₦2,500, up to the naira", () => expect(paystackFee(1287500)).toBe(29400));
  it("no ₦100 under ₦2,500", () => expect(paystackFee(200000)).toBe(3000));
  it("caps at ₦2,000", () => expect(paystackFee(50000000)).toBe(200000));
});

describe("refund table (BRD)", () => {
  it.each([
    ["flexible", 3, 1],
    ["flexible", 1, 0],
    ["moderate", 30, 1],
    ["moderate", 5, 0.5],
    ["strict", 50, 0.5],
    ["strict", 47, 0],
  ] as const)("%s, %d h before → %d", (preset, h, share) => expect(refundShare(preset, h)).toBe(share));

  it("the player who cancels pays the Paystack fee", () => {
    const r = refundPreview({ totalKobo: 1287500, paid: true, preset: "moderate", hoursBefore: 30, cancelledBy: "player" });
    expect(r.youGetBack.amount).toBe(1287500 - paystackFee(1287500));
  });
  it("refunds come in whole naira", () => {
    const r = refundPreview({ totalKobo: 1287500, paid: true, preset: "moderate", hoursBefore: 5, cancelledBy: "player" });
    expect(r.refundable.amount % 100).toBe(0);
    expect(r.youGetBack.amount % 100).toBe(0);
  });
  it("owner cancels → everything back", () => {
    const r = refundPreview({ totalKobo: 1287500, paid: true, preset: "strict", hoursBefore: 1, cancelledBy: "owner" });
    expect(r.youGetBack.amount).toBe(1287500);
  });
  it("nothing paid → nothing back", () => {
    expect(refundPreview({ totalKobo: 1287500, paid: false, preset: "flexible", hoursBefore: 30, cancelledBy: "player" }).youGetBack.amount).toBe(0);
  });
});

describe("strikes", () => {
  it("second pay-at-venue no-show in 30 days → prepay", () => expect(afterNoShow({ paymentMode: "pay_at_venue", strikesIn30Days: 1 })).toEqual({ strikes: 2, prepayRequired: true }));
  it("prepaid no-show → no strike", () => expect(afterNoShow({ paymentMode: "prepay", strikesIn30Days: 0 })).toEqual({ strikes: 0, prepayRequired: false }));
});
