// W17 Referrals: the owner's code, the owners they brought and the fee-free days earned, and a code entered by a new owner
// (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces").
// TODO(api): the ApiClient has no referral endpoints yet. The backend adds them; this file then becomes thin calls:
//   GET  /merchant/referral                     ownerReferral(): code, freeDays, referred owners with their arena and status
//   POST /merchant/referral/redeem {code}       redeemOwnerCode(code): unknown_code · code_used (HANDOFF §3, Referrals)
// The history is the typed api's own call, `api().merchant.referralHistory()` (GET /merchant/referrals, newest first).
// Until then it serves the @arena/mocks fixtures with the mock's latency and network scenarios, and keeps an entered
// code in memory for the session. Keys sit under ["m", …], so invalidateMerchant() refreshes them with everything else.
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { NEW_OWNER_REFERRAL, OWNER, OWNER_REFERRAL, REFERRAL_REWARD, is, referralCode, type OwnerReferral } from "@arena/mocks";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as data.ts does them. */
async function net<T>(fn: () => T): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline")) throw new ApiError("offline");
  return fn();
}
/** A new owner (the owner start's scenario), or the empty world: their code, no one brought yet. */
const fresh = () => is("empty_everything") || is("merchant_new") || is("new_user");

let entered: string | undefined;

function ownerReferral(): OwnerReferral {
  const base = fresh() ? { ...NEW_OWNER_REFERRAL, code: referralCode(OWNER.name, NEW_OWNER_REFERRAL.code.slice(-3)) } : OWNER_REFERRAL;
  return entered && base.canRedeem ? { ...base, canRedeem: false, redeemed: { code: entered, freeDays: REFERRAL_REWARD.ownerFreeDays } } : structuredClone(base);
}

export type RedeemFail = keyof typeof en.referral.errors;
export class RedeemError extends Error {
  constructor(readonly reason: RedeemFail) { super(reason); }
}
export const cleanCode = (raw: string) => raw.replace(/[^A-Za-z0-9]/g, "").toUpperCase().slice(0, 15);

/** The mock of POST /merchant/referral/redeem: "USED000" is used; anything not 2 to 12 letters and three digits, or your own code, is unknown. */
export async function redeemOwnerCode(raw: string): Promise<OwnerReferral> {
  const code = cleanCode(raw);
  if (!code) throw new RedeemError("empty");
  const next = await net(() => {
    if (code === "USED000") throw new RedeemError("used");
    if (!/^[A-Z]{2,12}\d{3}$/.test(code) || code === ownerReferral().code) throw new RedeemError("unknown");
    entered = code;
    return ownerReferral();
  });
  queryClient.setQueryData(rk.owner, next);
  return next;
}

/** The words for a failed code: empty, unknown, used, or the network's own error. */
export const redeemError = (e: unknown) => (e instanceof RedeemError ? en.referral.errors[e.reason] : en.errors[e instanceof ApiError ? e.code : "server_error"]);

export const rk = { owner: ["m", "referral"] as const, history: ["m", "referral", "history"] as const };
export const useOwnerReferral = () => useQuery({ queryKey: rk.owner, queryFn: () => net(ownerReferral) });
/** Who this owner invited and where each one stands, newest first: a call of its own, asked beside the summary. */
export const useOwnerReferralHistory = () => useQuery({ queryKey: rk.history, queryFn: () => api().merchant.referralHistory() });
