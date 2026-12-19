// An entrance that keeps its place in the layout: the view fades in and rises a few points on the brand easing, then
// stays put. Use it for anything tall that other content sits below (a ticket, a card stack). Reanimated's
// `entering={FadeInDown…withInitialValues(…)}` can leave the view absolutely positioned on web, so whatever comes
// after it slides up underneath (seen on the booking-confirmed ticket, 19 Dec 2026). Opacity and transform only.
import { useEffect, type ComponentProps, type ReactNode } from "react";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { space } from "@arena/tokens";
import { dur, ease } from "./theme";

export function Rise({ children, delay = 0, from = space[2], duration = dur.enter, style, ...rest }: ViewProps & {
  children: ReactNode;
  /** Wait this long before starting, in ms (for a stagger). */
  delay?: number;
  /** How far below its place it starts, in points. */
  from?: number;
  duration?: number;
  style?: StyleProp<ViewStyle>;
  /** An exit for when it leaves (Reanimated's exiting presets keep their place on the way out). */
  exiting?: ComponentProps<typeof Animated.View>["exiting"];
}) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) t.value = withDelay(delay, withTiming(1, { duration, easing: ease }));
    // Runs once, on mount: an entrance, not a reaction to later prop changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const look = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * from }] }));
  return (
    <Animated.View {...rest} style={[style, look]}>
      {children}
    </Animated.View>
  );
}
