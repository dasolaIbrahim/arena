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
