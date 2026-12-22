// Referrals (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"): the code panel, the figures, a row per
// status for players and owners, the empty state, the "Got a code?" row before and after, and the code field with each
// error. Studio tooling: spec labels are spec words; the parts speak the product's copy.
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { naira } from "@arena/format";
import { OWNER_REFERRAL, PLAYER_REFERRAL, REFERRAL_REWARD, type Invite, type ReferredOwner } from "@arena/mocks";
import { EmptyState, Rows, c, radius } from "@arena/ui-native";
import { CodeField, CodePanel, CodeRow, Figures, PERSON_INSET, PERSON_INSET_PLAIN } from "@/features/referral/parts";
import { InviteRow } from "@/features/referral/Invite";
import { ReferredRow } from "@/features/merchant/Referrals";
import { Section, Spec } from "./parts";

const R = en.referral;
const reward = naira(REFERRAL_REWARD.player.amount);
const at = PLAYER_REFERRAL.invites[0]!.at;
const INVITES: Invite[] = [
  { id: "k1", name: "Seun Bakare", status: "played", at },
  { id: "k2", name: "Dayo Okafor", status: "joined", at },
  { id: "k3", name: "Ifeoma Nwosu", status: "waiting", at },
];
const OWNERS: ReferredOwner[] = [
  { id: "k4", name: "Kola Bankole", arena: "Bankole Arena, Ojodu", status: "first_booking", at },
  { id: "k5", name: "Tunde Lawal", arena: "Lawal Pitch, Isolo", status: "live", at },
  { id: "k6", name: "Ngozi Eze", arena: "Eze Courts, Ajah", status: "signed_up", at },
];

const List = ({ children, inset = PERSON_INSET }: { children: ReactNode; inset?: number }) => (
  <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}><Rows inset={inset}>{children}</Rows></View>
);

export function ReferralKit() {
  const [code, setCode] = useState("TOBI28");
  return (
    <Section title="Referrals" note="Code panel · figures · statuses · empty · got a code">
      <Spec label="Code panel · Night, tap to copy · a long owner code scales to fit">
        <CodePanel code={PLAYER_REFERRAL.code} onCopy={() => {}} />
        <CodePanel code={OWNER_REFERRAL.code} onCopy={() => {}} />
      </Spec>
      <Spec label="Figures · players, then owners">
        <Figures items={[{ value: "4", label: R.player.figures.invited }, { value: "2", label: R.player.figures.played }, { value: naira(PLAYER_REFERRAL.earned.amount), label: R.player.figures.earned }]} />
        <Figures items={[{ value: "2", label: R.owner.figures.referred }, { value: "1", label: R.owner.figures.live }, { value: "30", label: R.owner.figures.freeDays }]} />
      </Spec>
      <Spec label="Player invites · played · joined · waiting">
        <List>{INVITES.map((i) => <InviteRow key={i.id} invite={i} />)}</List>
      </Spec>
      <Spec label="Owners brought · first booking · arena live · signed up">
        <List inset={PERSON_INSET_PLAIN}>{OWNERS.map((o) => <ReferredRow key={o.id} owner={o} />)}</List>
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
