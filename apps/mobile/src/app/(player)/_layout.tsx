// The player app: four icon-only tabs (Home, Explore, Bookings, Live) on the floating glass bar. The bar slides away
// when a screen scrolls down (Screen's onScroll sets `tabBarHidden`) and back on scroll up.
import { View } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingTabBar, c, space, type TabKey } from "@arena/ui-native";
import { en } from "@arena/copy";
import { useApp } from "@/lib/store";

const TABS: ReadonlyArray<{ key: TabKey; label: string }> = [
  { key: "home", label: en.tabs.home },
  { key: "explore", label: en.tabs.explore },
  { key: "bookings", label: en.tabs.bookings },
  { key: "live", label: en.tabs.live },
];

type BarProps = { state: { index: number; routes: ReadonlyArray<{ key: string; name: string }> }; navigation: { navigate: (name: string) => void } };

function PlayerTabBar({ state, navigation }: BarProps) {
  const insets = useSafeAreaInsets();
  const hidden = useApp((s) => s.tabBarHidden);
  const current = (state.routes[state.index]?.name ?? "home") as TabKey;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: insets.bottom + space[3] }}>
      <FloatingTabBar tabs={TABS} value={current} hidden={hidden} label={en.tabs.home} onChange={(k) => navigation.navigate(k)} />
    </View>
  );
}

export default function PlayerLayout() {
  return (
    <Tabs tabBar={(p) => <PlayerTabBar {...(p as unknown as BarProps)} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface.canvas } }} backBehavior="initialRoute">
      <Tabs.Screen name="home" />
      <Tabs.Screen name="explore" />
      <Tabs.Screen name="bookings" />
      <Tabs.Screen name="live" />
    </Tabs>
  );
}
