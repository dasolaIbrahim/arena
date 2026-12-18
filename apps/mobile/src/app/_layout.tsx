import { useEffect } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import Constants from "expo-constants";
import { useFonts } from "expo-font";
import { Sora_400Regular, Sora_600SemiBold, Sora_800ExtraBold } from "@expo-google-fonts/sora";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { c, setPhotoBase } from "@arena/ui-native";
import { initScenarios } from "@arena/mocks";

void SplashScreen.preventAutoHideAsync();
initScenarios("");

// Mock photos are app-relative ("/tiles/…"), served from apps/mobile/public. On a device they come from the dev server.
if (Platform.OS !== "web" && Constants.expoConfig?.hostUri) setPhotoBase(`http://${Constants.expoConfig.hostUri}`);

export default function RootLayout() {
  // Sora 400 / 600 / 800 (brand book ed. 2). The wordmark is drawn outlines in @arena/brand, so it needs no font.
  const [loaded] = useFonts({ Sora_400Regular, Sora_600SemiBold, Sora_800ExtraBold });
  useEffect(() => {
    if (loaded) void SplashScreen.hideAsync();
  }, [loaded]);
  if (!loaded) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: c.surface.canvas }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface.canvas }, animation: "fade" }} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
