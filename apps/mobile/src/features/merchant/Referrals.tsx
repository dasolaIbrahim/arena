// Refer an owner (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"), in the Dugout. The player's
// Invite in the owner's words: what both owners get, the code on Night (tap to copy), three figures (referred · arenas
// live · free days), the owners brought and where each one is, then for a new owner a code of their own. The one action,
// Share your invite, sits at the bottom.
import { useEffect, useState } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import type { OwnerReferralStatus, ReferredOwner } from "@arena/mocks";
import { Button, EmptyState, T, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Group, Headline, Settle } from "@/features/bookings/lib";
import { SectionHead } from "@/features/home/parts";
import { useOwnerReferral } from "@/features/referral/data";
import { CodePanel, CodeRow, CodeSheet, Figures, PERSON_INSET_PLAIN, PersonRow, ReferralSkeleton, type MarkKind } from "@/features/referral/parts";
import { shareInvite } from "@/features/referral/share";
import { copyText } from "./arenas";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { ownerName } from "./data";
import { useMerchantUi } from "./ui";

const O = en.referral.owner;

/** Signed up: the Signal dot. Arena live: the pitch in Signal. First booking: a Signal check. */
export const OWNER_MARK: Record<OwnerReferralStatus, MarkKind> = { signed_up: { dot: true }, live: { icon: "pitch", on: true }, first_booking: { icon: "check", on: true } };

export function ReferredRow({ owner: o }: { owner: ReferredOwner }) {
  const status = O.status[o.status];
  return <PersonRow name={o.name} line={o.arena} status={status} mark={OWNER_MARK[o.status]} done avatar={false} label={O.rowA11y(o.name, o.arena, status)} />;
}

export function Referrals() {
  const q = useOwnerReferral();
  const scen = useScenarios();
  const showToast = useMerchantUi((s) => s.showToast);
  const [sheet, setSheet] = useState(false);
  // A scenario change re-reads, as Verification does.
  useEffect(() => { void q.refetch(); }, [scen, q]);
  const header = <DugoutHeader back title={en.merchant.more.referrals} />;
  const r = q.data;

  if (q.isPending) return <DugoutScreen header={header} bottom="none"><ReferralSkeleton /></DugoutScreen>;
  if (!r) {
    const code = (q.error as { code?: keyof typeof en.errors } | null)?.code ?? "server_error";
    return (
      <DugoutScreen header={header} bottom="none">
        <EmptyState title={code === "offline" ? en.common.offlineTitle : en.common.errorTitle} body={en.errors[code]} action={en.actions.retry} onAction={() => void q.refetch()} />
      </DugoutScreen>
    );
  }

  const live = r.referred.filter((o) => o.status !== "signed_up").length;
  return (
    <DugoutScreen header={header} bottom="bar"
      footer={<Button icon="share" onPress={() => void shareInvite("owner", ownerName, r.code)}>{en.referral.share}</Button>}>
      {/* The empty state brings its own 40 of air above and below, so the blocks around it sit 12 away. */}
      <View style={{ gap: r.referred.length ? stack.section : stack.item }}>
        <Settle i={0} style={{ gap: stack.group }}>
          <View style={{ gap: stack.pair }}>
            <Headline style={{ marginTop: 0, marginBottom: 0 }}>{O.headline}</Headline>
            <T v="body" tone="secondary">{O.line}</T>
          </View>
          <CodePanel code={r.code} onCopy={() => { void copyText(r.code); showToast(en.referral.copied); }} />
          {r.referred.length > 0 && (
            <Figures items={[
              { value: String(r.referred.length), label: O.figures.referred },
              { value: String(live), label: O.figures.live },
              { value: String(r.freeDays), label: O.figures.freeDays },
            ]} />
          )}
        </Settle>

        <Settle i={1} style={{ gap: stack.item }}>
          {r.referred.length ? (
            <>
              <SectionHead title={O.list} />
              <Group inset={PERSON_INSET_PLAIN}>{r.referred.map((o) => <ReferredRow key={o.id} owner={o} />)}</Group>
            </>
          ) : (
            <EmptyState art="pin" title={O.emptyTitle} body={O.emptyBody} />
          )}
        </Settle>

        <Settle i={2} style={{ gap: stack.group }}>
          {(r.canRedeem || r.redeemed) && <CodeRow done={r.redeemed ? { title: O.redeemed } : undefined} onPress={() => setSheet(true)} />}
          <T v="caption" tone="tertiary">{O.terms}</T>
        </Settle>
      </View>
      <CodeSheet open={sheet} onClose={() => setSheet(false)} role="owner" helper={O.helper} />
    </DugoutScreen>
  );
}
