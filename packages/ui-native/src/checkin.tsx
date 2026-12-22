// Check-in (docs/05 §6) and the booking's path (P14): the radar that shows how far you are from the pitch, and the
// timeline a booking moves along. Web twins to follow in @arena/ui-web.
import { useEffect } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { ReduceMotion, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { PinMark, StatusSymbol, svgA11y } from "@arena/brand/native";
import { km, metres } from "@arena/format";
import { c, dur, ease, radius, space, stack } from "./theme";
import { Row, T } from "./primitives";

export type RadarState = "locating" | "far" | "near" | "live" | "off";
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** "640 m" under a kilometre, "2.1 km" from there. */
export const distanceLabel = (m: number) => (m < 1000 ? metres(m) : km(m / 1000));

/**
 * The check-in radar. The pitch sits in the centre of a Night ground, a dashed chalk ring marks 200 m and your dot
 * travels in along one path as `distanceM` falls. Inside the ring the ring turns solid Signal; on "live" the pin's
 * shoulder lights with the floodlight pulse. Locating: the ring breathes (opacity only). Reduce motion: no breathing.
 */
export function CheckInRadar({ distanceM, radiusM = 200, state, caption, label, size = 296, style }: {
  distanceM?: number; radiusM?: number; state: RadarState; caption: string; label: string; size?: number; style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const R = Math.round(size * 0.3);
  const MAX = R * 1.5;
  const mid = size / 2;
  const bearing = -0.72;
  const d = useSharedValue(distanceM ?? radiusM * 4);
  useEffect(() => {
    if (distanceM === undefined) return;
    d.value = withTiming(distanceM, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System });
  }, [distanceM, d]);
  const dot = useAnimatedStyle(() => {
    const px = Math.min(MAX, (d.value / radiusM) * R);
    return { transform: [{ translateX: Math.cos(bearing) * px }, { translateY: Math.sin(bearing) * px }] };
  });
  const inside = state === "near" || state === "live";
  const solid = useSharedValue(inside ? 1 : 0);
  useEffect(() => {
    solid.value = withTiming(inside ? 1 : 0, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System });
  }, [inside, solid]);
  const breath = useSharedValue(1);
  useEffect(() => {
    if (state === "locating" && !reduce) breath.value = withRepeat(withSequence(withTiming(0.35, { duration: 800, easing: ease }), withTiming(1, { duration: 800, easing: ease })), -1, false);
    else breath.value = withTiming(1, { duration: dur.change, easing: ease });
  }, [state, reduce, breath]);
  const dashedProps = useAnimatedProps(() => ({ opacity: (1 - solid.value) * breath.value }));
  const greenProps = useAnimatedProps(() => ({ opacity: solid.value }));
  const showDot = state === "far" || state === "near" || state === "live";
  return (
    <View accessibilityRole="summary" style={[{ gap: stack.group, alignItems: "center" }, style]} accessible accessibilityLabel={label}>
      <View style={{ width: size, height: size, borderRadius: radius.lg, backgroundColor: c.surface.panel, overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
        <Svg width={size} height={size} {...svgA11y()} style={{ position: "absolute" }}>
          {/* Two quiet streets, so the ground reads as a map and not a dial. */}
          <Path d={`M0 ${mid * 1.36}Q${mid} ${mid * 1.2} ${size} ${mid * 1.44}`} stroke={c.line.divider} strokeWidth={8} fill="none" />
          <Path d={`M${mid * 0.6} 0Q${mid * 0.72} ${mid} ${mid * 0.5} ${size}`} stroke={c.line.divider} strokeWidth={8} fill="none" />
          <AnimatedCircle cx={mid} cy={mid} r={R} stroke={c.line.strong} strokeWidth={1.5} strokeDasharray="3 7" strokeLinecap="round" fill="none" animatedProps={dashedProps} />
          <AnimatedCircle cx={mid} cy={mid} r={R} stroke={c.status.live.dot} strokeWidth={2} fill="none" animatedProps={greenProps} />
        </Svg>
        {/* The pin's tip marks the pitch: lift it by half its height so the tip sits on the ring's centre. */}
        <View style={{ transform: [{ translateY: -22 }] }}>
          <PinMark size={44} status={state === "live" ? "live" : undefined} pulse={state === "live"} />
        </View>
        {showDot && (
          <Animated.View accessibilityElementsHidden style={[{ position: "absolute", width: 16, height: 16, borderRadius: 8, backgroundColor: c.text.primary, borderWidth: 3, borderColor: c.surface.panel }, dot]} />
        )}
      </View>
      <View style={{ alignItems: "center", gap: stack.pair, minHeight: 56 }}>
        {distanceM !== undefined && state !== "locating" && state !== "off" && <T v="scoreM" style={{ fontVariant: ["tabular-nums"] }}>{distanceLabel(distanceM)}</T>}
        {!!caption && <T v="body" tone="secondary" style={{ textAlign: "center" }}>{caption}</T>}
      </View>
    </View>
  );
}

export type TimelineStepState = "done" | "current" | "next" | "off";
export interface TimelineStep { key: string; title: string; meta?: string; state: TimelineStepState }

/** Where a booking has got to: done steps filled, the current one live, the next ones quiet, a stopped one marked closed. */
export function BookingTimeline({ steps, label }: { steps: ReadonlyArray<TimelineStep>; label: string }) {
  return (
    <View accessibilityRole="summary" accessibilityLabel={label}>
      {steps.map((s, i) => {
        const last = i === steps.length - 1;
        return (
          <Row key={s.key} style={{ alignItems: "stretch" }}>
            <View style={{ width: 24, alignItems: "center" }}>
              <View style={{ height: 26, justifyContent: "center" }}>
                {s.state === "current" ? <StatusSymbol status="live" size={16} pulse /> : s.state === "off" ? <StatusSymbol status="closed" size={16} /> : (
                  <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: s.state === "done" ? c.text.primary : "transparent", borderWidth: s.state === "next" ? 1 : 0, borderColor: c.line.strong }} />
                )}
              </View>
              {!last && <View style={{ flex: 1, width: 1, backgroundColor: c.line.divider }} />}
            </View>
            <Row style={{ flex: 1, gap: space[3], paddingLeft: space[3], paddingBottom: last ? 0 : space[5], alignItems: "flex-start" }}>
              <T v={s.state === "current" ? "bodyStrong" : "body"} tone={s.state === "next" ? "secondary" : "primary"} style={{ flex: 1 }}>{s.title}</T>
              {s.meta && <T v="caption" tone="secondary" style={{ fontVariant: ["tabular-nums"], paddingTop: space[1] }}>{s.meta}</T>}
            </Row>
          </Row>
        );
      })}
    </View>
  );
}
