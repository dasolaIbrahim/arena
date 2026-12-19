// One chalk-line burst for the booked moment (docs/05 §5): twelve short court-line segments, transform and opacity only,
// 640 ms, once. Nothing under reduce motion.
import { useEffect } from "react";
import { View } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { c, ease } from "@arena/ui-native";

const N = 12;
const DURATION = 640;

function Piece({ i, p }: { i: number; p: SharedValue<number> }) {
  const angle = (i / N) * Math.PI * 2 - Math.PI / 2;
  const reach = 96 + (i % 3) * 24;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.value,
    transform: [
      { translateX: Math.cos(angle) * reach * p.value },
      { translateY: Math.sin(angle) * reach * p.value },
      { rotate: `${(angle * 180) / Math.PI + 90 + p.value * 60}deg` },
    ],
  }));
  return <Animated.View style={[{ position: "absolute", width: 2, height: 14, borderRadius: 1, backgroundColor: c.text.primary }, style]} />;
}

export function Confetti({ play }: { play: boolean }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (play && !reduce) p.value = withTiming(1, { duration: DURATION, easing: ease, reduceMotion: ReduceMotion.Never });
  }, [play, reduce, p]);
  if (reduce) return null;
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: "absolute", left: 0, right: 0, top: 0, alignItems: "center" }}>
      {Array.from({ length: N }, (_, i) => <Piece key={i} i={i} p={p} />)}
    </View>
  );
}
