// Merchant-mode pieces (Phase 7): KpiTile (over RollingNumber, docs/05 §10), DayBars (the 7-day chart), NotificationRow and
// SwipeRow (one-tap actions with a swipe). Dugout chrome itself (the green header and tab bar) lives in the app; these
// sit on the Floodlight canvas like every other content surface.
import { useState, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Line, Rect } from "react-native-svg";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { FadeIn, ReduceMotion, runOnJS, useAnimatedProps, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { StatusSymbol, svgA11y, type Status } from "@arena/brand/native";
import type { IconName } from "@arena/icons";
import { palette } from "@arena/tokens";
import { c, dur, ease, radius, space, spring, stack, type } from "./theme";
import { Icon, Press, Row, T, type Tone } from "./primitives";
import { Button, type ButtonVariant } from "./buttons";
import { RollingNumber } from "./numbers";
import { buzz } from "./now";

/** A label over a rolling number, one step up from the canvas; two to a row on a phone. A `live` note leads with the Signal dot. */
export function KpiTile({ label, value, note, live, tone = "primary" }: { label: string; value: string; note?: string; live?: boolean; tone?: Tone }) {
  return (
    <View accessibilityRole="summary" accessible accessibilityLabel={[label, value, note].filter(Boolean).join(", ")} style={{ flex: 1, padding: space[5], gap: space[2], borderRadius: radius.md, backgroundColor: c.surface.base }}>
      <T v="caption" tone="secondary" numberOfLines={1}>{label}</T>
      <View style={{ height: type.scoreM.lineHeight }}><RollingNumber value={value} v="scoreM" tone={tone} /></View>
      {note && (
        <Row style={{ gap: space[2] }}>
          {live && <StatusSymbol status="live" size={12} pulse />}
          <T v="caption" tone="secondary" style={{ flexShrink: 1 }} numberOfLines={1}>{note}</T>
        </Row>
      )}
    </View>
  );
}

/**
 * The day's one big figure on a dark card (owner, 22 Dec 2026: "dark mode and infused with background pattern", then
 * "too loud both in terms of color and simplicity"): one centre circle and halfway line in the quiet divider grey, off to
 * the right. On it, the label and the date, the figure at 40, the open day as a strip of hours (Pitch where booked, the
 * Signal dot on the hour now), then the count and what's live.
 */
export function HeroStat({ label, aside, value, note, live, hours, now, hoursLabel }: { label: string; aside?: string; value: string; note: string; live?: string; hours?: ReadonlyArray<number>; now?: number; hoursLabel?: string }) {
  return (
    <View accessibilityRole="summary" accessible accessibilityLabel={[label, value, note, live, hoursLabel].filter(Boolean).join(", ")} style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, padding: space[5], gap: space[4], overflow: "hidden" }}>
      <PitchPattern />
      <View style={{ gap: space[1] }}>
        <Row style={{ justifyContent: "space-between", gap: space[3] }}>
          <T v="caption" tone="secondary" numberOfLines={1}>{label}</T>
          {aside && <T v="caption" tone="secondary" numberOfLines={1}>{aside}</T>}
        </Row>
        <View style={{ height: type.scoreL.lineHeight }}><RollingNumber value={value} v="scoreL" /></View>
      </View>
      {hours && hours.length > 0 && (
        <Row style={{ gap: 3 }}>
          {hours.map((f, i) => i === now ? (
            <View key={i} style={{ flex: 1, height: 8, alignItems: "center", justifyContent: "center" }}>
              <View style={{ width: 12, height: 12, borderRadius: radius.pill, backgroundColor: c.status.live.dot }} />
            </View>
          ) : (
            <View key={i} style={{ flex: 1, height: 8, borderRadius: radius.pill, backgroundColor: f > 0 ? palette.pitch : palette.ink["700"], opacity: f > 0 ? 0.5 + 0.5 * f : 1 }} />
          ))}
        </Row>
      )}
      <Row style={{ gap: space[4], flexWrap: "wrap" }}>
        <T v="bodyStrong">{note}</T>
        {live && (
          <Row style={{ gap: space[2] }}>
            <StatusSymbol status="live" size={12} pulse />
            <T v="body" tone="live">{live}</T>
          </Row>
        )}
      </Row>
    </View>
  );
}

/** A centre circle and halfway line behind a card, cut by its right edge: court lines, the brand's one illustration. */
function PitchPattern() {
  const line = { stroke: c.line.divider, strokeWidth: 1.5, fill: "none" } as const;
  return (
    <Svg pointerEvents="none" width={220} height={220} viewBox="0 0 220 220" style={{ position: "absolute", right: -110, top: "50%", marginTop: -110 }} {...svgA11y()}>
      <Circle cx={110} cy={110} r={72} {...line} />
      <Line x1={110} y1={0} x2={110} y2={220} {...line} />
      <Circle cx={110} cy={110} r={3} fill={c.line.divider} />
    </Svg>
  );
}

/**
 * One thing that needs the owner, in a card of its own (owner, 22 Dec 2026: "each action should be in a card"): what
 * happened, a quiet line of where and when, then its one or two buttons. Tap the words to open the booking.
 */
export function ActionCard({ title, meta, onOpen, children }: { title: string; meta?: string; onOpen?: () => void; children: ReactNode }) {
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, padding: space[5], gap: space[5] }}>
      <Press onPress={onOpen} disabled={!onOpen} accessibilityRole="button" accessibilityLabel={[title, meta].filter(Boolean).join(", ")} style={{ gap: space[1] }}>
        <T v="bodyStrong">{title}</T>
        {meta && <T v="body" tone="secondary">{meta}</T>}
      </Press>
      <Row style={{ gap: space[2], flexWrap: "wrap" }}>{children}</Row>
    </View>
  );
}

const AnimatedRect = Animated.createAnimatedComponent(Rect);
/** One bar: the quiet tone with a Chalk copy over it whose opacity cross-fades when the day is picked (a fill colour would snap). */
function DayBarRect({ x, y, width, height, picked }: { x: number; y: number; width: number; height: number; picked: boolean }) {
  const chalk = useAnimatedProps(() => ({ fillOpacity: withTiming(picked ? 1 : 0, { duration: dur.feedback, easing: ease }) }), [picked]);
  return (
    <>
      <Rect x={x} y={y} width={width} height={height} rx={4} fill={c.surface.selected} />
      <AnimatedRect x={x} y={y} width={width} height={height} rx={4} fill={c.text.primary} animatedProps={chalk} />
    </>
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
    <View accessibilityRole="summary" accessibilityLabel={label} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)} style={{ gap: space[2] }}>
      <View style={{ height: top + space[2] + height }}>
        {w > 0 && (
          <Svg width={w} height={height} style={{ position: "absolute", left: 0, top: top + space[2] }} {...svgA11y()}>
            {days.map((d, i) => {
              const h = Math.max(4, (d.value / max) * height);
              return <DayBarRect key={d.key} x={i * (bw + gap)} y={height - h} width={bw} height={h} picked={d.key === selected} />;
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
            onPress={() => { buzz("light"); onSelect(d.key); }} style={{ position: "absolute", left: i * (bw + gap) - gap / 2, top: 0, width: bw + gap, height: top + space[2] + height }} />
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
 * One notification: a status symbol or icon, the title, one short line of body (never clamped: the copy keeps it short), the
 * time; unread rows carry a Signal dot.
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
          {body && <T v="caption" tone="secondary" pointerEvents="none">{body}</T>}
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
  // While the row is closed its action is invisible, so it is also out of reach: no taps, no tab stop, not read twice (QA 22 Dec
  // 2026). Screen readers get the same action from the row itself (the accessibility action below).
  const [open, setOpen] = useState(false);
  const pan = Gesture.Pan()
    .activeOffsetX([-12, 12])
    .failOffsetY([-8, 8])
    .onChange((e) => {
      const next = x.value + e.changeX;
      // Past the open edge the row resists; past the start it barely moves.
      x.value = next < -width ? -width + (next + width) * 0.3 : next > 0 ? next * 0.15 : next;
    })
    .onEnd((e) => {
      const opened = x.value < -width / 2 || e.velocityX < -500;
      x.value = withSpring(opened ? -width : 0, spring(e.velocityX));
      runOnJS(setOpen)(opened);
      if (opened) runOnJS(buzz)("light");
    });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  const panel = useAnimatedStyle(() => ({ opacity: Math.min(1, -x.value / (width / 2)) }));
  const close = () => { x.value = withSpring(0, spring(0)); setOpen(false); };
  const fire = () => { close(); onAction(); };
  const v = c.action[action.tone ?? "secondary"];
  return (
    <View style={[{ overflow: "hidden", borderRadius: radius.md }, style]}>
      <Animated.View pointerEvents={open ? "auto" : "none"} aria-hidden={!open} importantForAccessibility={open ? "auto" : "no-hide-descendants"}
        style={[{ position: "absolute", right: 0, top: 0, bottom: 0, width }, panel]}>
        <Press onPress={fire} focusable={open} accessibilityLabel={action.label} style={{ flex: 1, borderRadius: radius.md, backgroundColor: v.bg, alignItems: "center", justifyContent: "center", gap: space[1] }}>
          {action.icon && <Icon name={action.icon} size={20} color={v.fg} />}
          <T v="label" style={{ color: v.fg }}>{action.label}</T>
        </Press>
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={row}>
          <Press accessibilityRole="none" onPress={close} style={{}}
            accessibilityActions={[{ name: "swipeAction", label: action.label }]} onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === "swipeAction") fire(); }}>
            {children}
          </Press>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
