import { describe, expect, it } from "vitest";
import { dateLong, dateShort, dayTime, hour, km, metres, naira, nairaParts, phone, time, timeRange } from "./index";

describe("@arena/format", () => {
  it("formats naira from kobo, ₦ before the number, kobo only when non-zero", () => {
    expect(naira(1250000)).toBe("₦12,500");
    expect(naira(643750)).toBe("₦6,437.50");
    expect(naira(-300000)).toBe("-₦3,000");
    expect(nairaParts(1287500)).toEqual({ symbol: "₦", amount: "12,875" });
  });

  it("writes times the way people say them (brand book p 56)", () => {
    expect(time("19:00")).toBe("7 pm");
    expect(time("19:30")).toBe("7:30 pm");
    expect(time("09:05")).toBe("9:05 am");
    expect(time("12:00")).toBe("midday");
    expect(time("00:00")).toBe("midnight");
    expect(timeRange("19:00", "20:00")).toBe("7 pm to 8 pm");
    expect(hour("18:30")).toBe("6 pm");
  });

  it("formats dates", () => {
    const d = new Date(2026, 11, 18, 19, 0);
    expect(dateShort(d)).toBe("Fri 18 Dec");
    expect(dateLong(d)).toBe("Friday 18 December");
    expect(dayTime(d, "19:00")).toBe("Friday, 7 pm");
  });

  it("formats distance and phone", () => {
    expect(km(2.43)).toBe("2.4 km");
    expect(km(12.6)).toBe("13 km");
    expect(metres(640.4)).toBe("640 m");
    expect(phone("+2348031234417")).toBe("0803 123 4417");
  });
});

import { arenaName, clock, clockRange, countdown, day, dayMonth, monthName, weekday, lagosHHMM, perHour, rating, when } from "./index";

describe("@arena/format · instants in Lagos time", () => {
  // 18:00 UTC is 7 pm in Lagos.
  const seven = "2026-12-18T18:00:00.000Z";
  const eight = "2026-12-18T19:00:00.000Z";

  it("shows API instants on the Lagos clock", () => {
    expect(lagosHHMM(seven)).toBe("19:00");
    expect(clock(seven)).toBe("7 pm");
    expect(clockRange(seven, eight)).toBe("7 pm to 8 pm");
    expect(day(seven)).toBe("Fri 18 Dec");
  });

  it("crosses midnight on the Lagos calendar, not UTC", () => {
    expect(day("2026-12-18T23:30:00.000Z")).toBe("Sat 19 Dec");
  });

  it("says tonight, today, tomorrow, then the date", () => {
    const now = new Date("2026-12-18T09:00:00.000Z");
    expect(when(seven, now)).toBe("Tonight");
    expect(when("2026-12-18T10:00:00.000Z", now)).toBe("Today");
    expect(when("2026-12-19T18:00:00.000Z", now)).toBe("Tomorrow");
    expect(when("2026-12-21T18:00:00.000Z", now)).toBe("Mon 21 Dec");
  });

  it("counts down the hold and never goes negative", () => {
    expect(countdown(581_000)).toBe("9:41");
    expect(countdown(59_400)).toBe("1:00");
    expect(countdown(-5)).toBe("0:00");
  });

  it("names arenas, prices per hour and ratings", () => {
    expect(arenaName({ name: "Pitch A", venueName: "Legends Court" })).toBe("Pitch A · Legends Court");
    expect(arenaName({ name: "The Cage" })).toBe("The Cage");
    expect(dayMonth("2026-01-04T10:00:00Z")).toBe("4 Jan");
    // 3 Jan 2026 is a Saturday; 23:30 UTC on Friday is already Saturday in Lagos.
    expect(weekday("2026-01-03T10:00:00Z")).toBe("Saturday");
    expect(monthName("2026-11")).toBe("November");
    expect(weekday("2026-01-02T23:30:00Z")).toBe("Saturday");
    expect(dayMonth("2026-12-31T23:30:00Z")).toBe("1 Jan");
    expect(perHour(1_250_000)).toBe("₦12,500/hr");
    expect(rating(4.75)).toBe("4.8");
  });
});
