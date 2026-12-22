// Fold: a card that opens in place (owner, 22 Dec 2026, 13:14: "make the calender a beautifully designed accordion").
// The head is one press: a title, a short line under it, and a chevron that turns as it opens. Folded, a preview sits
// under the head inside the same press, so the whole card opens it; opened, the body takes its place. The parent's
// LinearTransition carries the height; preview and body cross-fade. First used by the calendar on merchant Today.
import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import Animated, { FadeIn, FadeOut, LinearTransition, ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { c, dur, ease, radius, space, stack } from "./theme";
import { Icon, Press, Row, T } from "./primitives";

const settle = LinearTransition.duration(dur.change).easing(ease);

export function Fold({ title, line, open, onToggle, preview, children, hint }: {
  title: string;
  /** One short line under the title: what's inside, in numbers. */
  line?: string;
  open: boolean;
  onToggle: () => void;
  /** Shown folded, under the head, inside the press. */
  preview?: ReactNode;
  /** Shown opened. */
  children: ReactNode;
  /** What opening does, for screen readers. */
  hint?: string;
}) {
  const turn = useSharedValue(open ? 1 : 0);
  useEffect(() => { turn.value = withTiming(open ? 1 : 0, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System }); }, [open, turn]);
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 180}deg` }] }));
  return (
    <Animated.View layout={settle} style={{ borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.base, overflow: "hidden" }}>
      <Press onPress={onToggle} accessibilityRole="button" accessibilityState={{ expanded: open }} accessibilityLabel={line ? `${title}, ${line}` : title} accessibilityHint={open ? undefined : hint}
        style={{ paddingHorizontal: space[5], paddingTop: space[5], paddingBottom: open ? space[4] : space[5], gap: stack.group }}>
        <Row style={{ gap: space[3], alignItems: "center" }}>
          <View style={{ flex: 1, gap: stack.pair }}>
            <T v="bodyStrong" accessibilityRole="header">{title}</T>
            {line ? <T v="caption" tone="secondary" numberOfLines={1}>{line}</T> : null}
          </View>
          <Animated.View style={chevron}><Icon name="down" size={20} color={c.text.secondary} /></Animated.View>
        </Row>
        {!open && preview ? (
          <Animated.View entering={FadeIn.duration(dur.change).easing(ease)} exiting={FadeOut.duration(dur.feedback)}>{preview}</Animated.View>
        ) : null}
      </Press>
      {open ? (
        <Animated.View entering={FadeIn.duration(dur.change).easing(ease)} exiting={FadeOut.duration(dur.feedback)} style={{ paddingHorizontal: space[2], paddingBottom: space[5], gap: space[4] }}>
          {children}
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}
