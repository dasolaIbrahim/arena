// More: Your arenas first (owner, 22 Dec 2026: "i cant fint add arena in merchant mobile"), verification, the arena link,
// the web dashboard, the tips again, and the way back to player mode (M01's reverse wipe starts where the owner pressed).
// No scenario switch here (owner, 22 Dec 2026, 13:42: "remove the Scenerio badges from all UI"): the new owner's state
// comes from the owner start itself, and Switch to player or an owner log-in ends it (./arenas.ts endNewOwner).
import type { ReactNode } from "react";
import { Linking, Share, View, type GestureResponderEvent } from "react-native";
import { useRouter } from "expo-router";
import { en } from "@arena/copy";
import { arenaLinkFor } from "@arena/mocks";
import { Icon, Press, Rows, StatusBadge, T, c, radius, space, stack } from "@arena/ui-native";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { href } from "@/features/auth/session";
import { copyText, useMyArenas } from "./arenas";
import { ownerName, useOwnerArenas, useVerification } from "./data";
import { COACH_KEY, setFlag, useMerchantUi } from "./ui";
import { useOwnerReferral } from "@/features/referral/data";

/** Checked on the spot, so there is no pending (owner, 22 Dec 2026, 13:33): verified, needs a fix, or not started. */
const VERIFY_STATUS = { none: undefined, approved: "booked", rejected: "closed" } as const;
type Shown = keyof typeof VERIFY_STATUS;
const shown = (s: string | undefined): Shown | undefined => (s === "pending" ? "approved" : (s as Shown | undefined));

function MoreRow({ label, value, onPress, trailing, tone = "primary" }: { label: string; value?: string; onPress: (e: GestureResponderEvent) => void; trailing?: ReactNode; tone?: "primary" | "error" }) {
  return (
    <Press onPress={onPress} accessibilityLabel={value ? `${label}, ${value}` : label} style={{ minHeight: 60, flexDirection: "row", alignItems: "center", gap: space[3] }}>
      <T v="body" tone={tone} style={{ flex: 1 }}>{label}</T>
      {trailing}
      {value && <T v="body" tone="secondary">{value}</T>}
      <Icon name="chevron" size={20} color={c.text.tertiary} />
    </Press>
  );
}

function Group({ children }: { children: ReactNode }) {
  return <View style={{ paddingHorizontal: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}><Rows>{children}</Rows></View>;
}

export function More() {
  const router = useRouter();
  const v = useVerification();
  const arenas = useOwnerArenas();
  const mine = useMyArenas();
  const referral = useOwnerReferral().data;
  const startWipe = useMerchantUi((s) => s.startWipe);
  const showToast = useMerchantUi((s) => s.showToast);
  const status = shown(v.data?.status);
  const share = async () => {
    const message = en.merchant.today.shareMessage(ownerName, arenaLinkFor(arenas.data?.[0]?.slug ?? ""));
    try { await Share.share({ message }); } catch { await copyText(message); showToast(en.merchant.payLink.copied); }
  };
  return (
    <DugoutScreen header={<DugoutHeader pill title={en.merchant.more.title} />}>
      <View style={{ gap: stack.group }}>
        <Group>
          <MoreRow label={en.merchant.arenas.title} value={mine.data ? String(mine.data.length) : undefined} onPress={() => router.push(href("/my-arenas"))} />
          <MoreRow label={en.merchant.more.verification} value={status ? en.merchant.more.verificationValue[status] : undefined} onPress={() => router.push("/verification")}
            trailing={status && VERIFY_STATUS[status] ? <StatusBadge status={VERIFY_STATUS[status]!} size="dot">{en.merchant.more.verificationValue[status]}</StatusBadge> : undefined} />
          <MoreRow label={en.merchant.more.share} onPress={() => void share()} />
          <MoreRow label={en.merchant.more.referrals} value={referral ? en.referral.owner.moreValue(referral.referred.length, referral.freeDays) || undefined : undefined} onPress={() => router.push(href("/referrals"))} />
          <MoreRow label={en.merchant.more.web} onPress={() => void Linking.openURL("https://arena.ng/owner")} />
        </Group>
        <Group>
          <MoreRow label={en.merchant.more.tips} onPress={() => { setFlag(COACH_KEY, null); router.replace("/today"); }} />
          <MoreRow label={en.merchant.more.switchPlayer} onPress={(e) => startWipe({ to: "player", x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })} />
        </Group>
      </View>
    </DugoutScreen>
  );
}
