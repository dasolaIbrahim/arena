// One lane of hours for one arena (docs/14: the arena is the unit, so no court columns). Opens at now, the picked hours
// read as one run, a booked hour says so when tapped, and the picked chip shakes when someone else takes it first.
import { useEffect, useRef, useState, type ComponentRef } from "react";
import { ScrollView, View } from "react-native";
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import type { Slot } from "@arena/api";
import { en } from "@arena/copy";
import { buzz, c, dur, fadeIn, fadeOut, gutter, radius, SlotChip, space, T } from "@arena/ui-native";

const CELL = 56 + space[2];

export function Lane({ slots, selected, onSelect, now, today, shake }: { slots: ReadonlyArray<Slot>; selected?: Slot; onSelect: (s: Slot) => void; now: number; today: boolean; shake: number }) {
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => {
    if (!tip) return;
    const t = setTimeout(() => setTip(null), 1600);
    return () => clearTimeout(t);
  }, [tip]);
  const nowIndex = today ? slots.findIndex((x) => Date.parse(x.start) > now) : -1;
  const lane = useRef<ComponentRef<typeof ScrollView>>(null);
  const first = slots[0]?.start;
  useEffect(() => {
    const i = Math.max(nowIndex, selected ? slots.findIndex((x) => x.start === selected.start) - 1 : -1, 0);
    requestAnimationFrame(() => lane.current?.scrollTo({ x: Math.max(0, i * CELL - space[2]), animated: false }));
    // When the day or the length changes, not on every pick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first, slots.length, nowIndex >= 0]);

  const x = useSharedValue(0);
  useEffect(() => {
    if (!shake) return;
    const s = (v: number) => withTiming(v, { duration: dur.change / 6, easing: Easing.linear, reduceMotion: ReduceMotion.System });
    x.value = withSequence(s(-6), s(6), s(-6), s(6), s(-6), s(0));
  }, [shake, x]);
  const shaking = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  const covered = (s: Slot) => !!selected && Date.parse(s.start) >= Date.parse(selected.start) && Date.parse(s.start) < Date.parse(selected.end);
  return (
    <ScrollView ref={lane} horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, paddingTop: space[8], paddingBottom: space[2], gap: space[2] }} accessibilityLabel={en.book.pickTime}>
      {slots.map((s, i) => {
        const isSel = selected?.start === s.start;
        const chip = <SlotChip slot={s} state={isSel ? "selected" : undefined} inRange={!isSel && covered(s)} onPress={() => onSelect(s)} onTaken={() => { buzz("warning"); setTip(s.start); }} />;
        return (
          <View key={s.start}>
            {i === nowIndex && <View accessibilityRole="image" accessibilityLabel={en.book.now} style={{ position: "absolute", left: -space[1] - 1, top: -space[2], bottom: -space[2], width: 2, borderRadius: 1, backgroundColor: c.status.live.dot }} />}
            {isSel ? <Animated.View style={shaking}>{chip}</Animated.View> : chip}
            {tip === s.start && (
              <Animated.View entering={fadeIn(dur.change)} exiting={fadeOut(dur.feedback)} accessibilityLiveRegion="polite"
                style={{ position: "absolute", bottom: 48 + space[2], alignSelf: "center", paddingVertical: space[1], paddingHorizontal: space[3], borderRadius: radius.pill, backgroundColor: c.surface.raised }}>
                <T v="caption" numberOfLines={1}>{en.book.booked}</T>
              </Animated.View>
            )}
          </View>
        );
      })}
    </ScrollView>
  );
}
