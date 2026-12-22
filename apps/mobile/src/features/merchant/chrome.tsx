// The Dugout (docs/screens/merchant_mobile.md): a solid dark-green header and tab bar in Chalk, the mode pill, and the
// one toast. Content surfaces under it stay the Floodlight canvas; only the chrome is green. No glass here: the
// merchant bar is solid, so the owner always knows which hat they're wearing.
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { ScrollView, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn, FadeOut, ReduceMotion, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { PinMark } from "@arena/brand/native";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Icon, IconButton, ModePill, Press, Row, T, Toast, c, dur, ease, gutter, layout, radius, space } from "@arena/ui-native";
import { useApp } from "@/lib/store";
import { endNewOwner } from "./arenas";
import { arenaLabel } from "./data";
import { useMerchantUi, type Wipe } from "./ui";

export const DUGOUT_TAB_HEIGHT = 60;

/**
 * The green header: back or the mode pill on the left, one action on the right, then whatever the screen puts under it.
 * `onBack` takes over the back arrow (a stepped flow goes to its previous step first).
 */
export function DugoutHeader({ back, onBack, pill, title, right, children, style }: { back?: boolean; onBack?: () => void; pill?: boolean; title?: string; right?: ReactNode; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const arenaId = useApp((s) => s.merchantArenaId);
  const openChooser = useMerchantUi((s) => s.openChooser);
  return (
    <View style={[{ backgroundColor: c.merchant.chrome, paddingTop: insets.top + space[3], paddingHorizontal: gutter, paddingBottom: space[6], gap: space[5] }, style]}>
      <Row style={{ minHeight: 44, gap: space[3] }}>
        {back && <IconButton icon="back" label={en.actions.back} tone="plain" color={c.merchant.chromeText} onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/today")))} />}
        {pill && <ModePill arena={arenaLabel(arenaId)} onPress={() => openChooser(true)} />}
        {title && !pill ? <T v="titleM" numberOfLines={1} style={{ flex: 1, color: c.merchant.chromeText }}>{title}</T> : <View style={{ flex: 1 }} />}
        {right}
      </Row>
      {title && pill && <T v="titleM" style={{ color: c.merchant.chromeText }}>{title}</T>}
      {children}
    </View>
  );
}

/**
 * The scaffold under a Dugout header: canvas, the 24 gutter, room for the solid tab bar or a bottom action bar.
 * The bar is measured, so the content always ends 24 above it whatever the bar holds (a reason line, the host's badge
 * room). `reveal` scrolls a block of the content (y and height from its onLayout, in the content's coordinates) up
 * above the bar whenever its `key` changes (QA 22 Dec 2026: the hour row sat under Add booking's bar).
 */
export function DugoutScreen({ header, children, scroll = true, bottom = "tabs", footer, gutters = true, reveal, scrollKey }: {
  header: ReactNode; children: ReactNode; scroll?: boolean; bottom?: "tabs" | "bar" | "none"; footer?: ReactNode; gutters?: boolean;
  reveal?: { key: string; y: number; height: number };
  /** A stepped flow's step: when it changes, the next step starts at the top. */
  scrollKey?: string;
}) {
  const insets = useSafeAreaInsets();
  const [footH, setFootH] = useState(0);
  const [viewH, setViewH] = useState(0);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const offset = useRef(0);
  const barPad = footer && footH ? footH + space[6] : layout.bottomActionBarHeight + insets.bottom + space[6];
  const padBottom = bottom === "tabs" ? space[8] : bottom === "bar" ? barPad : insets.bottom + space[6];
  const pad = { paddingHorizontal: gutters ? gutter : 0, paddingTop: space[6], paddingBottom: padBottom };
  useEffect(() => { if (scrollKey !== undefined) scroller.current?.scrollTo({ y: 0, animated: false }); }, [scrollKey]);
  const revealKey = reveal?.key;
  const first = useRef(revealKey);
  useEffect(() => {
    if (!reveal || !viewH || revealKey === first.current) return;
    first.current = undefined;
    const bottomEdge = space[6] + reveal.y + reveal.height;
    const visible = viewH - (footer ? footH : 0) - space[6];
    if (bottomEdge - offset.current > visible) scroller.current?.scrollTo({ y: bottomEdge - visible, animated: true });
    // Only when the key changes: a new day picked, not every layout pass.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revealKey]);
  return (
    <View style={{ flex: 1, backgroundColor: c.surface.canvas }}>
      {header}
      {scroll ? (
        <ScrollView ref={scroller} style={{ flex: 1 }} contentContainerStyle={pad} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
          onLayout={(e) => setViewH(e.nativeEvent.layout.height)} onScroll={(e) => { offset.current = e.nativeEvent.contentOffset.y; }} scrollEventThrottle={32}>{children}</ScrollView>
      ) : <View style={[{ flex: 1 }, pad]}>{children}</View>}
      {footer && (
        <View onLayout={(e) => setFootH(Math.ceil(e.nativeEvent.layout.height))}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, paddingHorizontal: gutter, paddingTop: space[4], paddingBottom: insets.bottom + space[4], backgroundColor: c.surface.canvas }}>{footer}</View>
      )}
    </View>
  );
}

export type DugoutTab = "today" | "earnings" | "alerts" | "more";
export const DUGOUT_TABS: readonly { key: DugoutTab; icon: IconName; label: string }[] = [
  { key: "today", icon: "calendar", label: en.merchant.tabs.today },
  { key: "earnings", icon: "chart", label: en.merchant.tabs.earnings },
  { key: "alerts", icon: "notifications", label: en.merchant.tabs.alerts },
  { key: "more", icon: "menu", label: en.merchant.tabs.more },
];

/** Four tabs with words, on solid green. A quiet lens slides behind the active icon; a dot marks unread alerts. */
export function DugoutTabBar({ value, onChange, badge }: { value: DugoutTab; onChange: (k: DugoutTab) => void; badge?: Partial<Record<DugoutTab, boolean>> }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const slot = Math.min(width, 390) / DUGOUT_TABS.length;
  const i = Math.max(0, DUGOUT_TABS.findIndex((t) => t.key === value));
  const lens = useAnimatedStyle(() => ({ transform: [{ translateX: withTiming(i * slot + slot / 2 - 28, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System }) }] }), [i, slot]);
  return (
    <View accessibilityRole="tablist" style={{ backgroundColor: c.merchant.chrome, paddingBottom: insets.bottom, alignItems: "center" }}>
      <Row style={{ width: slot * DUGOUT_TABS.length, height: DUGOUT_TAB_HEIGHT }}>
        <Animated.View pointerEvents="none" style={[{ position: "absolute", left: 0, top: space[2], width: 56, height: 32, borderRadius: radius.pill, backgroundColor: c.surface.selected }, lens]} />
        {DUGOUT_TABS.map((t) => {
          const on = t.key === value;
          return (
            <Press key={t.key} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }} onPress={() => onChange(t.key)}
              style={{ width: slot, height: DUGOUT_TAB_HEIGHT, alignItems: "center", justifyContent: "center", gap: space[0.5] }}>
              <View style={{ height: 32, alignItems: "center", justifyContent: "center" }}>
                <Icon name={t.icon} size={24} color={on ? c.merchant.chromeText : c.merchant.chromeMuted} />
                {badge?.[t.key] && <View style={{ position: "absolute", top: 4, right: -6, width: 8, height: 8, borderRadius: 4, backgroundColor: c.merchant.accent }} />}
              </View>
              <T v="caption" style={{ color: on ? c.merchant.chromeText : c.merchant.chromeMuted }}>{t.label}</T>
            </Press>
          );
        })}
      </Row>
    </View>
  );
}

/** The one toast, above the tab bar. Six seconds when it offers Undo, four otherwise. `lift` clears a bottom action bar. */
export function ToastHost({ aboveTabs = true, lift = 0 }: { aboveTabs?: boolean; lift?: number }) {
  const insets = useSafeAreaInsets();
  const toast = useMerchantUi((s) => s.toast);
  const hide = useMerchantUi((s) => s.hideToast);
  if (!toast) return null;
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: gutter, right: gutter, bottom: insets.bottom + (aboveTabs ? DUGOUT_TAB_HEIGHT : 0) + lift + space[4] }}>
      <Toast key={toast.id} tone={toast.tone} undoLabel={en.owner.undo} onUndo={toast.undo ? () => { toast.undo?.(); hide(); } : undefined} onDismiss={hide}>{toast.message}</Toast>
    </View>
  );
}

/**
 * The mode switch (docs/05 §7): a circle grows from where the owner pressed until it covers the screen, the pin sits
 * centred for a beat, then the other mode fades in. Green going to merchant, ink coming back. Reduced motion: a fade.
 */
export function ModeWipe({ wipe, onCovered, onDone }: { wipe: Wipe; onCovered: () => void; onDone: () => void }) {
  const { width, height } = useWindowDimensions();
  const reduce = useReducedMotion();
  const size = 2 * Math.hypot(Math.max(wipe.x, width - wipe.x), Math.max(wipe.y, height - wipe.y));
  const s = useSharedValue(reduce ? 1 : 0);
  const pin = useSharedValue(0);
  const fade = useSharedValue(1);
  useEffect(() => {
    const t = reduce ? dur.feedback : dur.enter;
    s.value = withTiming(1, { duration: t, easing: ease });
    pin.value = withDelay(t * 0.6, withTiming(1, { duration: dur.change, easing: ease }));
    const a = setTimeout(onCovered, t + dur.feedback);
    const b = setTimeout(() => { fade.value = withTiming(0, { duration: dur.enter, easing: ease }); }, t + dur.feedback + 120);
    const d = setTimeout(onDone, t + dur.feedback + 120 + dur.enter);
    return () => { clearTimeout(a); clearTimeout(b); clearTimeout(d); };
    // Once, when the wipe starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const circle = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const mark = useAnimatedStyle(() => ({ opacity: pin.value }));
  const all = useAnimatedStyle(() => ({ opacity: fade.value }));
  const color = wipe.to === "merchant" ? c.merchant.chrome : c.surface.canvas;
  return (
    <Animated.View pointerEvents="auto" style={[{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, overflow: "hidden" }, all]}>
      <Animated.View style={[{ position: "absolute", left: wipe.x - size / 2, top: wipe.y - size / 2, width: size, height: size, borderRadius: size / 2, backgroundColor: color }, circle]} />
      <Animated.View style={[{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, alignItems: "center", justifyContent: "center" }, mark]}>
        <PinMark size={72} title={en.brand.name} />
      </Animated.View>
    </Animated.View>
  );
}

/**
 * Plays the wipe the store asked for, then clears it. Rendered once at the merchant layout. Under the cover, a switch to
 * player also ends the new owner's state (no scenario switch is left in the UI, owner 22 Dec 2026, 13:42), so merchant
 * mode next time is the demo owner's full day.
 */
export function WipeHost({ onCovered }: { onCovered: (w: Wipe) => void }) {
  const wipe = useMerchantUi((s) => s.wipe);
  const start = useMerchantUi((s) => s.startWipe);
  if (!wipe) return null;
  return <ModeWipe wipe={wipe} onCovered={() => { if (wipe.to === "player") endNewOwner(); onCovered(wipe); }} onDone={() => start(null)} />;
}

/** The green cover merchant Today arrives under after a switch: the pin for a beat, then the day fades in. */
export function ArrivalCover({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, dur.change + 120 + dur.enter);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <Animated.View entering={FadeIn.duration(dur.feedback)} exiting={FadeOut.duration(dur.enter).easing(ease)} pointerEvents="none"
      style={{ position: "absolute", left: 0, top: 0, right: 0, bottom: 0, backgroundColor: c.merchant.chrome, alignItems: "center", justifyContent: "center" }}>
      <PinMark size={72} title={en.brand.name} />
    </Animated.View>
  );
}
