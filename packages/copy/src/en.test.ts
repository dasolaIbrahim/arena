import { describe, expect, it } from "vitest";
import { en, plural } from "./en";

describe("@arena/copy", () => {
  it("plurals", () => {
    expect(plural(1, "slot", "slots")).toBe("1 slot");
    expect(en.status.slotsLeft(3)).toBe("3 slots left today");
  });
  it("reads statuses the docs/07 way", () => {
    expect(en.status.live(8)).toBe("Live · 8 playing");
    expect(en.hold.ended("Pitch A", "7 pm")).toBe("Your hold ended. Pitch A at 7 pm is still free.");
  });
  it("has no exclamation marks, emoji or full stops in headlines", () => {
    const all = JSON.stringify(en);
    expect(all).not.toMatch(/!/);
    // © and ® are type, not emoji (the website footer's "© 2026 ARENA · Lagos"); Unicode counts them as pictographs.
    expect(all.replace(/[\u00A9\u00AE]/g, "")).not.toMatch(/\p{Extended_Pictographic}/u);
    expect(en.home.title).not.toMatch(/\.$/);
  });
});
