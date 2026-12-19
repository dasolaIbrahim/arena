// The bottom action bar every booking step shares (docs/04 §9: glass, floating, the one primary action in reach of the
// thumb). 12 in from the edges like the tab bar; content pads 16, so the bar stands 88 tall with a large button inside.
import type { ReactNode } from "react";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { Glass, dur, ease, gutter, space } from "@arena/ui-native";
import { Screen, useBottomPad } from "@/features/shared/Screen";

export function BottomBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: space[3], right: space[3], bottom: insets.bottom + space[3] }}>
      <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: space[4] }] }).reduceMotion(ReduceMotion.System)}>
        <Glass variant="toast" style={{ padding: space[4], gap: space[3] }}>{children}</Glass>
      </Animated.View>
    </View>
  );
}

/** A scrolling screen with the bar pinned over it: the bar sits on the viewport, not at the end of the content. */
export function BarScreen({ children, bar }: { children: ReactNode; bar: ReactNode }) {
  const insets = useSafeAreaInsets();
  const padBottom = useBottomPad("bar");
  return (
    <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: insets.top + space[3], paddingHorizontal: gutter, paddingBottom: padBottom }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      <BottomBar>{bar}</BottomBar>
    </Screen>
  );
}
