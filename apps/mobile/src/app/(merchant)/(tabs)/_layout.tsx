// The Dugout tabs: Today · Earnings · Alerts · More on a solid green bar (no glass in merchant mode).
import { Tabs } from "expo-router";
import { c } from "@arena/ui-native";
import { DugoutTabBar, type DugoutTab } from "@/features/merchant/chrome";
import { useAlerts } from "@/features/merchant/data";

// Expo Router 58's tab bar gets `navigateToTab(routeKey)`, not a `navigation` object.
type BarProps = { state: { index: number; routes: readonly { key: string; name: string }[] }; navigateToTab: (routeKey: string) => void };

function Bar({ state, navigateToTab }: BarProps) {
  const alerts = useAlerts();
  const unread = (alerts.data ?? []).some((n) => !n.read);
  const current = (state.routes[state.index]?.name ?? "today") as DugoutTab;
  return <DugoutTabBar value={current} onChange={(k) => { const r = state.routes.find((x) => x.name === k); if (r) navigateToTab(r.key); }} badge={{ alerts: unread }} />;
}

export default function MerchantTabs() {
  return (
    <Tabs tabBar={(p) => <Bar {...(p as unknown as BarProps)} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: c.surface.canvas }, animation: "fade" }} backBehavior="initialRoute">
      <Tabs.Screen name="today" />
      <Tabs.Screen name="earnings" />
      <Tabs.Screen name="alerts" />
      <Tabs.Screen name="more" />
    </Tabs>
  );
}
