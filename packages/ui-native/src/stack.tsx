// StackedCard: a folded group, drawn the way an iPhone stack shows there is more (two edges tucked under the card).
// Home's folded card (GlanceWidget) set the look on 19 Dec 2026; this is the shared piece, first used by "Your
// tournaments" on the Tournaments tab (owner, 22 Dec 2026: "more interesting arcodion layout").
import type { ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { en } from "@arena/copy";
import { c, radius, space } from "./theme";
import { Icon, Press, Row, T } from "./primitives";

/** Folded: a raised card with two edges under it, each a step narrower and quieter. A tap opens the group. */
export function StackedCard({ onOpen, label, hint, children, style }: { onOpen: () => void; label: string; hint?: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ paddingBottom: space[4] }, style]}>
      <View pointerEvents="none" style={{ position: "absolute", left: space[6], right: space[6], bottom: 0, height: 40, borderRadius: radius.lg, backgroundColor: c.surface.base, opacity: 0.6 }} />
      <View pointerEvents="none" style={{ position: "absolute", left: space[3], right: space[3], bottom: space[2], height: 40, borderRadius: radius.lg, backgroundColor: c.surface.base }} />
      <Press onPress={onOpen} accessibilityLabel={label} accessibilityHint={hint} accessibilityState={{ expanded: false }}
        style={{ padding: space[5], gap: space[4], borderRadius: radius.lg, borderCurve: "continuous", backgroundColor: c.surface.raised }}>
        {children}
      </Press>
    </View>
  );
}

/** Opened: the group's name, and "Show less" across from it, the way a notification group folds back. */
export function StackHeader({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <Row style={{ justifyContent: "space-between", gap: space[3] }}>
      <T v="label" tone="secondary" accessibilityRole="header" style={{ flex: 1 }}>{title}</T>
      <Press onPress={onClose} accessibilityLabel={en.home.showLess} accessibilityState={{ expanded: true }}
        style={{ flexDirection: "row", alignItems: "center", gap: space[1], minHeight: 32, paddingLeft: space[3], paddingRight: space[2], borderRadius: radius.pill, backgroundColor: c.surface.raised }}>
        <T v="label" tone="secondary">{en.home.showLess}</T>
        <View style={{ transform: [{ rotate: "180deg" }] }}><Icon name="down" size={16} color={c.text.secondary} /></View>
      </Press>
    </Row>
  );
}
