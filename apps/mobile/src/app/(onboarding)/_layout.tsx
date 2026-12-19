// First run: the walkthrough, then sign-up, the code, location and preferences (skippable). Browsing is open without an account.
import { Stack } from "expo-router";
import { c } from "@arena/ui-native";

export default function OnboardingLayout() {
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.surface.canvas }, animation: "slide_from_right" }} />;
}
