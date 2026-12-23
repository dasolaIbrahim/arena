// Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the player's invites and the owner's
// referred owners, and a code entered by someone new.
// TODO(api): GET /me/referral → PlayerReferral · POST /me/referral/redeem {code} → PlayerReferral (unknown_code,
// code_used) · GET /merchant/referral → OwnerReferral · POST /merchant/referral/redeem {code} (HANDOFF §3, Referrals;
// shapes in packages/mocks/src/fixtures.referral.ts). Reads the fixtures with
// the mock's latency and network scenarios; a redeemed code stays in this session's memory until the endpoint exists.
// The history is the typed api's own call: GET /me/referrals and GET /merchant/referrals (packages/api/src/referral.ts).
import { useMutation, useQuery } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { NEW_OWNER_REFERRAL, NEW_PLAYER_REFERRAL, OWNER_REFERRAL, PLAYER_REFERRAL, REFERRAL_REWARD, is, referralCode, type OwnerReferral, type PlayerReferral } from "@arena/mocks";
import { net } from "@/features/tournaments/data";
import { currentOwnerName, isNewOwner } from "@/features/merchant/arenas";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";

export type Role = "player" | "owner";
/** "₦1,000": what a player's friend gets off, and what the player earns when they play. */
export const playerReward = () => naira(REFERRAL_REWARD.player.amount);

const freshPlayer = () => is("new_user") || is("empty_everything");
const freshOwner = () => is("new_user") || is("empty_everything") || isNewOwner();

/** Codes entered on this phone (the mock's memory for POST /me/referral/redeem). */
const entered: Partial<Record<Role, string>> = {};

function playerReferral(firstName?: string): PlayerReferral {
  const base = freshPlayer() ? { ...NEW_PLAYER_REFERRAL, code: firstName ? referralCode(firstName, NEW_PLAYER_REFERRAL.code.slice(-3)) : NEW_PLAYER_REFERRAL.code } : PLAYER_REFERRAL;
  const code = entered.player;
  return code && base.canRedeem ? { ...base, canRedeem: false, redeemed: { code, value: REFERRAL_REWARD.player } } : structuredClone(base);
}

function ownerReferral(): OwnerReferral {
  const base = freshOwner() ? { ...NEW_OWNER_REFERRAL, code: referralCode(currentOwnerName(), NEW_OWNER_REFERRAL.code.slice(-3)) } : OWNER_REFERRAL;
  const code = entered.owner;
  return code && base.canRedeem ? { ...base, canRedeem: false, redeemed: { code, freeDays: REFERRAL_REWARD.ownerFreeDays } } : structuredClone(base);
}

export const referralKeys = { player: ["referral", "player"] as const, owner: ["referral", "owner"] as const };

/** The signed-in player's code, invites and credit. A new player's code is built from their first name. */
export function usePlayerReferral() {
  const name = useApp((s) => s.session?.user.name);
  return useQuery({ queryKey: [...referralKeys.player, name ?? ""], queryFn: () => net(() => playerReferral(name)) });
}

/** The owner's code, how many owners they invited and the free days earned. */
export const useOwnerReferral = () => useQuery({ queryKey: referralKeys.owner, queryFn: () => net(ownerReferral) });

/**
 * Who the player invited and where each one stands, newest first. A call of its own, asked beside the summary: the code and
 * the figures show as soon as they are in, the rows load under them, and a failed history keeps both. The screen shows it
 * only when the summary says someone was invited.
 */
export const usePlayerHistory = () => useQuery({ queryKey: [...referralKeys.player, "history"], queryFn: () => api().referral.history() });
/** The owners this owner invited and where each one stands, newest first. */
export const useOwnerHistory = () => useQuery({ queryKey: [...referralKeys.owner, "history"], queryFn: () => api().merchant.referralHistory() });

// ── Entering a code ──────────────────────────────────────────────────────────────────────────────────────────────
export type RedeemFail = keyof typeof en.referral.errors;
export class RedeemError extends Error {
  constructor(readonly reason: RedeemFail) { super(reason); }
}

/** Capitals, no spaces: what the field shows as you type. */
export const cleanCode = (raw: string) => raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 15);

/**
 * The mock of POST /me/referral/redeem: "USED000" has been used; anything that isn't a word of 2 to 12 letters and
 * three digits is unknown; your own code is unknown too. Otherwise the code is yours, and the screen's data updates.
 */
export async function redeemCode(raw: string, role: Role = "player"): Promise<void> {
  const code = cleanCode(raw);
  await net(() => {
    if (code === "USED000") throw new RedeemError("used");
    const own = role === "player" ? playerReferral().code : ownerReferral().code;
    if (!/^[A-Z]{2,12}\d{3}$/.test(code) || code === own) throw new RedeemError("unknown");
    entered[role] = code;
  });
  await queryClient.invalidateQueries({ queryKey: ["referral", role] });
}

export const useRedeem = (role: Role) => useMutation({ mutationFn: (code: string) => redeemCode(code, role) });

/** The words for a failed code: unknown, used, or the network's own error. */
export function redeemError(e: unknown): string | undefined {
  if (!e) return undefined;
  if (e instanceof RedeemError) return en.referral.errors[e.reason];
  return en.errors[e instanceof ApiError ? e.code : "server_error"];
}
