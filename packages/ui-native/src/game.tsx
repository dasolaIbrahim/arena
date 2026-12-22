// Progress for players (owner, 22 Dec 2026, 13:58: "Add intresting Gamification to the general users interface,
// badges, accolades, payer score (like snap score) etc... like used in video games, soccer games, apple apps like health
// app, snapchat etc"). The parts: the score chip, the level bar, the week's rings and the streak (Apple Fitness), medals
// in the brand's own grounds (Night, Chalk, Signal; never gold), badge cells, accolade rows, the month's challenge, the
// nudge card, the FC-style player card and the unlock moment. Words come in from en.progress; numbers from the API.
//
// Medal art is drawn in the icon rules (24 grid, inside 2 to 22, round caps and joins). Big medals are tiles, so the art
// grows with them, with an optical stroke: a little thinner, relatively, the bigger it gets.
import { useContext, useEffect, useId, useState, type ReactNode } from "react";
import { Image, Modal, StyleSheet, View, useWindowDimensions, type ImageSourcePropType, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, ClipPath, Defs, G, Image as SvgImage, Line, Path } from "react-native-svg";
import Animated, { runOnJS, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming, type SharedValue } from "react-native-reanimated";
import { DOT, HEAD_PATH, Logo, svgA11y } from "@arena/brand/native";
import { ICONS, type IconName, type IconPart } from "@arena/icons";
import { c, dur, ease, radius, space, stack, type TypeName } from "./theme";
import { Icon, Press, Row, T, type Tone } from "./primitives";
import { Button } from "./buttons";
import { PhoneFrame } from "./chrome";
import { Rise } from "./rise";
import { buzz } from "./now";

// ── Medal art ─────────────────────────────────────────────────────────────────────────────────────────────────────
const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rect = (x: number, y: number, w: number, h: number, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const p = (d: string): IconPart => ({ d });
const dot = (cx: number, cy: number, r = 1.25): IconPart => ({ d: circle(cx, cy, Math.max(r, 1.25)), fill: true });

/** Drawings the icon set doesn't have, for medals and the score. Never a ball or a player. */
const DRAWN = {
  /** Four weeks in a row: a calendar with a tick. */
  week: [p(rect(3.5, 5, 17, 15.5)), p("M3.5 10h17M8 3v4M16 3v4"), p("M8.75 15.25l2.25 2.25 4.25-4.5")],
  /** Clean record: a referee's card, with a tick on it. */
  card: [p(rect(6.5, 3, 11, 18)), p("M9.25 12.25l2 2 3.5-4")],
  /** Three sports: one court split three ways, a spot, a net, a key. */
  courts: [p(rect(2.5, 5.5, 19, 13)), p("M8.83 5.5v13M15.17 5.5v13M10.75 12h2.5M17.5 10a2 2 0 0 1 0 4"), dot(5.67, 12)],
  /** Bring your friends: a person and a plus. */
  invite: [p(circle(10, 8.5, 3.5)), p("M3.5 20c.7-3.4 3.3-5.5 6.5-5.5s5.8 2.1 6.5 5.5M18.5 5.5v5M16 8h5")],
  /** First tournament: a pair joined in a bracket, on to the next game. */
  bracket: [p("M3 5.5h5.5a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3M9.5 12h4.5"), p(rect(14, 9, 7, 6))],
  /** Top three: the podium. */
  podium: [p("M2.5 20.5h19M9 20.5V9.5h6v11M3.5 20.5v-6.5H9M15 13.5h5.5v7"), dot(12, 5.25)],
  /** Finalist: a medal on its ribbon. */
  medal: [p(circle(12, 15, 5)), p("M8 3.5l2.5 7M16 3.5l-2.5 7M8 3.5h8")],
  /** Organiser: the referee's whistle. */
  whistle: [p(circle(8.5, 14.5, 5)), p("M11 10.2V9.5h9.5v4.25H13.4"), dot(8.5, 14.5)],
  /** Top scorer: the goal, front on, with its net. */
  goal: [p("M3 19V7h18v12"), p("M3 13h18M9 7v12M15 7v12")],
  /** The score: it only goes up. */
  rising: [p("M3.5 16.5l5.5-5.5 3.5 3.5 8-8"), p("M15 6.5h5.5V12")],
} satisfies Record<string, IconPart[]>;

/** Drawings shared with the icon set: the court, the clock, the floodlights and so on. */
const FROM_ICONS = { pitch: "pitch", clock: "clock", floodlights: "floodlights", location: "location", map: "map", team: "team", chat: "chat", star: "star", shield: "verified", trophy: "tournaments" } as const satisfies Record<string, IconName>;

export type GameGlyphName = keyof typeof DRAWN | keyof typeof FROM_ICONS;
export const GAME_GLYPHS = [...Object.keys(FROM_ICONS), ...Object.keys(DRAWN)] as GameGlyphName[];
const partsOf = (name: GameGlyphName): readonly IconPart[] => (name in DRAWN ? DRAWN[name as keyof typeof DRAWN] : ICONS[FROM_ICONS[name as keyof typeof FROM_ICONS]]);

/** The stroke at a size: 1.75 at 24, growing with the square root of the size (optical, never chunky), 1.5 to 3. */
const strokeAt = (px: number) => Math.min(3, Math.max(1.5, 1.75 * Math.sqrt(px / 24))) * (24 / px);

/** A medal or score drawing at any size, one colour. */
export function GameGlyph({ name, size = 24, color = c.text.primary }: { name: GameGlyphName; size?: number; color?: string }) {
  const sw = strokeAt(size);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" {...svgA11y()}>
      {partsOf(name).map((part, i) =>
        "fill" in part && part.fill ? <Path key={i} d={part.d} fill={color} /> : <Path key={i} d={part.d} fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />,
      )}
    </Svg>
  );
}

// ── Medals ────────────────────────────────────────────────────────────────────────────────────────────────────────
export type MedalTier = "night" | "chalk" | "signal";
export type MedalArtProp = { glyph: GameGlyphName } | { text: string };

/** The drawn fallback's faces: the brand's own grounds (the rendered awards replace these when they're in). */
const TIER: Record<MedalTier | "locked", { face: string; ink: string; tone: Tone; rim: string; rimOpacity: number }> = {
  night: { face: c.surface.panel, ink: c.text.onPanel, tone: "onPanel", rim: c.status.available.dot, rimOpacity: 1 },
  chalk: { face: c.surface.inverse, ink: c.text.inverse, tone: "inverse", rim: c.line.inverse, rimOpacity: 1 },
  signal: { face: c.action.primary.bg, ink: c.action.primary.fg, tone: "inverse", rim: c.action.primary.fg, rimOpacity: 0.2 },
  locked: { face: c.surface.raised, ink: c.text.tertiary, tone: "tertiary", rim: c.line.default, rimOpacity: 1 },
};

// One 100-unit box for every medal: the face fills it, the rim sits at 43, the art is 42 across.
const RIM_R = 43;
const RIM_C = 2 * Math.PI * RIM_R;
const ART = 0.42;
/** The fresh dot sits on the face's edge at half past one, as the brand's circle container carries it. */
const DOT_AT = 50 + 50 * Math.SQRT1_2;

function artText(size: number): TypeName {
  if (size >= 120) return "scoreL";
  if (size >= 72) return "scoreM";
  return "titleM";
}

function MedalArt({ art, size, color, tone }: { art: MedalArtProp; size: number; color: string; tone: Tone }) {
  if ("glyph" in art) return <GameGlyph name={art.glyph} size={Math.round(size * ART)} color={color} />;
  return <T v={artText(size)} tone={tone} style={{ color }} importantForAccessibility="no">{art.text}</T>;
}

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/** A progress arc on the rim of a locked medal, drawn from the top. */
function RimArc({ progress, animate, size }: { progress: number; animate?: boolean; size: number }) {
  const still = useReducedMotion();
  const v = useSharedValue(animate && !still ? 0 : progress);
  useEffect(() => {
    v.value = animate && !still ? withTiming(progress, { duration: dur.enter, easing: ease }) : progress;
  }, [animate, progress, still, v]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: RIM_C * (1 - v.value) }));
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" style={[StyleSheet.absoluteFill, { transform: [{ rotate: "-90deg" }] }]} {...svgA11y()}>
      <AnimatedCircle cx={50} cy={50} r={RIM_R} stroke={c.text.primary} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeDasharray={RIM_C} animatedProps={props} />
    </Svg>
  );
}

/**
 * One medal. With `image` (the solid 3D award, rendered for this badge, earned or locked) it shows that render as it
 * is. Without, the drawn fallback: earned, the tier's face, its rim and the art in the face's ink; locked, the raised
 * tone, the art in tertiary, and, when there is progress, an arc on the rim. `fresh` (just earned, not yet opened) adds
 * the Signal dot on the drawn edge, cut clear from `ground`. A render takes nothing on top; its cell says "New" by a dot.
 */
export function Medal({ tier, art, earned = true, progress = 0, fresh, size = 88, ground = c.surface.canvas, animate, label, image }: {
  tier: MedalTier; art: MedalArtProp; earned?: boolean; progress?: number; fresh?: boolean; size?: number; ground?: string; animate?: boolean; label?: string;
  /**
   * The rendered award (from the app's medal art). When set it replaces the drawing and nothing is laid over it: each
   * shape carries its own marks (the Live Pin its own lit dot), so a fresh badge says so under its name instead.
   */
  image?: ImageSourcePropType;
}) {
  if (image) {
    return (
      <View accessible={!!label} accessibilityLabel={label} style={{ width: size, height: size }}>
        <Image source={image} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
    );
  }
  const t = TIER[earned ? tier : "locked"];
  return (
    <View accessible={!!label} accessibilityLabel={label} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill} {...svgA11y()}>
        <Circle cx={50} cy={50} r={50} fill={t.face} />
        <Circle cx={50} cy={50} r={RIM_R} stroke={t.rim} strokeOpacity={t.rimOpacity} strokeWidth={earned ? 1.5 : 3.5} fill="none" />
        {earned && fresh && (
          <G>
            <Circle cx={DOT_AT} cy={100 - DOT_AT} r={11} fill={ground} />
            <Circle cx={DOT_AT} cy={100 - DOT_AT} r={7.5} fill={c.status.live.dot} />
          </G>
        )}
      </Svg>
      {!earned && progress > 0 && <RimArc progress={Math.min(1, progress)} animate={animate} size={size} />}
      {/* In a view of its own, so on the web it paints above the face (an absolute layer) as it does on the phone. */}
      <View><MedalArt art={art} size={size} color={t.ink} tone={t.tone} /></View>
    </View>
  );
}

/**
 * A badge in a medal panel, a third of the row: the medal, then its name in up to two lines (as Apple's awards have
 * it). A locked badge's name steps down to secondary and says how far along ("23 of 25"); a new one says "New" in
 * Signal beside its dot. Earned badges carry no second line: the date is in the badge's sheet.
 */
export function BadgeCell({ medal, name, meta, fresh, locked, onPress, label, style }: {
  medal: ReactNode; name: string; meta?: string; fresh?: boolean; locked?: boolean; onPress?: () => void; label: string; style?: StyleProp<ViewStyle>;
}) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityLabel={label} style={[{ alignItems: "center", gap: space[3], paddingHorizontal: space[1] }, style]}>
      {medal}
      <View style={{ alignItems: "center", gap: space[0.5] }}>
        <T v="label" tone={locked ? "secondary" : "primary"} numberOfLines={2} style={{ textAlign: "center" }}>{name}</T>
        {meta ? (
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1.5] }}>
            {fresh && <View aria-hidden style={{ width: space[2], height: space[2], borderRadius: space[1], backgroundColor: c.status.live.dot }} />}
            <T v="caption" tone={fresh ? "live" : "tertiary"} numberOfLines={1} style={{ textAlign: "center", fontVariant: ["tabular-nums"] }}>{meta}</T>
          </View>
        ) : null}
      </View>
    </Press>
  );
}

/** Apple's awards shelf in ARENA's grouped panel: medals three across, rows a group apart. Cells come in as children. */
export function MedalPanel({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: "row", flexWrap: "wrap", rowGap: stack.block, paddingVertical: space[6], paddingHorizontal: space[2], borderRadius: radius.lg, backgroundColor: c.surface.base }, style]}>
      {children}
    </View>
  );
}

/** A third of a medal panel's row. */
export const MEDAL_CELL = { width: "33.333%" } as const;

/** An accolade in the cabinet's list: the medal, the name, where it last came from, and the count. */
export function AccoladeRow({ medal, name, line, count, none, label }: { medal: ReactNode; name: string; line?: string; count: number; none: string; label: string }) {
  return (
    <Row accessible accessibilityLabel={label} style={{ gap: space[4], minHeight: 72, paddingHorizontal: space[5], paddingVertical: space[3] }}>
      {medal}
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="body" tone={count ? "primary" : "secondary"} numberOfLines={2}>{name}</T>
        {line ? <T v="caption" tone="secondary" numberOfLines={1}>{line}</T> : null}
      </View>
      {count ? <T v="scoreM" style={{ fontVariant: ["tabular-nums"] }}>{String(count)}</T> : <T v="caption" tone="tertiary">{none}</T>}
    </Row>
  );
}

// ── Score, level, meters ──────────────────────────────────────────────────────────────────────────────────────────
/** The player score, under a name: the rising mark and the number, on a quiet pill that opens how points are earned. */
export function ScoreChip({ value, onPress, label }: { value: string; onPress?: () => void; label: string }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityLabel={label}
      style={{ flexDirection: "row", alignItems: "center", gap: space[1.5], height: 32, paddingLeft: space[2], paddingRight: space[3], borderRadius: radius.pill, backgroundColor: c.surface.raised, alignSelf: "flex-start" }}>
      <GameGlyph name="rising" size={16} color={c.status.live.fg} />
      <T v="label" style={{ fontVariant: ["tabular-nums"] }}>{value}</T>
    </Press>
  );
}

/** A thin bar that fills from the left on arrival (transform only). Chalk by default; Signal when it's done. */
export function Meter({ value, done, height = 6, style }: { value: number; done?: boolean; height?: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const v = useSharedValue(still ? value : 0);
  useEffect(() => {
    v.value = still ? value : withTiming(value, { duration: dur.reveal, easing: ease });
  }, [still, v, value]);
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: Math.max(0, Math.min(1, v.value)) }] }));
  return (
    <View aria-hidden style={[{ height, borderRadius: height / 2, backgroundColor: c.surface.raised, overflow: "hidden" }, style]}>
      <Animated.View style={[{ height, width: "100%", borderRadius: height / 2, backgroundColor: done ? c.status.live.dot : c.text.primary, transformOrigin: "left" }, fill]} />
    </View>
  );
}

/** The level, video-game style: "Level 10 · First team", what's left to the next level, and the bar. */
export function LevelBar({ level, tier, toNext, progress, label }: { level: string; tier: string; toNext: string; progress: number; label: string }) {
  return (
    <View accessible accessibilityLabel={label} style={{ gap: space[2] }}>
      <Row style={{ justifyContent: "space-between", gap: space[3] }}>
        <T v="label" numberOfLines={1} style={{ flexShrink: 1 }}>{level}<T v="label" tone="secondary">{` · ${tier}`}</T></T>
        <T v="caption" tone="secondary" numberOfLines={1}>{toNext}</T>
      </Row>
      <Meter value={progress} />
    </View>
  );
}

// ── The week, Apple Fitness style ─────────────────────────────────────────────────────────────────────────────────
/** The rings' tones: games in Signal (a game is a Signal dot everywhere), hours in Chalk, with friends in Pitch. */
export const RING_TONES = { games: c.status.live.dot, hours: c.text.primary, friends: c.status.available.dot } as const;
export interface RingValue { key: string; value: number; goal: number; color: string }

function RingArc({ r, stroke, color, target, delay }: { r: number; stroke: number; color: string; target: number; delay: number }) {
  const still = useReducedMotion();
  const C = 2 * Math.PI * r;
  const v = useSharedValue(still ? target : 0);
  useEffect(() => {
    v.value = still ? target : withDelay(delay, withTiming(target, { duration: dur.reveal, easing: ease }));
  }, [delay, still, target, v]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: C * (1 - v.value) }));
  return (
    <G>
      <Circle cx={0} cy={0} r={r} stroke={color} strokeOpacity={0.18} strokeWidth={stroke} fill="none" />
      {target > 0 && <AnimatedCircle cx={0} cy={0} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round" strokeDasharray={C} animatedProps={props} />}
    </G>
  );
}

/** Concentric rings, outside in, each filling to its share of the goal on arrival. Capped at a full ring. */
export function Rings({ rings, size = 112, stroke = 12, label }: { rings: ReadonlyArray<RingValue>; size?: number; stroke?: number; label: string }) {
  const gap = Math.max(2, Math.round(stroke / 4));
  return (
    <View accessible accessibilityLabel={label} style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={`${-size / 2} ${-size / 2} ${size} ${size}`} style={{ transform: [{ rotate: "-90deg" }] }} {...svgA11y()}>
        {rings.map((ring, i) => (
          <RingArc key={ring.key} r={size / 2 - stroke / 2 - i * (stroke + gap)} stroke={stroke} color={ring.color} target={ring.goal ? Math.min(1, ring.value / ring.goal) : 0} delay={i * 80} />
        ))}
      </Svg>
    </View>
  );
}

/** One ring's line beside the rings: its tone, its name, the count, and a tick in its tone once it's closed. */
export function RingKey({ color, name, value, closed, closedLabel }: { color: string; name: string; value: string; closed?: boolean; closedLabel: string }) {
  return (
    <Row style={{ gap: space[2], minHeight: 28 }}>
      <View style={{ width: 12, height: 12, borderRadius: 6, borderWidth: 3, borderColor: color }} />
      <T v="body" tone="secondary" numberOfLines={1} style={{ flex: 1 }}>{name}</T>
      {closed && <View accessibilityLabel={closedLabel}><Icon name="check" size={16} color={color} /></View>}
      <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{value}</T>
    </Row>
  );
}

/** The streak: one dot a week, oldest first, lit when there was a game (as Month by month draws games). */
export function StreakDots({ weeks, label, size = 10 }: { weeks: ReadonlyArray<boolean>; label: string; size?: number }) {
  return (
    <Row accessible accessibilityLabel={label} style={{ gap: space[1.5] }}>
      {weeks.map((on, i) => (
        <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: on ? c.status.live.dot : "transparent", borderWidth: on ? 0 : 1.5, borderColor: c.line.strong }} />
      ))}
    </Row>
  );
}

// ── Cards ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The month's challenge: the month's medal (the rendered one when the app has it), the goal, and the bar. */
export function ChallengeCard({ month, title, goal, count, left, progress, done, label, image }: {
  month: string; title: string; goal: string; count: string; left: string; progress: number; done?: boolean; label: string;
  /** The month's rendered medal (monthArt in the app); the drawn month mark stands in without it. */
  image?: ImageSourcePropType;
}) {
  return (
    <View accessible accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "center", gap: space[5], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      {/* The month's own medal, earned when it's done; the bar alone says how far along. */}
      <Medal tier="chalk" art={{ text: month }} image={image} earned={done} size={72} ground={c.surface.base} />
      <View style={{ flex: 1, gap: space[3] }}>
        <View style={{ gap: space[0.5] }}>
          <T v="bodyStrong" numberOfLines={1}>{title}</T>
          <T v="caption" tone="secondary" numberOfLines={2}>{goal}</T>
        </View>
        <View style={{ gap: space[2] }}>
          <Meter value={progress} done={done} />
          <Row style={{ justifyContent: "space-between" }}>
            <T v="caption" style={{ fontVariant: ["tabular-nums"] }}>{count}</T>
            <T v="caption" tone="secondary">{left}</T>
          </Row>
        </View>
      </View>
    </View>
  );
}

/** One small card: a locked medal with its arc, what's left to earn it, and where it is. Home carries at most this one. */
export function NudgeCard({ medal, title, line, onPress, label }: { medal: ReactNode; title: string; line: string; onPress?: () => void; label: string }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityLabel={label}
      style={{ flexDirection: "row", alignItems: "center", gap: space[4], padding: space[4], paddingRight: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      {medal}
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2}>{title}</T>
        <T v="caption" tone="secondary" numberOfLines={1}>{line}</T>
      </View>
      {onPress && <Icon name="chevron" size={20} color={c.text.secondary} />}
    </Press>
  );
}

/** A small tile beside another, for Profile: a picture on top, the title, one line. */
export function GameTile({ top, title, line, onPress, label }: { top: ReactNode; title: string; line: string; onPress?: () => void; label: string }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityLabel={label} style={{ flex: 1, gap: space[4], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <View style={{ height: 56, justifyContent: "center" }}>{top}</View>
      <View style={{ gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={1}>{title}</T>
        <T v="caption" tone="secondary" numberOfLines={1}>{line}</T>
      </View>
    </Press>
  );
}

/** Earned medals, overlapping a little: drawn ones cut clear of the next by the ground's tone, rendered ones as cast. */
export function MedalStack({ medals, size = 48, ground = c.surface.base }: { medals: ReadonlyArray<{ key: string; tier: MedalTier; art: MedalArtProp; image?: ImageSourcePropType }>; size?: number; ground?: string }) {
  return (
    <Row>
      {medals.map((m, i) => (
        // A render sits in its square with clear space round it (the award is at most 88% wide), so it tucks in further.
        <View key={m.key} style={m.image ? { marginLeft: i ? -size * 0.3 : 0 } : { marginLeft: i ? -size * 0.28 : 0, padding: 2, borderRadius: (size + 4) / 2, backgroundColor: ground }}>
          <Medal tier={m.tier} art={m.art} image={m.image} size={size} ground={ground} />
        </View>
      ))}
    </Row>
  );
}

// ── The player card ───────────────────────────────────────────────────────────────────────────────────────────────
export interface CardStat { value: string; label: string }

/** The photo in the Live Pin's head, the Signal dot cut clear, as the brand's TAP THE GREEN DOT poster has it. */
function PinHeadPhoto({ uri, width, ground }: { uri: string; width: number; ground: string }) {
  const id = "card" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const height = (width * 47.5) / 41;
  return (
    <Svg width={width} height={height} viewBox="6 -1 41 47.5" {...svgA11y()}>
      <Defs><ClipPath id={id}><Path d={HEAD_PATH} /></ClipPath></Defs>
      <SvgImage href={uri} x={6} y={4} width={36} height={42.5} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id})`} />
      <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill={ground} />
      <Circle cx={DOT.cx} cy={DOT.cy} r={DOT.r} fill={c.status.live.dot} />
    </Svg>
  );
}

/**
 * The player card, after the FC card (owner: "soccer games"): on Night, a centre circle and halfway line behind. The
 * rating at 56 with the sport under it, the photo in the pin's head, the name in capitals, the level, then six numbers
 * in two columns. The lockup signs it at the foot. Made to be shared as a picture.
 */
export function PlayerCard({ name, rating, sportIcon, sportLabel, photo, tierLine, stats, label, style }: {
  name: string; rating: string; sportIcon: IconName; sportLabel: string; photo: string; tierLine: string; stats: ReadonlyArray<CardStat>; label: string; style?: StyleProp<ViewStyle>;
}) {
  const ground = c.surface.panel;
  const left = stats.filter((_, i) => i % 2 === 0);
  const right = stats.filter((_, i) => i % 2 === 1);
  const column = (items: ReadonlyArray<CardStat>) => (
    <View style={{ flex: 1, gap: space[3] }}>
      {items.map((s) => (
        <Row key={s.label} style={{ gap: space[2], alignItems: "baseline" }}>
          <T v="scoreM" tone="onPanel" style={{ minWidth: 64, fontVariant: ["tabular-nums"] }}>{s.value}</T>
          <T v="caption" tone="onPanelMuted" numberOfLines={1} style={{ flexShrink: 1 }}>{s.label}</T>
        </Row>
      ))}
    </View>
  );
  return (
    <View accessible accessibilityLabel={label} style={[{ borderRadius: radius.xl, borderCurve: "continuous", backgroundColor: ground, overflow: "hidden", padding: space[6], gap: space[6] }, style]}>
      {/* Court lines: the centre circle round the photo, the halfway line through it. */}
      <Svg pointerEvents="none" width="100%" height={320} viewBox="0 0 320 320" preserveAspectRatio="xMidYMid slice" style={{ position: "absolute", top: -40, left: 0, right: 0 }} {...svgA11y()}>
        <Circle cx={210} cy={150} r={96} stroke={c.line.strong} strokeOpacity={0.5} strokeWidth={1.5} fill="none" />
        <Line x1={0} y1={150} x2={320} y2={150} stroke={c.line.strong} strokeOpacity={0.5} strokeWidth={1.5} />
      </Svg>
      <Row style={{ alignItems: "flex-start", justifyContent: "space-between" }}>
        <View style={{ paddingTop: space[1] }}>
          <T v="scoreXL" tone="onPanel">{rating}</T>
          {/* The halfway line runs between the rating and the position, as an FC card divides them. */}
          <View style={{ marginTop: space[8], gap: space[2] }}>
            <T v="label" tone="onPanel">{sportLabel}</T>
            <Icon name={sportIcon} size={24} color={c.text.onPanelMuted} />
          </View>
        </View>
        <PinHeadPhoto uri={photo} width={148} ground={ground} />
      </Row>
      <View style={{ alignItems: "center", gap: stack.pair }}>
        <T v="displayM" tone="onPanel" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.84} style={{ textAlign: "center" }}>{name}</T>
        <T v="caption" tone="onPanelMuted" style={{ textAlign: "center" }}>{tierLine}</T>
      </View>
      <View style={{ height: 1, backgroundColor: c.line.strong }} />
      <Row style={{ alignItems: "flex-start", gap: space[4] }}>
        {column(left)}
        {column(right)}
      </Row>
      <View style={{ alignItems: "center", paddingTop: space[1] }}>
        <Logo size={16} />
      </View>
    </View>
  );
}

// ── The unlock moment ─────────────────────────────────────────────────────────────────────────────────────────────
const STAGE = 300;
const HERO = 168;
const LINE_R = 132;
const LINE_C = 2 * Math.PI * LINE_R;

/**
 * The medal turns in once on its upright axis, like a coin caught face on. On the drawn medal the Signal dot then lights
 * on its rim; a rendered award has no dot of ours laid on it (the Live Pin brings its own), so it simply lands.
 */
function MedalReveal({ tier, art, image, turn, dotIn }: { tier: MedalTier; art: MedalArtProp; image?: ImageSourcePropType; turn: SharedValue<number>; dotIn: SharedValue<number> }) {
  const turnStyle = useAnimatedStyle(() => ({ opacity: Math.min(1, turn.value * 2), transform: [{ perspective: 800 }, { rotateY: `${(1 - turn.value) * 90}deg` }] }));
  const dotStyle = useAnimatedStyle(() => ({ opacity: dotIn.value, transform: [{ scale: dotIn.value }] }));
  return (
    <View style={{ width: HERO, height: HERO }}>
      <Animated.View style={turnStyle}><Medal tier={tier} art={art} image={image} size={HERO} /></Animated.View>
      {!image && <Animated.View style={[{ position: "absolute", left: (DOT_AT / 100) * HERO - 11, top: ((100 - DOT_AT) / 100) * HERO - 11, width: 22, height: 22, borderRadius: 11, backgroundColor: c.surface.canvas, alignItems: "center", justifyContent: "center" }, dotStyle]}>
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: c.status.live.dot }} />
      </Animated.View>}
    </View>
  );
}

/**
 * The one orchestrated moment when a badge is earned (no confetti). On Black, the centre circle and the halfway line
 * draw on (court lines, the brand's one drawing), the medal turns in once at the centre spot (rotateY, 400 ms, the one
 * easing), the Signal dot lights at the end as it does in the logo reveal, with one firm haptic. Then the words rise,
 * then Share and Done. Reduce motion: one fade and a scale from 0.98.
 */
export function UnlockMoment({ open, onClose, tier, art, image, kicker, title, points, shareLabel, doneLabel, onShare, label }: {
  open: boolean; onClose: () => void; tier: MedalTier; art: MedalArtProp; image?: ImageSourcePropType; kicker: string; title: string; points: string; shareLabel: string; doneLabel: string; onShare?: () => void; label: string;
}) {
  const frame = useContext(PhoneFrame);
  const win = useWindowDimensions();
  const width = frame?.width ?? win.width;
  const insets = useSafeAreaInsets();
  const still = useReducedMotion();
  const [mounted, setMounted] = useState(open);
  const root = useSharedValue(0);
  const lines = useSharedValue(0);
  const turn = useSharedValue(0);
  const dotIn = useSharedValue(0);
  // The timeline, from the brand's durations: lines 0 → 1000, the medal turns in 250 → 650, words at 1000, dot at 1250.
  const at = { turn: dur.change, dot: dur.reveal + dur.change, words: dur.reveal, buttons: dur.reveal + dur.enter };

  useEffect(() => {
    if (open) {
      setMounted(true);
      const all = [lines, turn, dotIn];
      if (still) {
        all.forEach((v) => { v.value = 1; });
        root.value = 0;
        root.value = withTiming(1, { duration: dur.change, easing: ease });
        buzz("success");
        return;
      }
      all.forEach((v) => { v.value = 0; });
      root.value = withTiming(1, { duration: dur.change, easing: ease });
      lines.value = withTiming(1, { duration: dur.reveal, easing: ease });
      turn.value = withDelay(at.turn, withTiming(1, { duration: dur.enter, easing: ease }));
      dotIn.value = withDelay(at.dot, withTiming(1, { duration: dur.feedback, easing: ease }));
      const id = setTimeout(() => buzz("success"), at.dot);
      return () => clearTimeout(id);
    }
    if (mounted) root.value = withTiming(0, { duration: dur.change, easing: ease }, (ok) => { if (ok) runOnJS(setMounted)(false); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const rootStyle = useAnimatedStyle(() => ({ opacity: root.value, transform: [{ scale: still ? 0.98 + 0.02 * root.value : 1 }] }));
  const circleProps = useAnimatedProps(() => ({ strokeDashoffset: LINE_C * (1 - lines.value) }));
  const lineStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: lines.value }] }));
  if (!mounted) return null;
  const top = Math.max(insets.top + space[16], space[20]);
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <Animated.View accessibilityViewIsModal accessibilityLabel={label}
          style={[frame ? { width: frame.width, height: frame.height, borderRadius: radius.xl, overflow: "hidden" } : StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }, rootStyle]}>
          <View style={{ flex: 1, paddingTop: top, paddingBottom: insets.bottom + space[6], paddingHorizontal: space[6], justifyContent: "space-between" }}>
            <View style={{ alignItems: "center", gap: stack.block }}>
              <View style={{ width: STAGE, height: STAGE, alignItems: "center", justifyContent: "center" }}>
                {/* The halfway line, the full width of the phone, through the centre spot. */}
                <Animated.View pointerEvents="none" style={[{ position: "absolute", top: STAGE / 2, left: (STAGE - width) / 2, width, height: 1.5, backgroundColor: c.line.default }, lineStyle]} />
                <Svg width={STAGE} height={STAGE} viewBox={`0 0 ${STAGE} ${STAGE}`} style={[StyleSheet.absoluteFill, { transform: [{ rotate: "-90deg" }] }]} {...svgA11y()}>
                  <AnimatedCircle cx={STAGE / 2} cy={STAGE / 2} r={LINE_R} stroke={c.line.default} strokeWidth={1.5} fill="none" strokeDasharray={LINE_C} animatedProps={circleProps} />
                </Svg>
                <MedalReveal tier={tier} art={art} image={image} turn={turn} dotIn={dotIn} />
              </View>
              <View style={{ alignItems: "center", gap: space[3] }}>
                <Rise delay={still ? 0 : at.words}><T v="label" tone="secondary">{kicker}</T></Rise>
                <Rise delay={still ? 0 : at.words + 80}><T v="displayM" accessibilityRole="header" style={{ textAlign: "center" }}>{title}</T></Rise>
                <Rise delay={still ? 0 : at.words + 160}><T v="body" tone="secondary">{points}</T></Rise>
              </View>
            </View>
            <Rise delay={still ? 0 : at.buttons} style={{ gap: space[3] }}>
              {onShare && <Button icon="share" onPress={onShare}>{shareLabel}</Button>}
              <Button variant="ghost" onPress={onClose}>{doneLabel}</Button>
            </Rise>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
