// Refer an owner (owner, 22 Dec 2026, 14:45: "add a referal screen to both interfaces"), in the Dugout. The player's
// Invite in the owner's words: what both owners get, the code on Night (tap to copy), three figures (referred · arenas
// live · free days), the owners brought and where each one is, then for a new owner a code of their own. The one action,
// Share your invite, sits at the bottom. The figures are referred, pending and free days, and the history lists everyone
// invited with where they stand (23 Dec 2026, about 01:57: "show referal history in the refer screens").
import { useEffect, useState } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { Button, EmptyState, T, stack } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Headline, Settle } from "@/features/bookings/lib";
import { useOwnerReferral } from "@/features/referral/data";
import { OwnerHistory } from "@/features/referral/History";
import { CodePanel, CodeRow, CodeSheet, Figures, ReferralSkeleton } from "@/features/referral/parts";
import { shareInvite } from "@/features/referral/share";
import { copyText } from "./arenas";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { ownerName } from "./data";
import { useMerchantUi } from "./ui";

const O = en.referral.owner;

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

  return (
    <DugoutScreen header={header} bottom="bar"
      footer={<Button icon="share" onPress={() => void shareInvite("owner", ownerName, r.code)}>{en.referral.share}</Button>}>
      {/* The empty state brings its own 40 of air above and below, so the blocks around it sit 12 away. */}
      <View style={{ gap: r.invited ? stack.section : stack.item }}>
        <Settle i={0} style={{ gap: stack.group }}>
          <View style={{ gap: stack.pair }}>
            <Headline style={{ marginTop: 0, marginBottom: 0 }}>{O.headline}</Headline>
            <T v="body" tone="secondary">{O.line}</T>
          </View>
          <CodePanel code={r.code} onCopy={() => { void copyText(r.code); showToast(en.referral.copied); }} />
          {r.invited > 0 && (
            <Figures items={[
              { value: String(r.invited), label: O.figures.referred },
              { value: String(r.pending), label: O.figures.pending },
              { value: String(r.freeDays), label: O.figures.freeDays },
            ]} />
          )}
        </Settle>

        <Settle i={1} style={{ gap: stack.item }}>
          {r.invited ? (
            // Remind re-shares the invite card, as the Share button does.
            <OwnerHistory onRemind={() => void shareInvite("owner", ownerName, r.code)} />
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
