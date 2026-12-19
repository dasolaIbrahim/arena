// Merchant mode (Phase 7, M01–M10), the Dugout: the four tabs sit in (tabs); bookings, the sign-up follow-ups and the
// two sheets-as-screens push over them. The arena chooser, the one toast and the mode wipe live at this level so
// every merchant screen shares them.
import { useState } from "react";
import { View } from "react-native";
import { Stack, useGlobalSearchParams, useRouter } from "expo-router";
import { c } from "@arena/ui-native";
import { ArenaChooser } from "@/features/merchant/Chooser";
import { ArrivalCover, ToastHost, WipeHost } from "@/features/merchant/chrome";
import { useMerchantUi } from "@/features/merchant/ui";
import { useApp } from "@/lib/store";

export default function MerchantLayout() {
  const router = useRouter();
  const setMode = useApp((s) => s.setMode);
  // Arriving from the player side's wipe (`/today?switched=1`): the green cover lifts off the whole Dugout, tabs included.
  const { switched } = useGlobalSearchParams<{ switched?: string }>();
  const [cover, setCover] = useState(() => { const on = switched === "1"; if (on) useMerchantUi.setState({ arriving: true }); return on; });
  return (
    <View style={{ flex: 1, backgroundColor: c.surface.canvas }}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface.canvas }, animation: "slide_from_right" }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="merchant-booking/[id]" />
        <Stack.Screen name="verification" />
        <Stack.Screen name="add-booking" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
        <Stack.Screen name="payment-link" options={{ presentation: "modal", animation: "slide_from_bottom" }} />
      </Stack>
      <ArenaChooser />
      <ToastHost />
      <WipeHost onCovered={(w) => { if (w.to === "player") { setMode("player"); router.replace("/home"); } }} />
      {cover && <ArrivalCover onDone={() => { setCover(false); useMerchantUi.setState({ arriving: false }); }} />}
    </View>
  );
}
