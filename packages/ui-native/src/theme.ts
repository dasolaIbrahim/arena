// Floodlight (dark) only for now (owner, 18 Dec 2026). Every value comes from @arena/tokens.
import { Easing } from "react-native-reanimated";
import { font, glass, layout, motion, radius, space, themes } from "@arena/tokens";
import type { TextStyle } from "react-native";

export const c = themes.floodlight;
export const g = glass.floodlight;
export { glass, layout, motion, radius, space };

/** Sora static weights, loaded once with expo-font (see apps/mobile/src/app/_layout.tsx). */
export const SORA = { 400: "Sora_400Regular", 600: "Sora_600SemiBold", 800: "Sora_800ExtraBold" } as const;

type Scale = typeof font.scale;
export type TypeName = keyof Scale;
export const type = Object.fromEntries(
  (Object.entries(font.scale) as Array<[TypeName, Scale[TypeName]]>).map(([k, v]) => {
    const s: TextStyle = {
      fontFamily: SORA[v.weight as 400 | 600 | 800],
      fontSize: v.size,
      lineHeight: v.line,
      letterSpacing: v.tracking,
      ...("case" in v && v.case === "uppercase" ? { textTransform: "uppercase" as const } : {}),
      ...("numeric" in v ? { fontVariant: ["tabular-nums" as const] } : {}),
    };
    return [k, s];
  }),
) as Record<TypeName, TextStyle>;

/** The one easing (brand book p 53). */
export const ease = Easing.bezier(0.22, 1, 0.36, 1);
export const dur = motion.duration;

/**
 * Spacing roles (owner, 18 Dec 2026: "mature spacing"): a pair (a title and its meta) 6, items in a group 12, groups 24,
 * blocks 32, sections 48. Space between groups is always more than space within them.
 */
export const stack = { pair: layout.stackPair, item: layout.stackItem, group: layout.stackGroup, block: layout.stackBlock, section: layout.stackSection } as const;
export const gutter = layout.screenGutter;
