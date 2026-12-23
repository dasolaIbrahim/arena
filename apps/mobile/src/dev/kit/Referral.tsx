// Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the code panel, the figures, the history
// row for players and owners in every stage (23 Dec, about 01:57: "show referal history in the refer screens"), the
// history loading, failing and offline, the empty state, the "Got a code?" row before and after, and the code field with
// each error. Studio tooling: spec labels are spec words; the parts speak the product's copy.
import { useState } from "react";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { OWNER_REFERRAL, OWNER_REFERRAL_HISTORY, PLAYER_REFERRAL, PLAYER_REFERRAL_HISTORY, REFERRAL_REWARD } from "@arena/mocks";
import { EmptyState } from "@arena/ui-native";
import { CodeField, CodePanel, CodeRow, Figures, HISTORY_INSET, HISTORY_INSET_PLAIN, HistorySkeleton } from "@/features/referral/parts";
import { HistoryRows, InviteRow, ReferredRow } from "@/features/referral/History";
import { Section, Spec } from "./parts";

const R = en.referral;
const reward = naira(REFERRAL_REWARD.player.amount);
// One entry per stage, in the order a friend moves through them, from the same fixtures the screens read.
const STAGES = ["earned", "active", "joined", "invited", "expired"] as const;
const PLAYERS = STAGES.map((s) => PLAYER_REFERRAL_HISTORY.find((e) => e.stage === s)!);
const OWNERS = STAGES.map((s) => OWNER_REFERRAL_HISTORY.find((e) => e.stage === s)!);

export function ReferralKit() {
  const [code, setCode] = useState("TOBI28");
  return (
    <Section title="Referrals" note="Code panel · figures · history · empty · got a code">
      <Spec label="Code panel · Night, tap to copy · a long owner code scales to fit">
        <CodePanel code={PLAYER_REFERRAL.code} onCopy={() => {}} />
        <CodePanel code={OWNER_REFERRAL.code} onCopy={() => {}} />
      </Spec>
      <Spec label="Figures · players, then owners">
        <Figures items={[{ value: String(PLAYER_REFERRAL.invited), label: R.player.figures.invited }, { value: String(PLAYER_REFERRAL.pending), label: R.player.figures.pending }, { value: naira(PLAYER_REFERRAL.earned.amount), label: R.player.figures.earned }]} />
        <Figures items={[{ value: String(OWNER_REFERRAL.invited), label: R.owner.figures.referred }, { value: String(OWNER_REFERRAL.pending), label: R.owner.figures.pending }, { value: String(OWNER_REFERRAL.freeDays), label: R.owner.figures.freeDays }]} />
      </Spec>
      <Spec label="History, players · earned (₦1,000) · booked (₦1,000 on its way) · joined · invited (masked contact, Remind) · expired">
        <HistoryRows items={PLAYERS} inset={HISTORY_INSET} row={(e) => <InviteRow entry={e} onRemind={() => {}} />} />
      </Spec>
      <Spec label="History, owners · earned (30 free days) · arena live (30 on its way) · signed up · invited (Remind) · expired">
        <HistoryRows items={OWNERS} inset={HISTORY_INSET_PLAIN} row={(e) => <ReferredRow entry={e} onRemind={() => {}} />} />
      </Spec>
      <Spec label="History loading · players · owners">
        <HistorySkeleton />
        <HistorySkeleton avatar={false} />
      </Spec>
      <Spec label="History failed · offline">
        <EmptyState title={R.history.errorTitle} body={en.errors.server_error} action={R.history.retry} />
        <EmptyState title={R.history.offlineTitle} body={en.common.offlineBody} action={R.history.retry} />
      </Spec>
      <Spec label="Empty · players, then owners">
        <EmptyState art="pin" title={R.player.emptyTitle} body={R.player.emptyBody(reward)} />
        <EmptyState art="pin" title={R.owner.emptyTitle} body={R.owner.emptyBody} />
      </Spec>
      <Spec label="Got a code? · before · after, players · after, owners">
        <CodeRow onPress={() => {}} />
        <CodeRow done={{ title: R.player.redeemed(reward), line: R.player.redeemedLine }} onPress={() => {}} />
        <CodeRow done={{ title: R.owner.redeemed }} onPress={() => {}} />
      </Spec>
      <Spec label="Code sheet field · capitals as you type · unknown · used · nothing typed">
        <CodeField value={code} onChange={setCode} helper={R.player.helper(reward)} error={R.errors.unknown} />
        <CodeField value="USED000" onChange={() => {}} helper={R.player.helper(reward)} error={R.errors.used} />
        <CodeField value="" onChange={() => {}} helper={R.owner.helper} error={R.errors.empty} />
      </Spec>
    </Section>
  );
}
