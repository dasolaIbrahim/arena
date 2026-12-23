// Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"). Numbers and names only: every word is
// in en.referral. Read through apps/mobile/src/features/referral/data.ts and apps/web/features/merchant/data-referrals.ts.
//
// The rules are the studio's defaults until the owner confirms them (docs/brain/decisions.md, 22 Dec 2026, 14:45):
// a friend who signs up with a player's code gets ₦1,000 off their first paid game; the player gets ₦1,000 credit when
// that first game is played (not at sign-up), and it comes off their next booking at checkout by itself. An owner who
// brings another owner gives them a month with no ARENA fee, and earns a fee-free month when the new arena's first
// booking lands. One code per new account. Codes are the first name (players) or the business's first word (owners)
// in capitals, then three digits: TOBI284, LEGENDS284.
//
// TODO(api): GET /me/referral → PlayerReferral. POST /me/referral/redeem {code} → PlayerReferral (unknown_code,
// code_used). GET /owner/referral → OwnerReferral. The server counts the money; the UI never adds it up.
//
// The history (owner, 23 Dec 2026, about 01:57: "show referal history in the refer screens") is its own call, the typed
// api's `referral.history()` and `merchant.referralHistory()` (packages/api/src/referral.ts); the summaries here carry
// only the counts above it. An invite lapses after 30 days if nobody uses it (a studio default until the owner confirms).
import { isPendingReferral, type Money, type OwnerReferralEntry, type PlayerReferralEntry, type ReferralStage } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

const kobo = (naira: number): Money => ({ amount: Math.round(naira * 100), currency: "NGN" });

/** What a referral is worth: ₦1,000 each way for players, 30 fee-free days each way for owners. */
export const REFERRAL_REWARD = { player: kobo(1000), ownerFreeDays: 30 } as const;

/** A code the player entered when they joined, and what it is worth to them. */
export interface RedeemedCode { code: string; value: Money }

export interface PlayerReferral {
  code: string;
  /** Credit waiting for the next booking. */
  credit: Money;
  /** Everything this code has earned, from the server. */
  earned: Money;
  /** Everyone invited, whatever became of them. */
  invited: number;
  /** Of those, how many are still on the way to a reward (invited, joined or booked, not expired). */
  pending: number;
  /** A new account that hasn't redeemed a code or played a paid game yet can still enter one. */
  canRedeem: boolean;
  redeemed?: RedeemedCode;
}

export interface OwnerReferral {
  code: string;
  /** Fee-free days earned so far. */
  freeDays: number;
  /** Every owner invited, whatever became of them. */
  invited: number;
  /** Of those, how many are still on the way to a free month. */
  pending: number;
  canRedeem: boolean;
  redeemed?: { code: string; freeDays: number };
}

/** "TOBI" + "284" → TOBI284: the first word in capitals, letters only, at most 12, then the digits. */
export function referralCode(name: string, digits: string): string {
  const word = (name.trim().split(/\s+/)[0] ?? "").normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 12);
  return `${word || "ARENA"}${digits}`;
}

// ── The histories ────────────────────────────────────────────────────────────────────────────────────────────────
// Newest first, as the server sends them. A contact is already masked ("0803 ••• 4521"): the server does that, and a
// name appears only once the person has joined. `at` is when the entry reached its stage; an expired one lapsed 30
// days after the invite.
const day = (n: number, hhmm: string) => at(lagosDay(n), hhmm);

/** Tobi's nine: two have played (₦2,000 earned), one has booked, two joined, two are waiting and two have lapsed. */
export const PLAYER_REFERRAL_HISTORY: PlayerReferralEntry[] = [
  { id: "inv_3", name: "Dayo Okafor", stage: "joined", at: day(-1, "12:05") },
  { id: "inv_1", name: "Seun Bakare", stage: "earned", at: day(-2, "19:40"), reward: kobo(1000) },
  { id: "inv_5", name: "Bimpe Salako", stage: "active", at: day(-3, "09:20"), reward: kobo(1000) },
  { id: "inv_4", contact: "0803 ••• 4521", stage: "invited", at: day(-4, "20:30") },
  { id: "inv_2", name: "Kemi Adebayo", stage: "earned", at: day(-9, "18:10"), reward: kobo(1000) },
  { id: "inv_6", contact: "ife•••@gmail.com", stage: "invited", at: day(-12, "11:45") },
  { id: "inv_7", contact: "0907 ••• 1186", stage: "expired", at: day(-16, "09:00") },
  { id: "inv_8", name: "Chidi Eze", stage: "joined", at: day(-20, "17:15") },
  { id: "inv_9", contact: "ju•••@gmail.com", stage: "expired", at: day(-27, "09:00") },
];

/** Legends Court's seven: one arena has had its first booking (30 free days earned), one is live, one signed up, two are waiting and two have lapsed. */
export const OWNER_REFERRAL_HISTORY: OwnerReferralEntry[] = [
  { id: "ref_2", name: "Ngozi Eze", arena: "Eze Courts, Ajah", stage: "joined", at: day(-1, "10:15") },
  { id: "ref_3", contact: "0802 ••• 7731", stage: "invited", at: day(-2, "14:20") },
  { id: "ref_4", name: "Tunde Lawal", arena: "Lawal Pitch, Isolo", stage: "active", at: day(-3, "16:30"), freeDays: REFERRAL_REWARD.ownerFreeDays },
  { id: "ref_1", name: "Kola Bankole", arena: "Bankole Arena, Ojodu", stage: "earned", at: day(-6, "18:00"), freeDays: REFERRAL_REWARD.ownerFreeDays },
  { id: "ref_5", contact: "ad•••@gmail.com", stage: "invited", at: day(-9, "10:40") },
  { id: "ref_6", contact: "0813 ••• 9020", stage: "expired", at: day(-17, "09:00") },
  { id: "ref_7", contact: "mi•••@arenamail.ng", stage: "expired", at: day(-28, "09:00") },
];

const pendingOf = (entries: ReadonlyArray<{ stage: ReferralStage }>) => entries.filter((e) => isPendingReferral(e.stage)).length;

/** Tobi has invited nine people: two have played (₦2,000 earned and waiting), five are still on the way, two lapsed. */
export const PLAYER_REFERRAL: PlayerReferral = {
  code: "TOBI284",
  credit: kobo(2000),
  earned: kobo(2000),
  invited: PLAYER_REFERRAL_HISTORY.length,
  pending: pendingOf(PLAYER_REFERRAL_HISTORY),
  canRedeem: false,
};

/** A new player: their code, no one invited yet, and a code of their own still to enter. */
export const NEW_PLAYER_REFERRAL: PlayerReferral = {
  code: "TOBI731",
  credit: kobo(0),
  earned: kobo(0),
  invited: 0,
  pending: 0,
  canRedeem: true,
};

/** Legends Court has invited seven owners: one arena has its first booking (30 free days earned), four are still on the way, two lapsed. */
export const OWNER_REFERRAL: OwnerReferral = {
  code: "LEGENDS284",
  freeDays: 30,
  invited: OWNER_REFERRAL_HISTORY.length,
  pending: pendingOf(OWNER_REFERRAL_HISTORY),
  canRedeem: false,
};

/** A new owner: a code (rebuilt from their business name on screen), no one invited yet. */
export const NEW_OWNER_REFERRAL: OwnerReferral = {
  code: "ARENA507",
  freeDays: 0,
  invited: 0,
  pending: 0,
  canRedeem: true,
};
