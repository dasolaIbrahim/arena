// The player app: five icon-only tabs (Home, Explore, Tournaments, Bookings, Live) on the floating glass bar. Tournaments
// joined the bar on the owner's word, 22 Dec 2026: "add it to the bottom nav main menu". The bar slides away
// when a screen scrolls down (Screen's onScroll sets `tabBarHidden`) and back on scroll up.
import { View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingTabBar, c, space, type TabKey } from "@arena/ui-native";
import { en } from "@arena/copy";
import { useApp } from "@/lib/store";

const TABS: readonly { key: TabKey; label: string }[] = [
  { key: "home", label: en.tabs.home },
  { key: "explore", label: en.tabs.explore },
  { key: "tournaments", label: en.tabs.tournaments },
  { key: "bookings", label: en.tabs.bookings },
  { key: "live", label: en.tabs.live },
];

// Expo Router 58's tab bar gets `navigateToTab(routeKey)`, not a `navigation` object.
type BarProps = { state: { index: number; routes: readonly { key: string; name: string }[] }; navigateToTab: (routeKey: string) => void };

function PlayerTabBar({ state, navigateToTab }: BarProps) {
  const insets = useSafeAreaInsets();
  const hidden = useApp((s) => s.tabBarHidden);
  const current = (state.routes[state.index]?.name ?? "home") as TabKey;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + space[3] }}>
      <FloatingTabBar tabs={TABS} value={current} hidden={hidden} label={en.tabs.home} onChange={(k) => { const r = state.routes.find((x) => x.name === k); if (r) navigateToTab(r.key); }} />
    </View>
  );
}

export default function PlayerLayout() {
  return (
    <Tabs tabBar={(p) => <PlayerTabBar {...(p as unknown as BarProps)} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface.canvas }, animation: "fade" }} backBehavior="initialRoute">
      <Tabs.Screen name="home" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="tournaments" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="live" />
    </Tabs>
  );
}
