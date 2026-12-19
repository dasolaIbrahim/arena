// The Menu (owner, 18 Dec 21:00): opened from the four dots on Home, closed from the same corner. You first, as your own
// photo; four quick actions; the rest of the app in grouped rows; the Dark mode switch; a last quiet Studio group.
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { Logo } from "@arena/brand/native";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { ME, OWNER } from "@arena/mocks";
import { Avatar, Icon, IconButton, Press, Row, Rows, Switch, T, c, dur, ease, photoUri, radius, space, stack } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { ScenarioSheet, useScenarios } from "@/dev/ScenarioSheet";
import { Screen } from "@/features/shared/Screen";
import { href } from "@/features/auth/session";
import { shareText, useGoBack } from "@/features/shared/actions";
import { prefsSummary } from "@/features/auth/prefs";
import { AccountSheet, type AccountSheetName } from "@/features/account/sheets";

const ROW_H = 52;

function MenuRow({ label, value, onPress }: { label: string; value?: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={value ? `${label}, ${value}` : label} style={{ minHeight: ROW_H, flexDirection: "row", alignItems: "center", gap: space[2] }}>
      <T v="body" style={value ? { flexShrink: 0 } : { flex: 1 }}>{label}</T>
      {value && <T v="body" tone="secondary" numberOfLines={1} style={{ flex: 1, textAlign: "right", marginRight: space[1] }}>{value}</T>}
      <Icon name="chevron" size={16} color={c.text.secondary} />
    </Press>
  );
}

/** One group: a tone container, rows split by the quiet divider. */
function Group({ children, title }: { children: ReactNode; title?: string }) {
  return (
    <View style={{ gap: stack.item }}>
      {title && <T v="label" tone="tertiary" style={{ paddingHorizontal: space[1] }}>{title}</T>}
      <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, paddingHorizontal: space[4] }}>
        <Rows>{children}</Rows>
      </View>
    </View>
  );
}

export function Menu() {
  const router = useRouter();
  const session = useApp((s) => s.session);
  const [scenarios, setScenarios] = useState(false);
  const [sheet, setSheet] = useState<AccountSheetName | null>(null);
  const close = useGoBack();
  const on = useScenarios();
  const user = session?.user;

  const quick: ReadonlyArray<{ label: string; icon: IconName; go: () => void }> = [
    { label: en.menu.quick.book, icon: "plus", go: () => router.replace("/explore") },
    { label: en.menu.quick.join, icon: "team", go: () => router.replace("/live") },
    { label: en.menu.quick.checkIn, icon: "scan", go: () => router.replace("/bookings") },
    { label: en.menu.quick.invite, icon: "share", go: () => void shareText(en.core.menu.inviteMessage) },
  ];

  const toMerchant = () => {
    // The whole venue, and the green wipe's arrival cover (batch 4: /today?switched=1).
    useApp.getState().setMode("merchant", OWNER.id);
    router.replace(href("/today?switched=1"));
  };

  return (
    <Screen bottom="none">
      <Row style={{ justifyContent: "space-between", minHeight: 44 }}>
        <Logo size={28} />
        <IconButton icon="close" label={en.menu.close} tone="plain" onPress={close} />
      </Row>

      <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: space[2] }] }).reduceMotion(ReduceMotion.System)} style={{ gap: stack.block, marginTop: stack.group }}>
        <Press onPress={() => (user ? router.push(href("/profile")) : router.push({ pathname: "/sign-up", params: { returnTo: "/home" } }))}
          accessibilityLabel={user ? `${user.name}, ${en.menu.profile}` : en.core.menu.signIn}
          style={{ flexDirection: "row", alignItems: "center", gap: space[4], padding: space[4], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
          <Avatar name={user?.name || en.core.menu.signIn} src={user?.avatarUrl ? photoUri(user.avatarUrl) : undefined} size={56} />
          <View style={{ flex: 1, gap: stack.pair }}>
            <T v="titleM" numberOfLines={1}>{user?.name || en.core.menu.signIn}</T>
            <T v="caption" tone="secondary">{user ? en.menu.profile : en.core.menu.signInHint}</T>
          </View>
          <Icon name="chevron" size={20} color={c.text.secondary} />
        </Press>

        <Row accessibilityRole="menubar" style={{ justifyContent: "space-between" }}>
          {quick.map((q) => (
            <Press key={q.label} onPress={q.go} accessibilityLabel={q.label} style={{ alignItems: "center", gap: stack.item, minWidth: 64 }}>
              <View style={{ width: 56, height: 56, borderRadius: radius.pill, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
                <Icon name={q.icon} size={24} />
              </View>
              <T v="caption" numberOfLines={1}>{q.label}</T>
            </Press>
          ))}
        </Row>

        <View style={{ gap: stack.group }}>
          <Group>
            <MenuRow label={en.tournaments.title} onPress={() => router.push(href("/tournaments"))} />
            <MenuRow label={en.menu.teams} onPress={() => router.push(href("/profile"))} />
            <MenuRow label={en.core.prefs.row} value={prefsSummary(user?.prefs) ?? en.core.prefs.notSet} onPress={() => router.push(href("/preferences?edit=1"))} />
            <MenuRow label={en.menu.favourites} onPress={() => router.push(href("/saved"))} />
            <MenuRow label={en.menu.payments} value={en.menu.paymentsValue} onPress={() => setSheet("payments")} />
          </Group>
          <Group>
            <View style={{ paddingVertical: space[2] }}>
              <Switch value disabled label={en.menu.darkMode} caption={en.core.menu.lightLater} />
            </View>
            <MenuRow label={en.menu.notifications} onPress={() => router.push(href("/notifications"))} />
            <MenuRow label={en.menu.help} onPress={() => setSheet("help")} />
          </Group>
          <Group>
            <MenuRow label={en.menu.listArena} value={en.menu.listArenaValue} onPress={() => router.push(href("/become-a-merchant"))} />
            {session && <MenuRow label={en.core.menu.switchMerchant} onPress={toMerchant} />}
          </Group>
          <Group title={en.core.menu.studio}>
            <MenuRow label={en.core.menu.scenarios} value={on.size ? String(on.size) : undefined} onPress={() => setScenarios(true)} />
            <MenuRow label={en.core.menu.howItWorks} onPress={() => { useApp.getState().resetWalkthrough(); router.replace("/walkthrough"); }} />
          </Group>
        </View>
      </Animated.View>

      <ScenarioSheet open={scenarios} onClose={() => setScenarios(false)} />
      <AccountSheet which={sheet} onClose={() => setSheet(null)} user={user ?? ME} />
    </Screen>
  );
}
