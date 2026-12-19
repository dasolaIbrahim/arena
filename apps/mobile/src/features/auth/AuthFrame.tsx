// The frame the three sign-up steps share: back, three chalk steps, one headline, the content, and the actions in the
// bottom third. Content settles in with the standard fade and 8 pt rise.
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { ProgressSteps, T, dur, ease, space, stack } from "@arena/ui-native";
import { en } from "@arena/copy";
import { Screen, TopBar } from "@/features/shared/Screen";

export function AuthFrame({ step, title, lede, children, actions }: { step: 1 | 2 | 3; title: string; lede?: ReactNode; children?: ReactNode; actions: ReactNode }) {
  return (
    <Screen bottom="none" scroll={false}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}>
        <TopBar onBack="router" />
        <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: space[2] }] }).reduceMotion(ReduceMotion.System)} style={{ flex: 1 }}>
          <View style={{ marginTop: space[3] }}>
            <ProgressSteps total={3} current={step} label={en.core.auth.step(step, 3)} />
          </View>
          <View style={{ marginTop: stack.block, gap: stack.item }}>
            <T v="displayM" accessibilityRole="header">{title}</T>
            {typeof lede === "string" ? <T v="body" tone="secondary">{lede}</T> : lede}
          </View>
          <View style={{ marginTop: stack.block, flex: 1 }}>{children}</View>
          <View style={{ gap: stack.item, paddingTop: stack.group }}>{actions}</View>
        </Animated.View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
