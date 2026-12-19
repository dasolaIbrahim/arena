// P00 Splash: the brand reveal exactly as the book draws it (ed. 2 p 59): the pin fades up 0–250 ms, the wordmark slides in
// 500–750 ms, the dot lights at 1000 ms. Then the hand-off: the wordmark fades and the pin shrinks and travels to its place
// on the map, where the stage's hero pin takes over (a shared element: no cut). Reduce motion: the logo whole and still,
// then one 200 ms cross-fade. One clock (ms) drives every layer, so `frozenAt` can hold any instant for a screenshot.
import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { LOCKUP, MARK_BOX, WORDMARK } from "@arena/brand";
import { PinMark, Wordmark } from "@arena/brand/native";
import { motion } from "@arena/tokens";
import { buzz, c, dur, ease } from "@arena/ui-native";
import { mix, seg } from "./anim";

const S = 56;
const C = S / LOCKUP.markC;
const PIN_W = (S * MARK_BOX.w) / MARK_BOX.h;
const GAP = LOCKUP.gapC * C;
const WM_W = WORDMARK.widthC * C;
/** The pin's tip and its live dot, as fractions of the mark box (48-unit grid: tip (24, 46.5), dot (40.5, 5.5) r 4.25). */
const TIP_FX = (24 - MARK_BOX.x) / MARK_BOX.w;
const DOT_FX = (40.5 - MARK_BOX.x) / MARK_BOX.w;
const DOT_FY = (5.5 - MARK_BOX.y) / MARK_BOX.h;
const DOT_D = (8.5 / MARK_BOX.h) * S;

const [PIN0, PIN1] = motion.reveal.pinIn;
const [WM0, WM1] = motion.reveal.wordmarkIn;
const [DOT0] = motion.reveal.dotOn;
const HOLD_TO = 1700;
const TRAVEL0 = 1800;
const TRAVEL1 = TRAVEL0 + dur.enter;
export const SPLASH_TOTAL = TRAVEL1;

export type SplashTarget = { tipX: number; tipY: number; size: number };

export function Splash({ width, height, target, frozenAt, reduce, onDone }: { width: number; height: number; target: SplashTarget; frozenAt?: number; reduce: boolean; onDone: () => void }) {
  const t = useSharedValue(frozenAt ?? (reduce ? DOT0 + dur.feedback : 0));
  const fade = useSharedValue(1);

  useEffect(() => {
    if (frozenAt !== undefined) return;
    if (reduce) {
      fade.value = withDelay(dur.reveal, withTiming(0, { duration: dur.feedback, easing: ease }, (ok) => { if (ok) runOnJS(onDone)(); }));
      return;
    }
    t.value = withTiming(SPLASH_TOTAL, { duration: SPLASH_TOTAL, easing: Easing.linear }, (ok) => { if (ok) runOnJS(onDone)(); });
    const tm = setTimeout(() => buzz("light"), DOT0);
    return () => clearTimeout(tm);
    // Runs once: the clock is the animation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The lockup, centred; the pin's box and the point it travels to.
  const left0 = (width - (PIN_W + GAP + WM_W)) / 2;
  const top0 = (height - S) / 2;
  const cx = left0 + PIN_W / 2;
  const cy = top0 + S / 2;
  const k = target.size / S;
  const tx = target.tipX - cx - k * (left0 + PIN_W * TIP_FX - cx);
  const ty = target.tipY - cy - k * (top0 + S - cy);

  const root = useAnimatedStyle(() => ({ opacity: fade.value }));
  const bg = useAnimatedStyle(() => ({ opacity: 1 - seg(t.value, TRAVEL0 + 50, TRAVEL1) }));
  const pin = useAnimatedStyle(() => {
    const e = seg(t.value, TRAVEL0, TRAVEL1);
    const up = seg(t.value, PIN0, PIN1);
    return { opacity: up, transform: [{ translateX: tx * e }, { translateY: (1 - up) * 6 + ty * e }, { scale: mix(e, 1, k) }] };
  });
  const dot = useAnimatedStyle(() => ({ opacity: seg(t.value, DOT0, DOT0 + dur.feedback) }));
  const ring = useAnimatedStyle(() => {
    const e = seg(t.value, DOT0, DOT0 + dur.pulse);
    return { opacity: motion.pulse.ringOpacityFrom * (1 - e) * seg(t.value, DOT0 - 1, DOT0), transform: [{ scale: mix(e, 1, motion.pulse.ringScaleTo) }] };
  });
  const wordmark = useAnimatedStyle(() => {
    const inn = seg(t.value, WM0, WM1);
    const out = seg(t.value, HOLD_TO, HOLD_TO + dur.change);
    return { opacity: inn - out, transform: [{ translateX: -12 * (1 - inn) - 8 * out }] };
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, root]} accessible accessibilityRole="image" accessibilityLabel="ARENA">
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }, bg]} />
      <Animated.View style={[{ position: "absolute", left: left0 + PIN_W + GAP, top: top0 + (S - C) / 2 }, wordmark]}>
        <Wordmark cap={C} />
      </Animated.View>
      <Animated.View style={[{ position: "absolute", left: left0, top: top0, width: PIN_W, height: S }, pin]}>
        <PinMark size={S} dot="mono" />
        <Animated.View style={[StyleSheet.absoluteFill, dot]}>
          <PinMark size={S} dot="live" />
        </Animated.View>
        <Animated.View pointerEvents="none" style={[{ position: "absolute", left: PIN_W * DOT_FX - DOT_D / 2, top: S * DOT_FY - DOT_D / 2, width: DOT_D, height: DOT_D, borderRadius: DOT_D / 2, borderWidth: 1.5, borderColor: c.status.live.dot }, ring]} />
      </Animated.View>
      <View />
    </Animated.View>
  );
}
