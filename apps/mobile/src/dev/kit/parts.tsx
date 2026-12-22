// Shared parts of the phone kit: a section with its title and note, and a labelled spec row. The sections in this
// folder use them too, so each new section lives in its own file (owner, 22 Dec 2026: "always update the design system
// as we add new components").
import type { ReactNode } from "react";
import { View } from "react-native";
import { T, space, stack } from "@arena/ui-native";

export function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <View style={{ gap: stack.block, paddingTop: space[16] }}>
      <View style={{ gap: stack.pair }}>
        <T v="titleM" accessibilityRole="header">{title}</T>
        <T v="caption" tone="secondary">{note}</T>
      </View>
      {children}
    </View>
  );
}

export function Spec({ label, children, wrap }: { label: string; children: ReactNode; wrap?: boolean }) {
  return (
    <View style={{ gap: space[4] }}>
      <T v="label" tone="tertiary">{label}</T>
      <View style={wrap ? { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: space[3] } : { gap: stack.item }}>{children}</View>
    </View>
  );
}
