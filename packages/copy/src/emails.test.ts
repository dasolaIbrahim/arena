import { describe, expect, it } from "vitest";
import { emails } from "./emails";

// The email words keep the brand's rules (docs/15 §7, docs/07) and the owner's: links only, never a one-time code; nothing an
// owner makes waits for review; every booking is paid online when it is made (23 Dec 2026, 01:49); payouts every day.
const static_ = Object.values(emails)
  .map((t) => (t && typeof t === "object" && "headline" in t ? (t as { headline: unknown }).headline : undefined))
  .filter((h): h is string => typeof h === "string");
const made = [
  emails.reminder.headline("6 pm"),
  emails.tournamentTomorrow.headline("9:40 am"),
  emails.results.headline("Agege Rovers"),
  emails.award.headline("Four weeks in a row"),
  emails.referral.headline("₦1,000"),
  emails.arenaLive.headline("Surulere"),
  emails.newBooking.headline("Tonight", "8 pm"),
  emails.payout.headline("₦68,120"),
];

describe("@arena/copy emails", () => {
  it("has a headline for every email: capitals, six words at most, no full stop", () => {
    // 28 emails; an arena's news carries the arena's own title instead (their words, sentence case).
    expect(static_.length + made.length).toBe(27);
    for (const h of [...static_, ...made]) {
      expect(h, h).toBe(h.toUpperCase());
      expect(h.trim().split(/\s+/).length, h).toBeLessThanOrEqual(6);
      expect(h, h).not.toMatch(/[.!]$/);
    }
  });
  it("has no exclamation marks or emoji", () => {
    const all = JSON.stringify(emails);
    expect(all).not.toMatch(/!/);
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
  });
  it("never asks for cash, a code or a wait", () => {
    const all = JSON.stringify(emails);
    expect(all).not.toMatch(/pay(ing)? at the (arena|venue)|\bcash\b|pay later|reserve now|one-time|\bOTP\b|verification code|in review|pending approval/i);
  });
});
