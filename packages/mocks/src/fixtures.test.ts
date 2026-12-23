import { describe, expect, it } from "vitest";
import { Arena, Booking, User } from "@arena/api";
import { ARENAS, ME, demoBooking } from "./fixtures";
import { earnings } from "./fixtures.merchant";
import { BALANCE, PAYOUTS } from "./fixtures.merchant-web";

describe("fixtures honour the API contract", () => {
  it("has 32 arenas that all parse", () => {
    expect(ARENAS).toHaveLength(32);
    for (const a of ARENAS) expect(() => Arena.parse(a)).not.toThrow();
  });
  it("has unique ids and slugs", () => {
    expect(new Set(ARENAS.map((a) => a.id)).size).toBe(32);
    expect(new Set(ARENAS.map((a) => a.slug)).size).toBe(32);
  });
  it("leads with Legends Court, Pitch A, live with 8 playing at ₦12,500", () => {
    const a = ARENAS[0]!;
    expect([a.name, a.venueName, a.status, a.liveCount, a.priceWeekday.amount]).toEqual(["Pitch A", "Legends Court", "live", 8, 1_250_000]);
  });
  it("gives single-arena venues no venue name, and lists siblings for the rest", () => {
    const cage = ARENAS.find((a) => a.name === "The Cage")!;
    expect(cage.venueName).toBeUndefined();
    expect(cage.siblings).toBeUndefined();
    expect(ARENAS[0]!.siblings?.map((s) => s.name)).toEqual(["Pitch B", "Pitch C"]);
  });
  it("ends with the two 11-a-side arenas, so the older ids stay where they were", () => {
    const eleven = ARENAS.filter((a) => a.sport === "football11");
    expect(eleven.map((a) => a.id)).toEqual(["arena_31", "arena_32"]);
    expect(ARENAS.slice(0, 30).some((a) => a.sport === "football11")).toBe(false);
    expect(eleven.every((a) => a.photo && a.photos.length > 0)).toBe(true);
  });
  it("parses the player and the demo booking", () => {
    expect(() => User.parse(ME)).not.toThrow();
    const b = demoBooking(ARENAS[0]!);
    expect(() => Booking.parse(b)).not.toThrow();
    expect(b.code).toBe("ARN-7Q2K");
  });
  it("every booking is paid online: no arena or booking carries a way to pay at the arena", () => {
    expect(ARENAS.some((a) => "paymentMode" in a)).toBe(false);
    const b = demoBooking(ARENAS[0]!);
    expect("paymentMode" in b).toBe(false);
    expect(b.paid).toBe(true);
    expect(b.price.commission!.amount).toBeGreaterThan(0);
  });
  it("payouts are daily and every payment is held in escrow until its game is played", () => {
    // One payout a day, newest first: tomorrow's is scheduled, every earlier one is paid.
    const days = PAYOUTS.map((p) => Date.parse(p.at.slice(0, 10)) / 864e5);
    expect(PAYOUTS[0]!.status).toBe("scheduled");
    expect(PAYOUTS.slice(1).every((p) => p.status === "paid")).toBe(true);
    for (let i = 1; i < days.length; i++) expect(days[i - 1]! - days[i]!).toBe(1);
    // Every payout sums its lines, and none takes money back for a tournament or a split payment.
    for (const p of PAYOUTS) {
      expect(p.lines.reduce((t, l) => t + l.amount.amount, 0)).toBe(p.amount.amount);
      expect("method" in p).toBe(false);
      expect(p.lines.some((l) => (l.kind as string) === "tournament")).toBe(false);
    }
    // The phone's figures are the web's: what's released today goes out tomorrow, and what's unplayed is held.
    const e = earnings();
    expect(BALANCE.nextPayout.amount).toBe(e.nextPayout.amount);
    expect(BALANCE.nextPayout.amount).toBe(PAYOUTS[0]!.amount.amount);
    expect(BALANCE.held.amount).toBe(e.held.amount);
    expect(e.held.amount).toBeGreaterThan(0);
    expect(Date.parse(BALANCE.nextPayoutAt)).toBe(Date.parse(PAYOUTS[0]!.at));
  });
});
