import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Platform, View, useWindowDimensions } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
// By file path: the package index re-exports all eight weights, and only these three ship.
import { FontDisplay, useFonts } from "expo-font";
import { Sora_400Regular } from "@expo-google-fonts/sora/400Regular";
import { Sora_600SemiBold } from "@expo-google-fonts/sora/600SemiBold";
import { Sora_800ExtraBold } from "@expo-google-fonts/sora/800ExtraBold";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaInsetsContext, SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import { PhoneFrame, TeamAvatarsProvider, c, motion, radius, setPhotoBase } from "@arena/ui-native";
import { initScenarios, teamAvatarFor } from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { retireStartScenario } from "@/features/merchant/arenas";
import { NoteHost } from "@/features/shared/actions";
import { ShareHost } from "@/features/share";

void SplashScreen.preventAutoHideAsync();
// Web: `?scenario=offline,empty` in the address wins, then the set saved by the Scenarios sheet. Native starts with none.
// First, a one-time clean-up so the owner side opens full (an older build saved the empty new owner at the owner start).
retireStartScenario();
initScenarios();

// Mock photos are app-relative ("/tiles/…"), served from apps/mobile/public. On a device they come from the dev server;
// on the built site from under the app's base path (/phone/cards/…): the site's own root has no cards or posters.
if (Platform.OS !== "web" && Constants.expoConfig?.hostUri) setPhotoBase(`http://${Constants.expoConfig.hostUri}`);
else if (Platform.OS === "web" && process.env.EXPO_BASE_URL) setPhotoBase(process.env.EXPO_BASE_URL);

/** On a wide browser the app sits in a phone-sized frame, so the team sees it as it will ship. Narrow browsers and the design-system embed get the app edge to edge. */
function PhoneOnWide({ children }: { children: ReactNode }) {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== "web" || width < 720) return <>{children}</>;
  const h = Math.min(844, height - 48);
  return (
    <View style={{ flex: 1, backgroundColor: c.surface.sunken, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: 390, height: h, borderRadius: radius.xl, overflow: "hidden", backgroundColor: c.surface.canvas, borderWidth: 1, borderColor: c.line.chalk }}>
        <PhoneFrame.Provider value={{ width: 390, height: h }}>{children}</PhoneFrame.Provider>
      </View>
    </View>
  );
}

/**
 * The host's badge. Netlify's free plan pins a "Powered by Netlify" frame to the bottom-right of the page (202 × 64 on
 * phones); it covered the Live tab and the Menu's last rows (owner, 19 Dec 2026). While the frame is on the page, and
 * only on a phone-width browser, the bottom safe area grows by its height, so the tab bars, sheets, toasts and the last
 * rows float above it. The badge itself is left alone; on a paid plan the frame is gone and so is the room.
 */
function BadgeRoom({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [badge, setBadge] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "web" || typeof document === "undefined") return;
    const measure = () => {
      const f = document.getElementById("nl-badge-frame");
      setBadge(f ? Math.ceil(f.getBoundingClientRect().height) : 0);
    };
    measure();
    const seen = new MutationObserver(measure);
    seen.observe(document.body, { childList: true });
    return () => seen.disconnect();
  }, []);
  const room = width < 720 ? badge : 0;
  const value = useMemo(() => ({ ...insets, bottom: insets.bottom + room }), [insets, room]);
  return <SafeAreaInsetsContext.Provider value={value}>{children}</SafeAreaInsetsContext.Provider>;
}

/**
 * The web's splash. The exported HTML shell paints a static Live Pin on Black from the first byte
 * (scripts/app-splash.html, put there by scripts/app-shell.mjs), so a first visit on a phone is never a blank
 * page while the bundles download. Once the fonts are in and the app has committed, it fades on the one easing
 * (opacity only) and leaves the DOM. Two frames first, so the app's own first paint lands underneath it.
 */
function hideWebSplash(): () => void {
  if (Platform.OS !== "web" || typeof document === "undefined") return () => {};
  const splash = document.getElementById("arena-splash");
  if (!splash) return () => {};
  const ms = motion.duration.change;
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(() => {
      splash.style.transition = `opacity ${ms}ms cubic-bezier(${motion.easing.brand.join(", ")})`;
      splash.style.opacity = "0";
      window.setTimeout(() => {
        splash.remove();
        document.getElementById("arena-splash-style")?.remove();
      }, ms + 50);
    });
  });
  return () => cancelAnimationFrame(frame);
}

export default function RootLayout() {
  // Sora 400 / 600 / 800 (brand book ed. 2). The wordmark is drawn outlines in @arena/brand, so it needs no font.
  // Swap, not block (perf pass): on the web the first screen paints in the fallback face and Sora swaps in when its three files
  // (174 KB) arrive, instead of a blank page behind the splash for about 3.5 s on 3G. Native loads from the bundle, so it waits.
  const [fontsIn] = useFonts({
    Sora_400Regular: { uri: Sora_400Regular, display: FontDisplay.SWAP },
    Sora_600SemiBold: { uri: Sora_600SemiBold, display: FontDisplay.SWAP },
    Sora_800ExtraBold: { uri: Sora_800ExtraBold, display: FontDisplay.SWAP },
  });
  const loaded = fontsIn || Platform.OS === "web";
  useEffect(() => {
    if (!loaded) return;
    void SplashScreen.hideAsync();
    return hideWebSplash();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.surface.sunken }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
          {/* Every team shown by its name (bracket, table, fixtures, entries) gets its own avatar. TODO(api): the tournament's entries carry them. */}
          <TeamAvatarsProvider lookup={teamAvatarFor}>
          <BadgeRoom>
          <PhoneOnWide>
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface.canvas }, animation: "fade" }}>
              <Stack.Screen name="index" />
              <Stack.Screen name="(onboarding)" />
              <Stack.Screen name="(player)" />
              <Stack.Screen name="(merchant)" />
              <Stack.Screen name="menu" options={{ presentation: "transparentModal", animation: "fade" }} />
              <Stack.Screen name="kitchen-sink" />
            </Stack>
            <NoteHost />
            <ShareHost />
          </PhoneOnWide>
          </BadgeRoom>
          </TeamAvatarsProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
