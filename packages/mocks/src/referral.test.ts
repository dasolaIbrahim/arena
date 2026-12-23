// The referral histories (owner, 23 Dec 2026, about 01:57: "show referal history in the refer screens"): they honour the
// contract, agree with the summaries above them, and show every stage, so the prototype is full by default.
import { describe, expect, it } from "vitest";
import { OwnerReferralEntry, PlayerReferralEntry, REFERRAL_STAGES, isPendingReferral } from "@arena/api";
import { createMockClient } from "./client";
import { OWNER_REFERRAL, OWNER_REFERRAL_HISTORY, PLAYER_REFERRAL, PLAYER_REFERRAL_HISTORY, REFERRAL_REWARD } from "./fixtures.referral";
import { setScenarios } from "./scenarios";

const both = [
  ["player", PLAYER_REFERRAL_HISTORY] as const,
  ["owner", OWNER_REFERRAL_HISTORY] as const,
];

describe("referral history fixtures", () => {
  it("parse with the api's schemas", () => {
    for (const e of PLAYER_REFERRAL_HISTORY) expect(() => PlayerReferralEntry.parse(e)).not.toThrow();
    for (const e of OWNER_REFERRAL_HISTORY) expect(() => OwnerReferralEntry.parse(e)).not.toThrow();
  });
  it.each(both)("the %s's history has 6 to 10 entries, every stage once at least, newest first", (_who, history) => {
    expect(history.length).toBeGreaterThanOrEqual(6);
    expect(history.length).toBeLessThanOrEqual(10);
    expect(new Set(history.map((e) => e.stage))).toEqual(new Set(REFERRAL_STAGES));
    const times = history.map((e) => Date.parse(e.at));
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(new Set(history.map((e) => e.id)).size).toBe(history.length);
  });
  it.each(both)("the %s's history shows a name once they have joined and a masked contact before", (_who, history) => {
    for (const e of history) {
      const joined = e.stage !== "invited" && e.stage !== "expired";
      if (joined) { expect(e.name).toBeTruthy(); expect(e.contact).toBeUndefined(); }
      else { expect(e.name).toBeUndefined(); expect(e.contact).toContain("•"); }
    }
  });
  it("the player's summary agrees with the history: the count, the pending and the money earned", () => {
    expect(PLAYER_REFERRAL.invited).toBe(PLAYER_REFERRAL_HISTORY.length);
    expect(PLAYER_REFERRAL.pending).toBe(PLAYER_REFERRAL_HISTORY.filter((e) => isPendingReferral(e.stage)).length);
    const earned = PLAYER_REFERRAL_HISTORY.filter((e) => e.stage === "earned").reduce((sum, e) => sum + (e.reward?.amount ?? 0), 0);
    expect(PLAYER_REFERRAL.earned.amount).toBe(earned);
    // A booked friend's ₦1,000 is due, and every reward is the programme's ₦1,000.
    for (const e of PLAYER_REFERRAL_HISTORY.filter((x) => x.stage === "active" || x.stage === "earned")) expect(e.reward).toEqual(REFERRAL_REWARD.player);
  });
  it("the owner's summary agrees with the history: the count, the pending and the free days earned", () => {
    expect(OWNER_REFERRAL.invited).toBe(OWNER_REFERRAL_HISTORY.length);
    expect(OWNER_REFERRAL.pending).toBe(OWNER_REFERRAL_HISTORY.filter((e) => isPendingReferral(e.stage)).length);
    const days = OWNER_REFERRAL_HISTORY.filter((e) => e.stage === "earned").reduce((sum, e) => sum + (e.freeDays ?? 0), 0);
    expect(OWNER_REFERRAL.freeDays).toBe(days);
  });
  it("only a reward on the way or paid carries an amount", () => {
    for (const e of PLAYER_REFERRAL_HISTORY) expect(e.reward !== undefined).toBe(e.stage === "active" || e.stage === "earned");
    for (const e of OWNER_REFERRAL_HISTORY) expect(e.freeDays !== undefined).toBe(e.stage === "active" || e.stage === "earned");
  });
});

describe("the mock client's referral history", () => {
  it("serves both histories by default, and none for a new player or owner", async () => {
    setScenarios([]);
    const client = createMockClient();
    expect((await client.referral.history()).items).toHaveLength(PLAYER_REFERRAL_HISTORY.length);
    expect((await client.merchant.referralHistory()).items).toHaveLength(OWNER_REFERRAL_HISTORY.length);
    setScenarios(["new_user"]);
    expect((await client.referral.history()).items).toEqual([]);
    setScenarios(["merchant_new"]);
    expect((await client.merchant.referralHistory()).items).toEqual([]);
    setScenarios(["offline"]);
    await expect(client.referral.history()).rejects.toMatchObject({ code: "offline" });
    setScenarios([]);
  });
});
