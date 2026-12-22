import { useState, type ReactNode } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import type { IconName } from "@arena/icons";
import { c, dur, ease, radius, space } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { buzz } from "./now";

/** A filter or choice chip. Selection is the quiet raised tone, never green and never an outline. */
export function Chip({ selected, icon, count, onPress, children }: { selected?: boolean; icon?: IconName; count?: number; onPress?: () => void; children: ReactNode }) {
  return (
    <Press onPress={() => { buzz("light"); onPress?.(); }} accessibilityRole="button" accessibilityState={{ selected: !!selected }}
      style={{ minHeight: 44, paddingHorizontal: space[4], borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: space[2],
        backgroundColor: selected ? c.surface.selected : c.surface.base }}>
      {icon && <Icon name={icon} size={16} color={selected ? c.text.primary : c.text.secondary} />}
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
    <View accessibilityLabel={name} style={{ width: size, height: size, borderRadius: size / 2, overflow: "hidden", backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
      {src ? <Image source={src} style={{ width: size, height: size }} contentFit="cover" transition={dur.change} /> : <T v="label" tone="secondary">{initials(name)}</T>}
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
    <Row style={{ gap: onChange ? 0 : space[0.5] }} accessibilityLabel={label}>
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
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i < current ? c.text.primary : c.surface.raised }} />
        ))}
      </Row>
      <T v="caption" tone="secondary">{label}</T>
    </View>
  );
}
