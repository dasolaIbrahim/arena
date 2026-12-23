import { useState, type ReactNode } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import type { IconName } from "@arena/icons";
import { c, dur, ease, imageFade, radius, space } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { buzz } from "./now";
import { RollingNumber } from "./numbers";

/** Cross-fades a ground in: an opacity layer over the base tone, so a selection never snaps (docs/05: colour changes cross-fade). */
export function SelectFill({ on, color = c.surface.selected }: { on: boolean; color?: string }) {
  const look = useAnimatedStyle(() => ({ opacity: withTiming(on ? 1 : 0, { duration: dur.feedback, easing: ease }) }), [on]);
  return <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: color }, look]} />;
}

/** A filter or choice chip. Selection is the quiet raised tone, never green and never an outline. */
export function Chip({ selected, icon, leading, count, onPress, children }: { selected?: boolean; icon?: IconName; /** Something of your own before the label, in place of the icon (a team's avatar). */ leading?: ReactNode; count?: number; onPress?: () => void; children: ReactNode }) {
  return (
    <Press onPress={() => { buzz("light"); onPress?.(); }} accessibilityRole="button" accessibilityState={{ selected: !!selected }}
      style={{ minHeight: 44, paddingHorizontal: space[4], borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: space[2],
        overflow: "hidden", backgroundColor: c.surface.base }}>
      <SelectFill on={!!selected} />
      {leading ?? (icon && <Icon name={icon} size={16} color={selected ? c.text.primary : c.text.secondary} />)}
      <T v="label" tone={selected ? "primary" : "secondary"}>{children}</T>
      {count !== undefined && <T v="label" tone="tertiary">{count}</T>}
    </Press>
  );
}

/**
 * Two to four options; the thumb slides on transform in the brand easing. With no `value`, nothing is chosen yet and the thumb waits, hidden.
 * Each option's press box reaches over the track's padding, so it is 48 tall while the thumb stays 40 (≥ 44 pt targets).
 */
export function SegmentedControl<V extends string>({ options, value, onChange, label }: { options: ReadonlyArray<{ value: V; label: string }>; value: V | undefined; onChange: (v: V) => void; label: string }) {
  const [w, setW] = useState(0);
  const found = options.findIndex((o) => o.value === value);
  const i = Math.max(0, found);
  const seg = w ? (w - space[1] * 2) / options.length : 0;
  const thumb = useAnimatedStyle(() => ({ opacity: withTiming(found < 0 ? 0 : 1, { duration: dur.change, easing: ease }), transform: [{ translateX: withTiming(i * seg, { duration: dur.change, easing: ease }) }] }), [i, seg, found]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", padding: space[1], borderRadius: radius.pill, backgroundColor: c.surface.base, alignSelf: "stretch" }}>
      {seg > 0 && <Animated.View style={[{ position: "absolute", top: space[1], bottom: space[1], left: space[1], width: seg, borderRadius: radius.pill, backgroundColor: c.surface.raised }, thumb]} />}
      {options.map((o) => (
        <Press key={o.value} accessibilityRole="radio" accessibilityState={{ checked: o.value === value }} onPress={() => { buzz("light"); onChange(o.value); }}
          style={{ flex: 1, minHeight: 40 + space[1] * 2, marginVertical: -space[1], alignItems: "center", justifyContent: "center" }}>
          <T v="label" tone={o.value === value ? "primary" : "secondary"}>{o.label}</T>
        </Press>
      ))}
    </View>
  );
}

/** The first letters of the first two names; "&" and other marks are skipped ("Tobi & Seun" is TS, not T&). */
const initials = (name: string) => name.split(/\s+/).filter((p) => /^[\p{L}\p{N}]/u.test(p)).map((p) => p[0]).slice(0, 2).join("").toUpperCase();

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  return (
    <View accessibilityRole="image" accessibilityLabel={name} style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
      {src ? <Image source={src} alt="" accessible={false} style={{ width: size, height: size }} contentFit="cover" transition={imageFade()} /> : <T v="label" tone="secondary">{initials(name)}</T>}
    </View>
  );
}

/** Up to four faces, overlapped with a canvas-coloured gap, then "+n". */
export function AvatarStack({ people, total, more }: { people: ReadonlyArray<{ name: string; src?: string }>; total: number; more: (n: number) => string }) {
  const shown = people.slice(0, 4);
  const rest = total - shown.length;
  return (
    <Row style={{ gap: space[2] }}>
      <Row>
        {shown.map((p, i) => (
          <View key={p.name} style={{ marginLeft: i ? -space[2] : 0, borderRadius: 18, borderWidth: 2, borderColor: c.surface.canvas }}>
            <Avatar name={p.name} src={p.src} size={32} />
          </View>
        ))}
      </Row>
      {rest > 0 && <T v="label" tone="secondary">{more(rest)}</T>}
    </Row>
  );
}

/** Stars in half steps. With onChange it becomes an input (tap a star). */
export function RatingStars({ value, onChange, label, size = 16 }: { value: number; onChange?: (v: number) => void; label: string; size?: 16 | 20 | 24 }) {
  return (
    <Row accessibilityRole="summary" style={{ gap: onChange ? 0 : space[0.5] }} accessibilityLabel={label}>
      {[1, 2, 3, 4, 5].map((n) => {
        const on = value >= n - 0.25;
        const star = <Icon name={on ? "star" : "starOutline"} size={size} color={on ? c.text.primary : c.text.tertiary} />;
        return onChange ? (
          <Press key={n} accessibilityRole="radio" accessibilityState={{ checked: Math.round(value) === n }} accessibilityLabel={`${n}`} onPress={() => onChange(n)}
            style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>{star}</Press>
        ) : <View key={n}>{star}</View>;
      })}
    </Row>
  );
}

/** Steps in a flow ("Step 2 of 3"): segments fill in turn. */
export function ProgressSteps({ total, current, label }: { total: number; current: number; label: string }) {
  return (
    <View style={{ gap: space[2] }} accessibilityRole="progressbar" accessibilityValue={{ min: 1, max: total, now: current }} accessibilityLabel={label}>
      <Row style={{ gap: space[1] }}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, overflow: "hidden", backgroundColor: c.surface.raised }}><SelectFill on={i < current} color={c.text.primary} /></View>
        ))}
      </Row>
      <T v="caption" tone="secondary">{label}</T>
    </View>
  );
}

/**
 * A number nudged one at a time (P28 teams, P29 scores): minus, the number, plus. The number rolls when it changes; at
 * either end that button dims and stops. `size="l"` sets the number at score size, for the score sheet.
 */
export function Stepper({ value, onChange, min = 0, max = 99, label, lessLabel, moreLabel, size = "m" }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number; label: string; lessLabel: string; moreLabel: string; size?: "m" | "l";
}) {
  const set = (v: number) => {
    const n = Math.max(min, Math.min(max, v));
    if (n === value) return;
    buzz("light");
    onChange(n);
  };
  const button = (icon: IconName, step: number, off: boolean, a11y: string) => (
    <Press onPress={() => set(value + step)} disabled={off} accessibilityLabel={a11y} accessibilityState={{ disabled: off }}
      style={{ width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", backgroundColor: c.surface.raised }}>
      <Icon name={icon} size={20} color={off ? c.text.disabled : c.text.primary} />
    </Press>
  );
  return (
    <Row style={{ gap: size === "l" ? space[4] : space[3] }}>
      {button("minus", -1, value <= min, lessLabel)}
      <View accessibilityRole="summary" accessibilityLiveRegion="polite" accessibilityLabel={`${label}, ${value}`} style={{ minWidth: size === "l" ? 56 : 32, alignItems: "center" }}>
        <RollingNumber value={String(value)} v={size === "l" ? "scoreL" : "titleM"} />
      </View>
      {button("plus", 1, value >= max, moreLabel)}
    </Row>
  );
}

/**
 * One choice in a short list, as a tile (the arena chooser's rows, shared from P28 on): a name, one line, a tick when
 * chosen. Chosen steps up to the selected tone and the tick fades in; never an outline. `leading` takes a photo thumb.
 * `ground="raised"` is for a row inside a sheet, whose own ground is already the base tone (the arena search).
 */
export function ChoiceRow({ label, note, selected, onPress, leading, ground = "base" }: { label: string; note?: string; selected: boolean; onPress: () => void; leading?: ReactNode; ground?: "base" | "raised" }) {
  const on = useAnimatedStyle(() => ({ opacity: withTiming(selected ? 1 : 0, { duration: dur.feedback, easing: ease }) }), [selected]);
  return (
    <Press onPress={() => { buzz("light"); onPress(); }} accessibilityRole="radio" accessibilityState={{ checked: selected }} accessibilityLabel={note ? `${label}, ${note}` : label}
      style={{ minHeight: 64, paddingVertical: space[3], paddingLeft: leading ? space[3] : space[5], paddingRight: space[4], borderRadius: radius.md, overflow: "hidden",
        flexDirection: "row", alignItems: "center", gap: space[4], backgroundColor: ground === "raised" ? c.surface.raised : c.surface.base }}>
      <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.surface.selected }, on]} />
      {leading}
      <View style={{ flex: 1, gap: space[1] }}>
        <T v="bodyStrong">{label}</T>
        {note ? <T v="caption" tone="secondary">{note}</T> : null}
      </View>
      <Animated.View style={on}><Icon name="check" size={20} /></Animated.View>
    </Press>
  );
}
