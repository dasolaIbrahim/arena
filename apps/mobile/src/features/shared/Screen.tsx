// The scaffold every screen stands on: canvas background, the 24 gutter, safe areas, and room at the bottom for the
// floating tab bar or a bottom action bar. Scrolling down hides the tab bar, scrolling up brings it back.
import { useRef, type ReactNode } from "react";
import { ScrollView, View, type NativeScrollEvent, type NativeSyntheticEvent, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { IconButton, T, c, gutter, layout, space } from "@arena/ui-native";
import { en } from "@arena/copy";
import { useApp } from "@/lib/store";

export type ScreenBottom = "tabs" | "bar" | "none";

/** Space to leave under the content so the last row clears the floating tab bar (or a bottom action bar). */
export function useBottomPad(bottom: ScreenBottom) {
  const insets = useSafeAreaInsets();
  if (bottom === "tabs") return layout.tabBarHeight + insets.bottom + space[8];
  if (bottom === "bar") return layout.bottomActionBarHeight + insets.bottom + space[6];
  return insets.bottom + space[6];
}

/** Hides the tab bar after 24 px of scrolling down and shows it again on any scroll up. */
export function useHideTabBarOnScroll() {
  const last = useRef(0);
  const setHidden = useApp((s) => s.setTabBarHidden);
  return (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const y = e.nativeEvent.contentOffset.y;
    const dy = y - last.current;
    if (y <= 0 || dy < -2) setHidden(false);
    else if (dy > 2 && y > 24) setHidden(true);
    last.current = y;
  };
}

export function Screen({ children, bottom = "tabs", scroll = true, gutters = true, style, top = true }: {
  children: ReactNode;
  bottom?: ScreenBottom;
  scroll?: boolean;
  gutters?: boolean;
  /** Pad the top safe area (off when a hero photo runs under the status bar). */
  top?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const insets = useSafeAreaInsets();
  const padBottom = useBottomPad(bottom);
  const onScroll = useHideTabBarOnScroll();
  const pad = { paddingTop: top ? insets.top + space[3] : 0, paddingBottom: padBottom, paddingHorizontal: gutters ? gutter : 0 };
  if (!scroll) return <View style={[{ flex: 1, backgroundColor: c.surface.canvas }, pad, style]}>{children}</View>;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.surface.canvas }} contentContainerStyle={[pad, style]} onScroll={bottom === "tabs" ? onScroll : undefined} scrollEventThrottle={32}
      showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      {children}
    </ScrollView>
  );
}

/** A quiet in-flow header: back, a title that is only as big as its job, one optional action. */
export function TopBar({ title, onBack, right, style }: { title?: string; onBack?: "router" | (() => void); right?: ReactNode; style?: StyleProp<ViewStyle> }) {
  const router = useRouter();
  const back = onBack === undefined ? undefined : () => { if (onBack === "router") router.back(); else onBack(); };
  return (
    <View style={[{ minHeight: 44, flexDirection: "row", alignItems: "center", gap: space[3] }, style]}>
      {back && <IconButton icon="back" label={en.actions.back} tone="plain" onPress={back} />}
      {title ? <T v="titleM" style={{ flex: 1 }} numberOfLines={1}>{title}</T> : <View style={{ flex: 1 }} />}
      {right}
    </View>
  );
}
