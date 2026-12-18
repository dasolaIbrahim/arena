import { describe, expect, it } from "vitest";
import { Arena, Booking, User } from "@arena/api";
import { ARENAS, ME, demoBooking } from "./fixtures";

describe("fixtures honour the API contract", () => {
  it("has 30 arenas that all parse", () => {
    expect(ARENAS).toHaveLength(30);
    for (const a of ARENAS) expect(() => Arena.parse(a)).not.toThrow();
  });
  it("has unique ids and slugs", () => {
    expect(new Set(ARENAS.map((a) => a.id)).size).toBe(30);
    expect(new Set(ARENAS.map((a) => a.slug)).size).toBe(30);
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
  it("parses the player and the demo booking", () => {
    expect(() => User.parse(ME)).not.toThrow();
    const b = demoBooking(ARENAS[0]!);
    expect(() => Booking.parse(b)).not.toThrow();
    expect(b.code).toBe("ARN-7Q2K");
  });
});
