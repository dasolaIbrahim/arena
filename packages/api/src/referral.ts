// Referral history (owner, 23 Dec 2026, about 01:57: "show referal history in the refer screens"). Who a player or an owner
// invited and where each one stands, newest first. One shape for both, drawn by the player's Invite and the owner's
// Referrals on the phone and by the owner's Referrals on the web.
//
// The stages follow the programme's rules (HANDOFF.md, Referrals): a friend is invited, joins with the code, plays
// their first game, and then the reward lands; an invite that is never used lapses after 30 days.
//   Players: invited → joined → booked their first game → first game played (₦1,000 credit earned) | expired
//   Owners:  invited → signed up → arena live → first booking landed (a free month earned) | expired
// "active" is the middle step in both: a booked first game for a player, a live arena for an owner.
//
// TODO(api): GET /me/referrals?cursor and GET /merchant/referrals?cursor, newest first, 20 a page. The server masks a
// contact before it sends it and never sends a name before the person has joined; the client never masks anything.
import { z } from "zod";
import { Money, Page } from "./schema";

export const REFERRAL_STAGES = ["invited", "joined", "active", "earned", "expired"] as const;
export type ReferralStage = (typeof REFERRAL_STAGES)[number];

/** Still on the way to a reward: counted as "pending" in the summary. */
export const REFERRAL_PENDING: readonly ReferralStage[] = ["invited", "joined", "active"];
export const isPendingReferral = (stage: ReferralStage) => REFERRAL_PENDING.includes(stage);

/** An invite that nobody has used lapses after this many days. */
export const INVITE_LIFETIME_DAYS = 30;

const Entry = z.object({
  id: z.string(),
  /** Their name, once they have joined. Never sent before. */
  name: z.string().optional(),
  /** The phone number or email the invite went to, masked by the server ("0803 ••• 4521", "ife•••@gmail.com"). Sent only while there is no name. */
  contact: z.string().optional(),
  stage: z.enum(REFERRAL_STAGES),
  /** When it reached this stage: "Invited 17 Dec", "Earned 19 Dec", "Expired 2 Dec". ISO, Lagos time. */
  at: z.string(),
});

/** A friend the player invited. `reward` is set from the day they book their first game: due while "active", paid once "earned". */
export const PlayerReferralEntry = Entry.extend({ reward: Money.optional() });
export type PlayerReferralEntry = z.infer<typeof PlayerReferralEntry>;

/** An owner another owner invited. `arena` is set once they have listed one; `freeDays` once their arena is live (due), paid at the first booking. */
export const OwnerReferralEntry = Entry.extend({ arena: z.string().optional(), freeDays: z.number().int().optional() });
export type OwnerReferralEntry = z.infer<typeof OwnerReferralEntry>;

export const PlayerReferralHistory = Page(PlayerReferralEntry);
export const OwnerReferralHistory = Page(OwnerReferralEntry);
export type PlayerReferralHistory = z.infer<typeof PlayerReferralHistory>;
export type OwnerReferralHistory = z.infer<typeof OwnerReferralHistory>;
