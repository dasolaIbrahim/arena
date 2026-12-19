// More: verification, the arena link, the web dashboard, the tips again, and the way back to player mode (M01's
// reverse wipe starts where the owner pressed). The studio's Scenarios sheet sits at the bottom.
import { useState, type ReactNode } from "react";
import { Linking, Share, View, type GestureResponderEvent } from "react-native";
import { useRouter } from "expo-router";
import { en } from "@arena/copy";
import { arenaLinkFor } from "@arena/mocks";
import { Icon, Press, Rows, StatusBadge, T, c, radius, space, stack } from "@arena/ui-native";
import { ScenarioSheet, ScenarioToggle } from "@/dev/ScenarioSheet";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { ownerName, useOwnerArenas, useVerification } from "./data";
import { COACH_KEY, setFlag, useMerchantUi } from "./ui";

const VERIFY_STATUS = { none: undefined, pending: "ask", approved: "booked", rejected: "closed" } as const;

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
  const [scen, setScen] = useState(false);
  const v = useVerification();
  const arenas = useOwnerArenas();
  const startWipe = useMerchantUi((s) => s.startWipe);
  const showToast = useMerchantUi((s) => s.showToast);
  const status = v.data?.status;
  const share = async () => {
    const message = en.merchant.today.shareMessage(ownerName, arenaLinkFor(arenas.data?.[0]?.slug ?? ""));
    try { await Share.share({ message }); } catch { showToast(en.merchant.payLink.copied); }
  };
  return (
    <DugoutScreen header={<DugoutHeader pill title={en.merchant.more.title} />}>
      <View style={{ gap: stack.group }}>
        <Group>
          <MoreRow label={en.merchant.more.verification} value={status ? en.merchant.more.verificationValue[status] : undefined} onPress={() => router.push("/verification")}
            trailing={status && VERIFY_STATUS[status] ? <StatusBadge status={VERIFY_STATUS[status]!} size="dot">{en.merchant.more.verificationValue[status]}</StatusBadge> : undefined} />
          <MoreRow label={en.merchant.more.share} onPress={() => void share()} />
          <MoreRow label={en.merchant.more.web} onPress={() => void Linking.openURL("https://arena.ng/owner")} />
        </Group>
        <Group>
          <MoreRow label={en.merchant.more.tips} onPress={() => { setFlag(COACH_KEY, null); router.replace("/today"); }} />
          <MoreRow label={en.merchant.more.switchPlayer} onPress={(e) => startWipe({ to: "player", x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })} />
        </Group>
        <View style={{ gap: space[3], paddingTop: space[6] }}>
          <T v="label" tone="secondary">{en.merchant.more.studio}</T>
          <View style={{ alignSelf: "flex-start" }}><ScenarioToggle onPress={() => setScen(true)} /></View>
        </View>
      </View>
      <ScenarioSheet open={scen} onClose={() => setScen(false)} />
    </DugoutScreen>
  );
}
