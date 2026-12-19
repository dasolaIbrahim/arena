import { useEffect, type ReactNode } from "react";
import { Platform, View, useWindowDimensions } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import { Sora_400Regular, Sora_600SemiBold, Sora_800ExtraBold } from "@expo-google-fonts/sora";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { QueryClientProvider } from "@tanstack/react-query";
import { PhoneFrame, c, radius, setPhotoBase } from "@arena/ui-native";
import { initScenarios } from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { NoteHost } from "@/features/shared/actions";

void SplashScreen.preventAutoHideAsync();
// Web: `?scenario=offline,empty` in the address wins, then the set saved by the Scenarios sheet. Native starts with none.
initScenarios();

// Mock photos are app-relative ("/tiles/…"), served from apps/mobile/public. On a device they come from the dev server.
if (Platform.OS !== "web" && Constants.expoConfig?.hostUri) setPhotoBase(`http://${Constants.expoConfig.hostUri}`);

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

export default function RootLayout() {
  // Sora 400 / 600 / 800 (brand book ed. 2). The wordmark is drawn outlines in @arena/brand, so it needs no font.
  const [loaded] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_800ExtraBold });
  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.surface.sunken }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <StatusBar style="light" />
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
          </PhoneOnWide>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
