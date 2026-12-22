// The frame the four sign-up steps share: back, four chalk steps, one headline, the content, and the actions in the
// bottom third. Content settles in with the standard fade and 8 pt rise. With no `step` (Preferences opened from
// Profile) there is no progress bar; with `scroll` the content scrolls between the headline and the actions.
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { ProgressSteps, T, dur, ease, space, stack } from "@arena/ui-native";
import { en } from "@arena/copy";
import { Screen, TopBar } from "@/features/shared/Screen";

/** Account · name · location · preferences (no code: every account uses a password, owner 22 Dec 2026, 14:10). */
const STEPS = 4;

export function AuthFrame({ step, title, lede, children, actions, scroll, onBack = "router" }: {
  step?: 1 | 2 | 3 | 4;
  title: string;
  lede?: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
  /** Let the content scroll under a fixed headline (for steps taller than a small phone). */
  scroll?: boolean;
  onBack?: "router" | (() => void);
}) {
  const head = (
    <View style={{ gap: stack.item }}>
      <T v="displayM" accessibilityRole="header">{title}</T>
      {typeof lede === "string" ? <T v="body" tone="secondary">{lede}</T> : lede}
    </View>
  );
  const top = step === undefined ? stack.group : stack.block;
  return (
    <Screen bottom="none" scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <TopBar onBack={onBack} />
        <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: space[2] }] }).reduceMotion(ReduceMotion.System)} style={{ flex: 1 }}>
          {step !== undefined && (
            <View style={{ marginTop: space[3] }}>
              <ProgressSteps total={STEPS} current={step} label={en.core.auth.step(step, STEPS)} />
            </View>
          )}
          <View style={{ marginTop: top }}>{head}</View>
          {scroll ? (
            <ScrollView style={{ flex: 1, marginTop: stack.block }} contentContainerStyle={{ paddingBottom: space[2] }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
          ) : (
            <View style={{ marginTop: stack.block, flex: 1 }}>{children}</View>
          )}
          <View style={{ gap: stack.item, paddingTop: stack.group }}>{actions}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
