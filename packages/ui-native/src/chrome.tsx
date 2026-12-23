import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { AccessibilityInfo, Modal, Platform, Pressable, ScrollView, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { TAB_ICON } from "@arena/icons";
import { c, dur, ease, g, glass, radius, space, spring } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { IconButton } from "./buttons";
import { buzz } from "./now";
import { FieldGround } from "./forms";

export type GlassVariant = "bar" | "control" | "card" | "toast" | "sheetHeader";
const SHAPE: Record<GlassVariant, ViewStyle> = {
  bar: { borderRadius: radius.pill },
  control: { borderRadius: radius.pill },
  card: { borderRadius: radius.md },
  toast: { borderRadius: radius.lg },
  sheetHeader: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
};

function useReduceTransparency() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceTransparencyEnabled?.().then(setOn).catch(() => {});
    const sub = AccessibilityInfo.addEventListener("reduceTransparencyChanged", setOn);
    return () => sub.remove();
  }, []);
  return on;
}

/**
 * The one glass material (docs/04 §9), for floating chrome only. iOS and web blur the content beneath;
 * Android, and anyone with Reduce Transparency on, get the frosted solid. Never animate the blur.
 */
export function Glass({ variant = "card", style, children }: { variant?: GlassVariant; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const reduce = useReduceTransparency();
  const live = !reduce && Platform.OS !== "android";
  return (
    <View style={[SHAPE[variant], { overflow: "hidden", backgroundColor: reduce ? g.reduceTransparency : live ? "transparent" : g.frostedSolid }, style]}>
      {/* Blur and tint sit behind the content (zIndex -1): on the web an unpositioned child, like an SVG icon, would paint under them. */}
      {live && <BlurView tint={g.iosBlurTint as "dark"} intensity={g.iosBlurIntensity} style={[StyleSheet.absoluteFill, { zIndex: -1 }]} />}
      {live && <View style={[StyleSheet.absoluteFill, { backgroundColor: g.tint, zIndex: -1 }]} />}
      <View pointerEvents="none" style={[StyleSheet.absoluteFill, SHAPE[variant], { borderWidth: 1, borderColor: g.border, borderTopColor: g.highlight }]} />
      {children}
    </View>
  );
}
void glass;

export type TabKey = keyof typeof TAB_ICON;

/**
 * Icon-only tabs floating over content (owner: "icon only"): five for players since 22 Dec 2026, four for merchants. The lens (a quiet raised pill) slides to the
 * active tab; the bar slides away on scroll down and back on scroll up.
 */
export function FloatingTabBar({ tabs, value, onChange, hidden, label }: { tabs: ReadonlyArray<{ key: TabKey; label: string; badge?: boolean }>; value: TabKey; onChange: (k: TabKey) => void; hidden?: boolean; label: string }) {
  const i = Math.max(0, tabs.findIndex((t) => t.key === value));
  const SLOT = 64;
  const lens = useAnimatedStyle(() => ({ transform: [{ translateX: withTiming(i * SLOT, { duration: dur.change, easing: ease }) }] }), [i]);
  const hide = useAnimatedStyle(() => ({ transform: [{ translateY: withTiming(hidden ? 120 : 0, { duration: dur.change, easing: ease }) }], opacity: withTiming(hidden ? 0 : 1, { duration: dur.change }) }), [hidden]);
  return (
    <Animated.View style={[{ alignSelf: "center" }, hide]} accessibilityRole="tablist" accessibilityLabel={label}>
      <Glass variant="bar" style={{ padding: space[1] }}>
        <Row>
          <Animated.View style={[{ position: "absolute", left: 0, width: SLOT, height: 52, borderRadius: radius.pill, backgroundColor: c.surface.selected }, lens]} />
          {tabs.map((t) => (
            <Press key={t.key} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: t.key === value }}
              onPress={() => { buzz("light"); onChange(t.key); }} style={{ width: SLOT, height: 52, alignItems: "center", justifyContent: "center" }}>
              <Icon name={TAB_ICON[t.key]} size={24} color={t.key === value ? c.text.primary : c.text.secondary} />
              {t.badge && <View style={{ position: "absolute", top: 12, right: 18, width: 8, height: 8, borderRadius: 4, backgroundColor: c.status.live.dot }} />}
            </Press>
          ))}
        </Row>
      </Glass>
    </Animated.View>
  );
}

/**
 * The phone frame a wide browser shows the app in (web only; null on phones and narrow browsers). Overlays that render
 * outside the app tree (sheets) read it to open inside the phone, not across the page (owner, 19 Dec 2026: "the modals
 * are supposed to popup on the phone not the entire webpage screen").
 */
export const PhoneFrame = createContext<{ width: number; height: number } | null>(null);

/**
 * A sheet from the bottom. Drag the header down to dismiss: a critically damped spring that carries the release
 * velocity (owner: "best gestures possible"). Tap the scrim to close. Up to 90% of the screen tall; past that the body
 * scrolls between the fixed head and footer.
 */
export function BottomSheet({ open, onClose, title, children, footer, closeLabel = "Close", full, actions }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; closeLabel?: string;
  /** Up to the status bar, the children filling it edge to edge (they scroll themselves): the expanded bracket. */
  full?: boolean;
  /** Icon buttons beside Close (Share on the expanded bracket). */
  actions?: ReactNode;
}) {
  const frame = useContext(PhoneFrame);
  const win = useWindowDimensions();
  const height = frame?.height ?? win.height;
  const insets = useSafeAreaInsets();
  const y = useSharedValue(height);
  const [mounted, setMounted] = useState(open);

  useEffect(() => {
    if (open) {
      setMounted(true);
      y.value = height;
      y.value = withSpring(0, spring(0));
    } else if (mounted) {
      y.value = withTiming(height, { duration: dur.change, easing: ease }, (ok) => { if (ok) runOnJS(setMounted)(false); });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const pan = Gesture.Pan()
    .onChange((e) => { y.value = Math.max(0, y.value + e.changeY); })
    .onEnd((e) => {
      if (y.value > 120 || e.velocityY > 800) {
        y.value = withSpring(height, spring(e.velocityY), (ok) => { if (ok) runOnJS(onClose)(); });
      } else {
        y.value = withSpring(0, spring(e.velocityY));
      }
    });

  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: y.value }] }));
  const scrim = useAnimatedStyle(() => ({ opacity: 1 - Math.min(1, y.value / (height * 0.6)) }));
  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <GestureHandlerRootView style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        {frame && <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />}
        <View style={frame ? { width: frame.width, height: frame.height, borderRadius: radius.xl, borderWidth: 1, borderColor: "transparent", overflow: "hidden" } : StyleSheet.absoluteFill}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.scrim }, scrim]}>
          <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel={closeLabel} />
        </Animated.View>
        <Animated.View accessibilityViewIsModal accessibilityLabel={title} style={[{ position: "absolute", left: 0, right: 0, bottom: 0, ...(full ? { top: insets.top + space[3] } : { maxHeight: height * 0.9 }), backgroundColor: c.surface.base, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: insets.bottom + space[4] }, sheet]}>
          <GestureDetector gesture={pan}>
            <View style={{ paddingTop: space[2], paddingHorizontal: space[6], paddingBottom: space[2] }}>
              <View style={{ alignSelf: "center", width: 36, height: 4, borderRadius: 2, backgroundColor: c.line.strong, marginBottom: space[3] }} />
              <Row style={{ gap: space[1] }}>
                <T v="titleM" accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
                {actions}
                <IconButton icon="close" label={closeLabel} tone="plain" onPress={onClose} />
              </Row>
            </View>
          </GestureDetector>
          <FieldGround.Provider value="base">
            {full ? (
              <View style={{ flex: 1 }}>{children}</View>
            ) : (
              // The body scrolls when it is taller than the sheet allows, the head (grabber, title, Close) and the footer
              // staying put (owner, 23 Dec 2026: "the modals are suposed to be scrollable when contents overflow").
              <ScrollView style={{ flexGrow: 0, flexShrink: 1 }} contentContainerStyle={{ paddingHorizontal: space[6], gap: space[6] }}
                keyboardShouldPersistTaps="handled" nestedScrollEnabled>
                {children}
              </ScrollView>
            )}
            {footer && <View style={{ paddingHorizontal: space[6], paddingTop: space[6] }}>{footer}</View>}
          </FieldGround.Provider>
        </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}
