// Merchant mode (Dugout chrome): dark-green header and tab bar, the mode pill, its own tabs. Built in Phase 7 (M01–M10).
import { Stack } from "expo-router";
import { c } from "@arena/ui-native";

export default function MerchantLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface.canvas }, animation: "slide_from_right" }} />;
}
