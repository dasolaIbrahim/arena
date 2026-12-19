// The walkthrough headline: a per-word mask reveal (docs/06b, copy transitions). Each word rises from a clipped baseline,
// 320 ms on the brand curve, 40 ms apart; the outgoing words drop and fade in 180 ms. No letter typing. Reduce motion:
// a plain cross-fade. Lines are explicit so Welcome can set its second line in live green.
import { useEffect, useState } from "react";
import { PixelRatio, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { T, space, type, type Tone } from "@arena/ui-native";
import { clamp01, easeFn } from "./anim";

export type HeadlineLine = { text: string; tone?: Tone };

const IN = 320;
const STAGGER = 40;
const OUT = 180;

type Shown = { id: number; lines: readonly HeadlineLine[]; out: boolean };

export function Headline({ id, lines }: { id: number; lines: readonly HeadlineLine[] }) {
  const [shown, setShown] = useState<Shown[]>(() => [{ id, lines, out: false }]);
  // The lines belong to the id: a new id brings new lines in while the old ones leave (adjusted during render).
  const [lastId, setLastId] = useState(id);
  if (id !== lastId) {
    setLastId(id);
    setShown((prev) => [...prev.filter((h) => h.id !== id).map((h) => ({ ...h, out: true })), { id, lines, out: false }]);
  }
  useEffect(() => {
    const tm = setTimeout(() => setShown((prev) => prev.filter((h) => !h.out)), OUT + 60);
    return () => clearTimeout(tm);
  }, [id]);
  return (
    <View accessible accessibilityRole="header" accessibilityLabel={lines.map((l) => l.text).join(". ")}>
      {shown.map((h) => <Words key={h.id} lines={h.lines} out={h.out} />)}
    </View>
  );
}

function Words({ lines, out }: { lines: readonly HeadlineLine[]; out: boolean }) {
  const reduce = useReducedMotion();
  const r = useSharedValue(out ? 1 : 0);
  const words = lines.flatMap((l, li) => l.text.split(" ").map((w) => ({ w, li, tone: l.tone })));
  const total = reduce ? 200 : IN + STAGGER * (words.length - 1);
  useEffect(() => {
    r.value = withTiming(out ? 0 : 1, { duration: out ? (reduce ? 120 : OUT) : total, easing: Easing.linear });
  }, [out, r, total, reduce]);
  const lh = (type.displayM.lineHeight ?? 28) * Math.min(1.3, PixelRatio.getFontScale());
  let i = 0;
  return (
    <View pointerEvents="none" importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={out ? { position: "absolute", top: 0, left: 0, right: 0 } : undefined}>
      {lines.map((l, li) => (
        <View key={li} style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[2] }}>
          {l.text.split(" ").map((w, wi) => <Word key={wi} w={w} i={i++} total={total} r={r} lh={lh} tone={l.tone} out={out} reduce={reduce} />)}
        </View>
      ))}
    </View>
  );
}

function Word({ w, i, total, r, lh, tone, out, reduce }: { w: string; i: number; total: number; r: SharedValue<number>; lh: number; tone?: Tone; out: boolean; reduce: boolean }) {
  const a = useAnimatedStyle(() => {
    if (reduce) return { opacity: r.value, transform: [{ translateY: 0 }] };
    if (out) return { opacity: r.value, transform: [{ translateY: (1 - r.value) * lh * 0.5 }] };
    const e = easeFn(clamp01((r.value * total - i * STAGGER) / IN));
    return { opacity: e, transform: [{ translateY: (1 - e) * lh }] };
  });
  return (
    <View style={{ height: lh, overflow: "hidden" }}>
      <Animated.View style={a}>
        <T v="displayM" tone={tone}>{w}</T>
      </Animated.View>
    </View>
  );
}
