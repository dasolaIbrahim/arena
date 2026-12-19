// Merchant-mode pieces (Phase 7): KpiTile (over RollingNumber, docs/05 §10), DayBars (the 7-day chart), NotificationRow and
// SwipeRow (one-tap actions with a swipe). Dugout chrome itself (the green header and tab bar) lives in the app; these
// sit on the Floodlight canvas like every other content surface.
import { useState, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Rect } from "react-native-svg";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { FadeIn, ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { StatusSymbol, svgA11y, type Status } from "@arena/brand/native";
import type { IconName } from "@arena/icons";
import { c, dur, ease, radius, space, stack, type } from "./theme";
import { Icon, Press, Row, T, type Tone } from "./primitives";
import { Button, type ButtonVariant } from "./buttons";
import { RollingNumber } from "./numbers";
import { buzz } from "./now";

/** A label over a rolling number, one step up from the canvas; two to a row on a phone. */
export function KpiTile({ label, value, note, tone = "primary" }: { label: string; value: string; note?: string; tone?: Tone }) {
  return (
    <View accessible accessibilityLabel={[label, value, note].filter(Boolean).join(", ")} style={{ flex: 1, padding: space[5], gap: space[2], borderRadius: radius.md, backgroundColor: c.surface.base }}>
      <T v="caption" tone="secondary" numberOfLines={1}>{label}</T>
      <View style={{ height: type.scoreM.lineHeight }}><RollingNumber value={value} v="scoreM" tone={tone} /></View>
      {note && <T v="caption" tone="secondary" numberOfLines={1}>{note}</T>}
    </View>
  );
}

export interface DayBar { key: string; label: string; value: number; text: string }

/** Seven days as bars in SVG; the picked day is Chalk and says its figure. Tap a bar to pick it. */
export function DayBars({ days, selected, onSelect, label, height = 120 }: { days: ReadonlyArray<DayBar>; selected: string; onSelect: (key: string) => void; label: string; height?: number }) {
  const [w, setW] = useState(0);
  const max = Math.max(1, ...days.map((d) => d.value));
  const gap = space[2];
  const bw = days.length ? (w - gap * (days.length - 1)) / days.length : 0;
  const picked = days.find((d) => d.key === selected);
  const top = type.caption.lineHeight ?? 20;
  return (
    <View accessibilityLabel={label} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ gap: space[2] }}>
      <View style={{ height: top + space[2] + height }}>
        {w > 0 && (
          <Svg width={w} height={height} style={{ position: "absolute", left: 0, top: top + space[2] }} {...svgA11y()}>
            {days.map((d, i) => {
              const h = Math.max(4, (d.value / max) * height);
              return <Rect key={d.key} x={i * (bw + gap)} y={height - h} width={bw} height={h} rx={4} fill={d.key === selected ? c.text.primary : c.surface.selected} />;
            })}
          </Svg>
        )}
        {w > 0 && picked && (
          <Animated.View key={picked.key} entering={FadeIn.duration(dur.change).easing(ease).reduceMotion(ReduceMotion.System)} pointerEvents="none"
            style={{ position: "absolute", top: 0, left: days.indexOf(picked) * (bw + gap) + bw / 2 - 60, width: 120, alignItems: "center" }}>
            <T v="label" style={{ fontVariant: ["tabular-nums"] }}>{picked.text}</T>
          </Animated.View>
        )}
        {w > 0 && days.map((d, i) => (
          <Press key={d.key} accessibilityRole="tab" accessibilityLabel={`${d.label}, ${d.text}`} accessibilityState={{ selected: d.key === selected }}
            onPress={() => { buzz("light"); onSelect(d.key); }} style={{ position: "absolute", left: i * (bw + gap), top: 0, width: bw, height: top + space[2] + height }} />
        ))}
      </View>
      <Row>
        {days.map((d) => <T key={d.key} v="caption" tone={d.key === selected ? "primary" : "secondary"} style={{ flex: 1, textAlign: "center" }}>{d.label}</T>)}
      </Row>
    </View>
  );
}

export interface NotificationAction { label: string; variant?: ButtonVariant; onPress: () => void }

/**
 * One notification: a status symbol or icon, the title, one line of body, the time; unread rows carry a Signal dot.
 * Actionable rows (a no-show prompt) offer their one or two actions right in the row.
 */
export function NotificationRow({ icon = "notifications", status, title, body, time, unread, actions, onPress }: {
  icon?: IconName; status?: Status; title: string; body?: string; time: string; unread?: boolean; actions?: ReadonlyArray<NotificationAction>; onPress?: () => void;
}) {
  const label = `${unread ? `${title}, ` : ""}${title}. ${body ?? ""} ${time}`;
  const hasActions = !!actions && actions.length > 0;
  return (
    <View style={{ paddingVertical: space[4] }}>
      {/* The row's press lies behind the words (HTML forbids a button inside a button, and the actions are buttons). */}
      {onPress && <Press onPress={onPress} accessibilityLabel={label} style={StyleSheet.absoluteFill} />}
      <View pointerEvents="box-none" importantForAccessibility={onPress && !hasActions ? "no-hide-descendants" : "auto"} style={{ flexDirection: "row", alignItems: "flex-start", gap: space[4] }}>
        <View pointerEvents="none" style={{ width: 24, height: 24, alignItems: "center", justifyContent: "center", marginTop: 1 }}>
          {status ? <StatusSymbol status={status} size={16} pulse={status === "live"} /> : <Icon name={icon} size={20} color={unread ? c.text.primary : c.text.secondary} />}
        </View>
        <View pointerEvents="box-none" style={{ flex: 1, gap: stack.pair }}>
          <Row pointerEvents="none" style={{ gap: space[3], alignItems: "flex-start" }}>
            <T v={unread ? "bodyStrong" : "body"} style={{ flex: 1 }} numberOfLines={2}>{title}</T>
            <T v="caption" tone="tertiary" style={{ fontVariant: ["tabular-nums"] }}>{time}</T>
          </Row>
          {body && <T v="caption" tone="secondary" numberOfLines={2} pointerEvents="none">{body}</T>}
          {hasActions && (
            <Row style={{ gap: space[2], marginTop: space[2] }}>
              {actions.map((a) => <Button key={a.label} variant={a.variant ?? "secondary"} size="s" full={false} onPress={a.onPress}>{a.label}</Button>)}
            </Row>
          )}
        </View>
        {unread && <View pointerEvents="none" accessibilityElementsHidden style={{ width: 8, height: 8, borderRadius: 4, marginTop: space[2], backgroundColor: c.status.live.dot }} />}
      </View>
    </View>
  );
}

/**
 * Swipe a row left to uncover one action; past halfway (or a flick) it stays open on a critically damped spring that
 * carries the finger's velocity. Tap the action to fire it, tap the row to close. The row's own buttons stay visible,
 * so the swipe is a shortcut, never the only way.
 */
export function SwipeRow({ action, onAction, children, width = 112, style }: { action: { label: string; icon?: IconName; tone?: "go" | "danger" | "secondary" }; onAction: () => void; children: ReactNode; width?: number; style?: StyleProp<ViewStyle> }) {
  const x = useSharedValue(0);
  const spring = (v: number) => ({ velocity: v, mass: 1, stiffness: 484, damping: 44, reduceMotion: ReduceMotion.System }); // critically damped
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-8, 8])
    .onChange((e) => {
      const next = x.value + e.changeX;
      // Past the open edge the row resists; past the start it barely moves.
      x.value = next < -width ? -width + (next + width) * 0.3 : next > 0 ? next * 0.15 : next;
    })
    .onEnd((e) => {
      const open = x.value < -width / 2 || e.velocityX < -500;
      x.value = withSpring(open ? -width : 0, spring(e.velocityX));
      if (open) runOnJS(buzz)("light");
    });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const panel = useAnimatedStyle(() => ({ opacity: Math.min(1, -x.value / (width / 2)) }));
  const close = () => { x.value = withSpring(0, spring(0)); };
  const fire = () => { close(); onAction(); };
  const v = c.action[action.tone ?? "secondary"];
  return (
    <View style={[{ overflow: "hidden", borderRadius: radius.md }, style]}>
      <Animated.View style={[{ position: "absolute", right: 0, top: 0, bottom: 0, width }, panel]}>
        <Press onPress={fire} accessibilityLabel={action.label} style={{ flex: 1, borderRadius: radius.md, backgroundColor: v.bg, alignItems: "center", justifyContent: "center", gap: space[1] }}>
          {action.icon && <Icon name={action.icon} size={20} color={v.fg} />}
          <T v="label" style={{ color: v.fg }}>{action.label}</T>
        </Press>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={row}>
          <Press accessibilityRole="none" onPress={close} style={{}}>
            {children}
          </Press>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
