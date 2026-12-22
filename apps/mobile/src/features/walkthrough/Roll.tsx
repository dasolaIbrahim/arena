// A number that rolls into place (docs/05 §10): each digit is a column of 0 to 9 that slides, starting from the right.
// Transform only. `t` is 0 → 1; digits roll from `from` (or from 0) to `to`; the other characters (₦ , . m) stay put.
import { View } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { T, type, type Tone, type TypeName } from "@arena/ui-native";
import { clamp01, easeFn } from "./anim";

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const STAGGER = 0.08;

export function Roll({ to, from, t, v = "scoreM", tone = "primary", label }: { to: string; from?: string; t: SharedValue<number>; v?: TypeName; tone?: Tone; label: string }) {
  const chars = to.split("");
  const digitAt = chars.map((ch, i) => (/\d/.test(ch) ? i : -1)).filter((i) => i >= 0);
  const count = digitAt.length;
  const size = type[v].fontSize ?? 24;
  const lh = type[v].lineHeight ?? size * 1.1;
  const w = Math.ceil(size * 0.66);
  return (
    <View accessibilityRole="summary" accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "flex-end", height: lh, overflow: "hidden" }}>
      {chars.map((ch, i) => {
        const k = digitAt.indexOf(i);
        if (k < 0) return <T key={i} v={v} tone={tone}>{ch}</T>;
        const fromCh = from?.[i];
        return <Digit key={i} from={fromCh && /\d/.test(fromCh) ? Number(fromCh) : 0} to={Number(ch)} order={count - 1 - k} count={count} t={t} v={v} tone={tone} lh={lh} w={w} />;
      })}
    </View>
  );
}

function Digit({ from, to, order, count, t, v, tone, lh, w }: { from: number; to: number; order: number; count: number; t: SharedValue<number>; v: TypeName; tone: Tone; lh: number; w: number }) {
  const a = useAnimatedStyle(() => {
    const start = order * STAGGER;
    const span = 1 - (count - 1) * STAGGER;
    const e = easeFn(clamp01((t.value - start) / span));
    return { transform: [{ translateY: -lh * (from + (to - from) * e) }] };
  });
  return (
    <View style={{ width: w, height: lh, overflow: "hidden" }}>
      <Animated.View style={a}>
        {DIGITS.map((d) => (
          <T key={d} v={v} tone={tone} style={{ textAlign: "center", height: lh }}>{d}</T>
        ))}
      </Animated.View>
    </View>
  );
}
