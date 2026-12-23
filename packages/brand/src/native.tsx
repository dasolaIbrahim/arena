// @arena/brand/native: the Live Pin, its status badges, sport MapPins, the StatusSymbol and the Logo for React Native
// (react-native-svg), with the same props as the web marks and the same geometry (imported from ./web). Floodlight only
// for now (owner, 18 Dec 2026: dark only). The live badge pulses 1 → 1.3 over 800 ms at most every 2 s; still under reduce motion.
import { useEffect, useId } from "react";
import { Platform, View, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, G, Mask, Path, Rect } from "react-native-svg";
import Animated, { Easing, cancelAnimation, makeMutable, useAnimatedProps, useReducedMotion, withDelay, withRepeat, withSequence, withTiming } from "react-native-reanimated";
import { motion, palette, themes } from "@arena/tokens";
import { CENTRE_BAR, COURT_WINDOW, DOT, HEAD_PATH, LOCKUP, MARK_BOX, PIN_VIEWBOX, PITCH_CUT, STATUS_LABEL, WORDMARK, type Sport, type Status } from "./web";

export { STATUS_LABEL, DOT, HEAD_PATH, MARK_BOX, PIN_VIEWBOX, type Sport, type Status };

const T = themes.floodlight;
const LIVE = palette.signal;
const GLYPH = palette.black;
const PIN = palette.chalk;
const STATUS_DOT: Record<Status, string> = {
  live: T.status.live.dot, available: T.status.available.dot, booked: T.status.booked.dot,
  full: T.status.full.dot, ask: T.status.ask.dot, closed: T.status.closed.dot,
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

// One clock for every live element on screen (docs/05 §1: they breathe in sync, and the pulse is one animation value, not one
// per pin). It starts with the first live mark that mounts and stops when the last one goes. 0 → 1 over `pulse` on the brand
// curve, then a rest until `pulseEvery`; still under reduce motion.
const clock = makeMutable(0);
let watching = 0;
function usePulseClock() {
  const still = useReducedMotion();
  useEffect(() => {
    if (still) return;
    if (watching++ === 0) {
      const { pulse, pulseEvery } = motion.duration;
      const [x1, y1, x2, y2] = motion.easing.brand;
      clock.value = withRepeat(
        withSequence(withTiming(1, { duration: pulse, easing: Easing.bezier(x1, y1, x2, y2) }), withDelay(pulseEvery - pulse, withTiming(0, { duration: 0 }))),
        -1,
      );
    }
    return () => {
      if (--watching === 0) { cancelAnimation(clock); clock.value = 0; }
    };
  }, [still]);
  return clock;
}

/** The live dot and its ring, on the shared clock: the dot swells 1 → 1.3 and back while the ring widens and fades. */
function LiveDot() {
  const p = usePulseClock();
  const dot = useAnimatedProps(() => ({ r: DOT.r * (1 + 0.3 * (1 - Math.abs(2 * p.value - 1))) }));
  const ring = useAnimatedProps(() => ({ r: DOT.r * (1 + 0.8 * p.value), strokeOpacity: 0.6 * (1 - p.value) }));
  return (
    <>
      <AnimatedCircle cx={DOT.cx} cy={DOT.cy} fill="none" stroke={STATUS_DOT.live} strokeWidth={1} animatedProps={ring} />
      <AnimatedCircle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill={STATUS_DOT.live} animatedProps={dot} />
    </>
  );
}

/**
 * Accessibility props for an Svg root. With a label it reads as one image; without one it is hidden. react-native-svg
 * hands its props to the DOM on the web, so the web gets ARIA attributes and native gets the RN props.
 */
export function svgA11y(label?: string): object {
  const web = Platform.OS === "web";
  if (label) return web ? { role: "img", "aria-label": label } : { accessible: true, accessibilityRole: "image", accessibilityLabel: label };
  return web ? { "aria-hidden": true } : { accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" };
}

/** `fill` is the pin's colour: a mono dot takes it, as on the web (one-colour versions, brand book p 10). */
export function ShoulderBadge({ status, dot = "live", pulse = false, fill = PIN }: { status?: Status; dot?: "live" | "mono"; pulse?: boolean; fill?: string }) {
  const { cx, cy, r } = DOT;
  if (!status) return <Circle cx={cx} cy={cy} r={r} fill={dot === "live" ? LIVE : fill} />;
  if (status === "available") return <Circle cx={cx} cy={cy} r={3.45} fill="none" stroke={STATUS_DOT.available} strokeWidth={1.6} />;
  return (
    <G>
      {status === "live" && pulse ? <LiveDot /> : <Circle cx={cx} cy={cy} r={r} fill={STATUS_DOT[status]} />}
      {status === "live" && (<><Circle cx={cx} cy={cy} r={2.3} fill="none" stroke={GLYPH} strokeWidth={1.1} /><Circle cx={cx} cy={cy} r={0.9} fill={GLYPH} /></>)}
      {status === "booked" && <Path d="M38.5 5.6L39.9 7L42.6 4.1" fill="none" stroke={GLYPH} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />}
      {status === "full" && (<><Rect x={38.65} y={6} width={1} height={1.7} rx={0.3} fill={GLYPH} /><Rect x={40} y={5} width={1} height={2.7} rx={0.3} fill={GLYPH} /><Rect x={41.35} y={4} width={1} height={3.7} rx={0.3} fill={GLYPH} /></>)}
      {status === "ask" && (<><Path d="M39.3 4.4C39.3 3.4 39.9 2.9 40.6 2.9C41.3 2.9 41.8 3.4 41.8 4.1C41.8 5 40.5 5.1 40.5 6.1" fill="none" stroke={GLYPH} strokeWidth={1.1} strokeLinecap="round" /><Circle cx={40.5} cy={7.6} r={0.6} fill={GLYPH} /></>)}
      {status === "closed" && <Rect x={38.3} y={4.9} width={4.4} height={1.2} rx={0.6} fill={GLYPH} />}
    </G>
  );
}

function CourtLines({ sport, stroke }: { sport: Sport; stroke: string }) {
  const { x, y, w, h } = COURT_WINDOW;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const p = { fill: "none", stroke, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const outer = <Rect x={x} y={y} width={w} height={h} rx={1.5} />;
  switch (sport) {
    case "football5":
      return <G {...p}>{outer}<Path d={`M${cx} ${y}V${y + h}`} /><Circle cx={cx} cy={cy} r={2.6} /><Path d={`M${x} ${y + 3.5}H${x + 4}V${y + h - 3.5}H${x} M${x + w} ${y + 3.5}H${x + w - 4}V${y + h - 3.5}H${x + w}`} /></G>;
    case "football11":
      return <G {...p}>{outer}<Path d={`M${cx} ${y}V${y + h}`} /><Circle cx={cx} cy={cy} r={2.2} /><Path d={`M${x} ${y + 2.5}H${x + 5}V${y + h - 2.5}H${x} M${x + w} ${y + 2.5}H${x + w - 5}V${y + h - 2.5}H${x + w}`} /></G>;
    case "basketball":
      return <G {...p}>{outer}<Path d={`M${cx} ${y}V${y + h}`} /><Circle cx={cx} cy={cy} r={2.2} /><Path d={`M${x} ${y + 3}H${x + 5.5}V${y + h - 3}H${x} M${x + w} ${y + 3}H${x + w - 5.5}V${y + h - 3}H${x + w}`} /><Path d={`M${x + 5.5} ${cy - 2.4}A2.4 2.4 0 0 1 ${x + 5.5} ${cy + 2.4} M${x + w - 5.5} ${cy - 2.4}A2.4 2.4 0 0 0 ${x + w - 5.5} ${cy + 2.4}`} /></G>;
    case "tennis":
      return <G {...p}>{outer}<Path d={`M${cx} ${y - 1}V${y + h + 1}`} /><Path d={`M${x + 5.5} ${y}V${y + h} M${x + w - 5.5} ${y}V${y + h}`} /><Path d={`M${x + 5.5} ${cy}H${x + w - 5.5}`} /></G>;
    case "volleyball":
      return <G {...p}>{outer}<Path d={`M${cx} ${y - 1.5}V${y + h + 1.5}`} /><Path d={`M${x + 7.5} ${y}V${y + h} M${x + w - 7.5} ${y}V${y + h}`} /></G>;
    case "padel":
      return <G {...p}><Rect x={x} y={y} width={w} height={h} rx={2} strokeWidth={2} /><Path d={`M${cx} ${y}V${y + h}`} /><Path d={`M${x + 3.5} ${y}V${y + h} M${x + w - 3.5} ${y}V${y + h}`} /><Path d={`M${x} ${cy}H${x + 3.5} M${x + w - 3.5} ${cy}H${x + w}`} /></G>;
    case "track":
      return <G {...p}><Rect x={x} y={y} width={w} height={h} rx={h / 2} /><Rect x={x + 4} y={y + 3.25} width={w - 8} height={h - 6.5} rx={(h - 6.5) / 2} /></G>;
    case "swimming":
      return <G {...p}>{outer}<Path d={`M${x} ${y + 3.25}H${x + w} M${x} ${cy}H${x + w} M${x} ${y + h - 3.25}H${x + w}`} strokeDasharray="1.6 1.4" /></G>;
  }
}

export function PinShape({ status, dot, sport, pulse, fill = PIN }: { status?: Status; dot?: "live" | "mono"; sport?: Sport; pulse?: boolean; fill?: string }) {
  const maskId = `pin${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <G>
      <Mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={-2} width={48} height={50}>
        <Path d={HEAD_PATH} fill="#fff" />
        {sport ? <CourtLines sport={sport} stroke="#000" /> : <Rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} fill="#000" />}
        <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="#000" />
      </Mask>
      <Path d={HEAD_PATH} fill={fill} mask={`url(#${maskId})`} />
      {!sport && <Rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} fill={fill} />}
      <ShoulderBadge status={status} dot={dot} pulse={pulse} fill={fill} />
    </G>
  );
}

export function PinMark({ status, dot = "live", sport, pulse, size = 32, color = PIN, title, style }: { status?: Status; dot?: "live" | "mono"; sport?: Sport; pulse?: boolean; size?: number; color?: string; title?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Svg viewBox={PIN_VIEWBOX} width={(size * MARK_BOX.w) / MARK_BOX.h} height={size} style={[{ overflow: "visible" }, style]} {...svgA11y(title)}>
      <PinShape status={status} dot={dot} sport={sport} pulse={pulse} fill={color} />
    </Svg>
  );
}

export function MapPin({ sport, status, pulse, size = 40, color = PIN, selected, title, style }: { sport: Sport; status?: Status; pulse?: boolean; size?: number; color?: string; selected?: boolean; title?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Svg viewBox={PIN_VIEWBOX} width={(size * MARK_BOX.w) / MARK_BOX.h} height={size} style={[{ overflow: "visible" }, style]} {...svgA11y(title ?? `${sport} ${status ? STATUS_LABEL[status] : ""}`.trim())}>
      {selected && <Path d={HEAD_PATH} fill="none" stroke={T.text.primary} strokeWidth={2.5} strokeLinejoin="round" />}
      <PinShape status={status} sport={sport} pulse={pulse} fill={color} />
    </Svg>
  );
}

export function StatusSymbol({ status, size = 16, pulse, style }: { status: Status; size?: number; pulse?: boolean; style?: StyleProp<ViewStyle> }) {
  const r = DOT.r;
  return (
    <Svg viewBox={`${DOT.cx - r} ${DOT.cy - r} ${2 * r} ${2 * r}`} width={size} height={size} style={[{ overflow: "visible" }, style]} {...svgA11y()}>
      <ShoulderBadge status={status} pulse={pulse} />
    </Svg>
  );
}

/** The wordmark: ARENA in Sora ExtraBold, drawn as outlines (never live text), one cap height tall. */
export function Wordmark({ cap, color = PIN, title, style }: { cap: number; color?: string; title?: string; style?: StyleProp<ViewStyle> }) {
  return (
    <Svg viewBox={WORDMARK.viewBox} width={WORDMARK.widthC * cap} height={cap} style={[{ overflow: "visible" }, style]} {...svgA11y(title)}>
      <Path d={WORDMARK.d} fill={color} />
    </Svg>
  );
}

/** The logo. `size` is the mark's height; the geometry is LOCKUP (book ed. 2, p 13), shared with the web. */
export function Logo({ variant = "lockup", status, size = 28, color = PIN, dot = "live", pulse, style }: { variant?: "mark" | "wordmark" | "lockup" | "stacked"; status?: Status; size?: number; color?: string; dot?: "live" | "mono"; pulse?: boolean; style?: StyleProp<ViewStyle> }) {
  const stacked = variant === "stacked";
  const C = size / (stacked ? LOCKUP.stackedMarkC : LOCKUP.markC);
  if (variant === "wordmark") return <Wordmark cap={C} color={color} title="ARENA" style={style} />;
  if (variant === "mark") return <PinMark status={status} size={size} color={color} dot={dot} pulse={pulse} style={style} title="ARENA" />;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel="ARENA" style={[{ flexDirection: stacked ? "column" : "row", alignItems: "center", gap: (stacked ? LOCKUP.stackedGapC : LOCKUP.gapC) * C }, style]}>
      <PinMark status={status} size={size} color={color} dot={dot} pulse={pulse} />
      <Wordmark cap={C} color={color} />
    </View>
  );
}
