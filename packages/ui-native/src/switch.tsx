// The theme switch and other on/off settings (owner, 18 Dec 2026: dark now, light later behind the same switch).
// Pitch green on the track when on: Signal stays for the one main button. The knob slides on transform in the brand easing.
import { View } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, withTiming } from "react-native-reanimated";
import { palette } from "@arena/tokens";
import { c, dur, ease, radius, space } from "./theme";
import { Press, T } from "./primitives";
import { buzz } from "./now";

const TRACK_W = 52;
const TRACK_H = 32;
const KNOB = TRACK_H - space[1];

/**
 * A 52 × 32 switch. `label` names it for screen readers; `caption` sits under the label when the setting needs one more
 * line ("Light comes later"). Disabled keeps its colour so an on-and-locked setting still reads as on.
 */
export function Switch({ value, onChange, disabled, label, caption }: { value: boolean; onChange?: (v: boolean) => void; disabled?: boolean; label: string; caption?: string }) {
  const knob = useAnimatedStyle(() => ({
    transform: [{ translateX: withTiming(value ? TRACK_W - KNOB - space[0.5] : space[0.5], { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System }) }],
  }), [value]);
  return (
    <Press
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityHint={caption}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      disabled={disabled || !onChange}
      onPress={() => { buzz("light"); onChange?.(!value); }}
      style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space[4], minHeight: 44 }}
    >
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="body">{label}</T>
        {caption && <T v="caption" tone="secondary">{caption}</T>}
      </View>
      <View style={{ width: TRACK_W, height: TRACK_H, borderRadius: radius.pill, backgroundColor: value ? palette.pitch : c.surface.raised, justifyContent: "center" }}>
        <Animated.View style={[{ width: KNOB, height: KNOB, borderRadius: radius.pill, backgroundColor: c.text.primary }, knob]} />
      </View>
    </Press>
  );
}
