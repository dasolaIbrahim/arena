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
import type { Money } from "@arena/api";
import { lagosDay } from "./fixtures.history";
import { at } from "./showcase";

const kobo = (naira: number): Money => ({ amount: Math.round(naira * 100), currency: "NGN" });

/** What a referral is worth: ₦1,000 each way for players, 30 fee-free days each way for owners. */
export const REFERRAL_REWARD = { player: kobo(1000), ownerFreeDays: 30 } as const;

/** Invited (not joined yet) → joined (signed up, no game yet) → played (first game played, credit added). */
export type InviteStatus = "waiting" | "joined" | "played";
export interface Invite { id: string; name: string; status: InviteStatus; /** When it reached this status. */ at: string }

/** A code the player entered when they joined, and what it is worth to them. */
export interface RedeemedCode { code: string; value: Money }

export interface PlayerReferral {
  code: string;
  /** Credit waiting for the next booking. */
  credit: Money;
  /** Everything this code has earned, from the server. */
  earned: Money;
  invites: Invite[];
  /** A new account that hasn't redeemed a code or played a paid game yet can still enter one. */
  canRedeem: boolean;
  redeemed?: RedeemedCode;
}

/** Signed up with the code → their arena is live → its first booking landed (the free month is earned). */
export type OwnerReferralStatus = "signed_up" | "live" | "first_booking";
export interface ReferredOwner { id: string; name: string; arena: string; status: OwnerReferralStatus; at: string }

export interface OwnerReferral {
  code: string;
  /** Fee-free days earned so far. */
  freeDays: number;
  referred: ReferredOwner[];
  canRedeem: boolean;
  redeemed?: { code: string; freeDays: number };
}

/** "TOBI" + "284" → TOBI284: the first word in capitals, letters only, at most 12, then the digits. */
export function referralCode(name: string, digits: string): string {
  const word = (name.trim().split(/\s+/)[0] ?? "").normalize("NFD").replace(/[^A-Za-z]/g, "").toUpperCase().slice(0, 12);
  return `${word || "ARENA"}${digits}`;
}

/** Tobi has brought four people: two have played (₦2,000 earned and waiting), one joined, one not yet. */
export const PLAYER_REFERRAL: PlayerReferral = {
  code: "TOBI284",
  credit: kobo(2000),
  earned: kobo(2000),
  invites: [
    { id: "inv_1", name: "Seun Bakare", status: "played", at: at(lagosDay(-2), "19:40") },
    { id: "inv_2", name: "Kemi Adebayo", status: "played", at: at(lagosDay(-9), "18:10") },
    { id: "inv_3", name: "Dayo Okafor", status: "joined", at: at(lagosDay(-1), "12:05") },
    { id: "inv_4", name: "Ifeoma Nwosu", status: "waiting", at: at(lagosDay(-4), "20:30") },
  ],
  canRedeem: false,
};

/** A new player: their code, no one invited yet, and a code of their own still to enter. */
export const NEW_PLAYER_REFERRAL: PlayerReferral = {
  code: "TOBI731",
  credit: kobo(0),
  earned: kobo(0),
  invites: [],
  canRedeem: true,
};

/** Legends Court has brought two owners: one arena has its first booking (30 free days earned), one is signed up. */
export const OWNER_REFERRAL: OwnerReferral = {
  code: "LEGENDS284",
  freeDays: 30,
  referred: [
    { id: "ref_1", name: "Kola Bankole", arena: "Bankole Arena, Ojodu", status: "first_booking", at: at(lagosDay(-6), "18:00") },
    { id: "ref_2", name: "Ngozi Eze", arena: "Eze Courts, Ajah", status: "signed_up", at: at(lagosDay(-1), "10:15") },
  ],
  canRedeem: false,
};

/** A new owner: a code (rebuilt from their business name on screen), no one brought yet. */
export const NEW_OWNER_REFERRAL: OwnerReferral = {
  code: "ARENA507",
  freeDays: 0,
  referred: [],
  canRedeem: true,
};
