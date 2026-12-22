// Numbers that change in front of the player roll instead of snapping (docs/05 §10): each character that changed rises
// in over 180 ms, staggered 20 ms from the right; the old one simply goes. Money and counts only; never for text that is
// being read. Each character animates its own shared value (opacity and translateY): Reanimated's entering presets left
// web digits absolutely positioned and piled on each other (seen on Today's takings, 19 Dec 2026).
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { ease, type TypeName } from "./theme";
import { T, type Tone } from "./primitives";

const ROLL = 180;
const STAGGER = 20;
const FROM = 10;

function Char({ ch, delay, v, tone, color }: { ch: string; delay: number; v: TypeName; tone: Tone; color?: string }) {
  const still = useReducedMotion();
  const t = useSharedValue(still ? 1 : 0);
  useEffect(() => {
    if (!still) t.set(withDelay(delay, withTiming(1, { duration: ROLL, easing: ease })));
    // Once, when this character appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const look = useAnimatedStyle(() => ({ opacity: t.get(), transform: [{ translateY: (1 - t.get()) * FROM }] }));
  return (
    <Animated.View style={look}>
      <T v={v} tone={tone} style={[{ fontVariant: ["tabular-nums"] }, color ? { color } : null]} importantForAccessibility="no">{ch}</T>
    </Animated.View>
  );
}

/** "₦12,500" → "₦25,000": the digits that changed roll; the ones that didn't stay put. Reads as one string to a screen reader. */
export function RollingNumber({ value, v = "body", tone = "primary", color }: { value: string; v?: TypeName; tone?: Tone; color?: string }) {
  const chars = [...value];
  return (
    <View accessibilityRole="summary" accessibilityLabel={value} accessible style={{ flexDirection: "row" }}>
      {chars.map((ch, i) => <Char key={`${i}:${ch}`} ch={ch} delay={(chars.length - 1 - i) * STAGGER} v={v} tone={tone} color={color} />)}
    </View>
  );
}
