import { Children, Fragment, useEffect, type ReactNode } from "react";
import { Platform, Pressable, Text, View, type PressableProps, type StyleProp, type TextProps, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from "react-native-reanimated";
import { svgA11y } from "@arena/brand/native";
import { ICONS, ICON_STROKE, type IconName, type IconSize } from "@arena/icons";
import { c, dur, ease, type, type TypeName } from "./theme";

export type Tone = "primary" | "secondary" | "tertiary" | "disabled" | "live" | "error" | "warning" | "onPanel" | "onPanelMuted" | "inverse" | "link";
const TONE: Record<Tone, string> = {
  primary: c.text.primary, secondary: c.text.secondary, tertiary: c.text.tertiary, disabled: c.text.disabled,
  live: c.status.live.fg, error: c.feedback.error, warning: c.feedback.warning, onPanel: c.text.onPanel,
  onPanelMuted: c.text.onPanelMuted, inverse: c.text.inverse, link: c.text.link,
};

/** Headlines and titles balance their lines, so no word is left alone (owner, 23 Dec 2026: "fix everywhere"):
 *  Android's balanced breaks, iOS's push-out, and CSS text-wrap on the web build. */
const BALANCE_WEB = { textWrap: "balance" } as unknown as TextStyle;
const balanced = (v: TypeName) => v.startsWith("display") || v.startsWith("title");

/** Type from the six-size scale (Sora). Scales with the system font size up to 1.3×. */
export function T({ v = "body", tone = "primary", style, children, ...rest }: { v?: TypeName; tone?: Tone; children?: ReactNode } & TextProps) {
  const head = balanced(v);
  return (
    <Text
      maxFontSizeMultiplier={1.3}
      textBreakStrategy={head ? "balanced" : undefined}
      lineBreakStrategyIOS={head ? "push-out" : undefined}
      style={[type[v], { color: TONE[tone] }, head && Platform.OS === "web" ? BALANCE_WEB : null, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

/** The one Icon API: brand sizes 16 / 20 / 24 / 32, one colour. */
export function Icon({ name, size = 24, color = c.text.primary }: { name: IconName; size?: IconSize; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...svgA11y()}>
      {ICONS[name].map((p, i) =>
        "fill" in p && p.fill ? <Path key={i} d={p.d} fill={color} /> : (
          <Path key={i} d={p.d} fill="none" stroke={color} strokeWidth={ICON_STROKE} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={"dash" in p ? p.dash : undefined} />
        ),
      )}
    </Svg>
  );
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Every tappable thing: scales to 0.97 on press and back, on the UI thread, in the brand easing. */
export function Press({ style, children, disabled, onPressIn, onPressOut, ...rest }: { style?: StyleProp<ViewStyle>; children?: ReactNode } & Omit<PressableProps, "style" | "children">) {
  const s = useSharedValue(1);
  const a = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  // React Native Web drops accessibilityState, so switches, chips and tabs told screen readers nothing on the web
  // (found 19 Dec 2026). The same state goes out as aria-* too.
  const st = rest.accessibilityState;
  // A button that is on or off (a chip, a slot) says aria-pressed; aria-selected belongs to tabs, options and rows (axe aria-allowed-attr).
  // Only a button given a `selected` state is a toggle: Back and Menu pass none and announce none.
  const toggle = (rest.accessibilityRole ?? "button") === "button";
  const sel = st?.selected === undefined ? {} : toggle ? { "aria-pressed": st.selected } : { "aria-selected": st.selected };
  const aria = st ? { "aria-checked": st.checked, ...sel, "aria-disabled": st.disabled, "aria-expanded": st.expanded, "aria-busy": st.busy } : undefined;
  return (
    <AnimatedPressable
      accessibilityRole="button"
      disabled={disabled}
      {...aria}
      onPressIn={(e) => { s.value = withTiming(0.97, { duration: dur.feedback, easing: ease, reduceMotion: ReduceMotion.System }); onPressIn?.(e); }}
      onPressOut={(e) => { s.value = withTiming(1, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System }); onPressOut?.(e); }}
      hitSlop={6}
      style={[style, a]}
      {...rest}
      // React Native Web's Pressable ignores `focusable` and sets its own tabIndex, so a hidden or faded control
      // (a closed swipe action, the walkthrough's waiting buttons) leaves the tab order through tabIndex.
      tabIndex={rest.focusable === false ? -1 : rest.tabIndex}
    >
      {children}
    </AnimatedPressable>
  );
}

/** A content-shaped block that breathes (1.2 s, opacity only); still under reduce motion. */
export function Skeleton({ width = "100%", height = 16, radius = 8, style }: { width?: ViewStyle["width"]; height?: ViewStyle["height"]; radius?: number; style?: StyleProp<ViewStyle> }) {
  const o = useSharedValue(0.55);
  useEffect(() => {
    o.value = withRepeat(withTiming(1, { duration: 1200, easing: ease, reduceMotion: ReduceMotion.System }), -1, true);
  }, [o]);
  const a = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ width, height, borderRadius: radius, backgroundColor: c.surface.raised }, style, a]} />;
}

/**
 * A quiet hairline that groups (owner, 18 Dec 2026: "use deviders where there can be functional .. for grouping purposes..
 * tone down the devider color"): between rows of one list, above a total. Never between unrelated blocks: space does that.
 */
export function Divider({ inset = 0, color = c.line.divider, style }: { inset?: number; color?: string; style?: StyleProp<ViewStyle> }) {
  return <View aria-hidden style={[{ height: 1, marginLeft: inset, backgroundColor: color }, style]} />;
}

/** Rows of one group, a Divider between each (inset to where the text starts, as in iOS lists). `pad` spaces rows that have no padding of their own. */
export function Rows({ inset = 0, pad = 0, color, children }: { inset?: number; pad?: number; color?: string; children: ReactNode }) {
  const items = Children.toArray(children).filter(Boolean);
  return (
    <View>
      {items.map((child, i) => (
        <Fragment key={i}>
          {i > 0 && <Divider inset={inset} color={color} />}
          {pad ? <View style={{ paddingVertical: pad }}>{child}</View> : child}
        </Fragment>
      ))}
    </View>
  );
}

export const Row = ({ style, children, ...rest }: ViewProps) => <View style={[{ flexDirection: "row", alignItems: "center" }, style]} {...rest}>{children}</View>;
