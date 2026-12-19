// Numbers that change in front of the player roll instead of snapping (docs/05 §10): each character that changed slides
// in from below over 180 ms, staggered 20 ms from the right; the old one simply goes. Money and counts only; never for
// text that is being read. (No layout transition: on web it drifted the digits while a parent sheet was still moving.)
import { View } from "react-native";
import Animated, { FadeInDown, ReduceMotion } from "react-native-reanimated";
import { ease, type TypeName } from "./theme";
import { T, type Tone } from "./primitives";

const ROLL = 180;
const STAGGER = 20;

/** "₦12,500" → "₦25,000": the digits that changed roll; the ones that didn't stay put. Reads as one string to a screen reader. */
export function RollingNumber({ value, v = "body", tone = "primary", color }: { value: string; v?: TypeName; tone?: Tone; color?: string }) {
  const chars = [...value];
  return (
    <View accessibilityLabel={value} accessible style={{ flexDirection: "row" }}>
      {chars.map((ch, i) => (
        <Animated.View
          key={`${i}:${ch}`}
          entering={FadeInDown.duration(ROLL).delay((chars.length - 1 - i) * STAGGER).easing(ease).withInitialValues({ opacity: 0, transform: [{ translateY: 10 }] }).reduceMotion(ReduceMotion.System)}
        >
          <T v={v} tone={tone} style={[{ fontVariant: ["tabular-nums"] }, color ? { color } : null]} importantForAccessibility="no">{ch}</T>
        </Animated.View>
      ))}
    </View>
  );
}
