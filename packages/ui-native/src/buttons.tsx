import { useEffect, useRef, useState, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { svgA11y } from "@arena/brand/native";
import Animated, { cancelAnimation, Easing, ReduceMotion, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import type { IconName } from "@arena/icons";
import { c, dur, ease, g, radius, space } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { buzz } from "./now";

export type ButtonVariant = "primary" | "go" | "secondary" | "ghost" | "danger";
export type ButtonSize = "l" | "m" | "s";
const H: Record<ButtonSize, number> = { l: 56, m: 48, s: 36 };
/** Every press box is at least 44 tall (docs: ≥ 44 pt targets). The small pill keeps its 36 look; its touch box grows 4 above and below without moving the layout. */
const TOUCH = 44;

/** Three dots that breathe in turn; the button keeps its width while it works. */
function Dots({ color }: { color: string }) {
  return (
    <Row style={{ gap: space[1] }}>
      {[0, 1, 2].map((i) => <Dot key={i} i={i} color={color} />)}
    </Row>
  );
}
function Dot({ i, color }: { i: number; color: string }) {
  const o = useSharedValue(0.3);
  useEffect(() => {
    o.value = withDelay(i * 150, withRepeat(withSequence(withTiming(1, { duration: 400, easing: ease }), withTiming(0.3, { duration: 400, easing: ease })), -1, false, undefined, ReduceMotion.System));
  }, [i, o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }, a]} />;
}

/**
 * One button for the whole app. Primary (Signal) once per screen; Go is the green "it's on" for check-in and confirm.
 * `price` sets the label left and the amount right. Disabled buttons say why underneath.
 */
export function Button({ variant = "primary", size = "l", icon, price, loading, disabled, reason, full = true, focusable, onPress, children, style }: {
  variant?: ButtonVariant; size?: ButtonSize; icon?: IconName; price?: string; loading?: boolean; disabled?: boolean; reason?: string; full?: boolean;
  /** False while the button is faded out (a cross-fade keeps it mounted): keyboard focus skips it. */
  focusable?: boolean;
  onPress?: () => void; children: ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const v = c.action[variant];
  const off = disabled || loading;
  // Disabled keeps its label readable (5:1 on the raised tone, QA 22 Dec 2026): it is the only thing saying what the button will do.
  const fg = disabled ? c.text.secondary : v.fg;
  const grow = Math.max(0, TOUCH - H[size]) / 2;
  return (
    <View style={[{ gap: space[2] }, full ? { alignSelf: "stretch" } : { alignSelf: "flex-start" }, style]}>
      <Press
        disabled={off}
        onPress={onPress}
        focusable={focusable}
        accessibilityState={{ disabled: !!disabled, busy: !!loading }}
        accessibilityLabel={typeof children === "string" ? (price ? `${children}, ${price}` : children) : undefined}
        style={{ minHeight: H[size] + grow * 2, marginVertical: -grow, minWidth: 44, justifyContent: "center" }}
      >
        {/* Heights are minimums: at large text sizes (up to 1.3×) a long label wraps and the button grows instead of
            clipping (found on "Continue with phone number", 22 Dec 2026). At the default size nothing changes. */}
        <View style={{
          minHeight: H[size], paddingVertical: space[2], borderRadius: radius.pill, paddingHorizontal: size === "s" ? space[4] : space[6],
          backgroundColor: disabled ? c.surface.raised : v.bg, flexDirection: "row", alignItems: "center",
          justifyContent: price && !loading ? "space-between" : "center", gap: space[2],
        }}>
          {loading ? <Dots color={fg} /> : (
            <>
              <Row style={{ gap: space[2], flexShrink: 1 }}>
                {icon && <Icon name={icon} size={size === "s" ? 16 : 20} color={fg} />}
                <T v={size === "s" ? "label" : "button"} style={{ color: fg, flexShrink: 1, textAlign: price ? "left" : "center" }}>{children}</T>
              </Row>
              {price && <T v={size === "s" ? "label" : "button"} style={{ color: fg, fontVariant: ["tabular-nums"] }}>{price}</T>}
            </>
          )}
        </View>
      </Press>
      {disabled && reason && <T v="caption" tone="secondary" style={{ textAlign: "center" }}>{reason}</T>}
    </View>
  );
}

/** A 44 pt round icon button. Glass only when it floats over a photo or the map. */
export function IconButton({ icon, label, tone = "base", selected, onPress, color }: { icon: IconName; label: string; tone?: "base" | "plain" | "glass"; selected?: boolean; onPress?: () => void; color?: string }) {
  const bg = tone === "base" ? c.surface.raised : tone === "glass" ? g.frostedSolid : "transparent";
  return (
    <Press onPress={onPress} accessibilityLabel={label} accessibilityState={selected === undefined ? undefined : { selected }}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: bg }}>
      <Icon name={icon} size={20} color={color ?? c.text.primary} />
    </Press>
  );
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const RING = 2 * Math.PI * 25;

/**
 * Press and hold for 900 ms to confirm (check-in, cancel). A ring fills round the button; let go early and it runs back.
 * A light tap of haptics at the start and a firm one when it completes.
 */
export function HoldButton({ label, doneLabel, icon = "check", onComplete, tone = "go", disabled }: { label: string; doneLabel: string; icon?: IconName; onComplete?: () => void; tone?: "go" | "danger"; disabled?: boolean }) {
  const p = useSharedValue(0);
  const [done, setDone] = useState(false);
  const finished = useRef(false);
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setDone(true);
    buzz("success");
    onComplete?.();
  };
  const ring = useAnimatedProps(() => ({ strokeDashoffset: RING * (1 - p.value) }));
  const v = c.action[tone];
  return (
    <Row style={{ gap: space[4] }}>
      <Press
        disabled={disabled || done}
        accessibilityLabel={done ? doneLabel : label}
        accessibilityHint={label}
        onLongPress={() => {}}
        delayLongPress={900}
        onPressIn={() => {
          if (done) return;
          buzz("light");
          p.value = withTiming(1, { duration: 900, easing: Easing.linear, reduceMotion: ReduceMotion.Never }, (ok) => { if (ok) runOnJS(finish)(); });
        }}
        onPressOut={() => {
          if (done) return;
          cancelAnimation(p);
          p.value = withTiming(0, { duration: dur.change, easing: ease });
        }}
        style={{ width: 56, height: 56, alignItems: "center", justifyContent: "center" }}
      >
        <View style={{ position: "absolute", width: 44, height: 44, borderRadius: 22, backgroundColor: done ? v.bg : c.surface.raised }} />
        <Svg width={56} height={56} viewBox="0 0 56 56" {...svgA11y()} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
          <Circle cx={28} cy={28} r={25} stroke={c.line.default} strokeWidth={3} fill="none" />
          <AnimatedCircle cx={28} cy={28} r={25} stroke={v.bg} strokeWidth={3} fill="none" strokeLinecap="round" strokeDasharray={RING} animatedProps={ring} />
        </Svg>
        <Icon name={icon} size={20} color={done ? v.fg : c.text.primary} />
      </Press>
      <T v="bodyStrong" tone={disabled ? "disabled" : "primary"}>{done ? doneLabel : label}</T>
    </Row>
  );
}
