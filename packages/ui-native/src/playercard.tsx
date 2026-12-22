// The player card, flat (owner, 22 Dec 2026, about 14:33, on the old card: "this player card layout is too ugly and
// boring"; about 15:46: "remove gradient layout on the player card.. no gradient layout anywhere please"; about 15:52,
// on this layout: "This player card makes sense"). The matchday poster you carry, the one you post on your status. An
// object, not a panel: two solid tones for each tier (the ground the player stands on, and a darker panel that carries
// the words), a hairline on the edge, nothing graded, nothing glowing. The front is the player, large in the top of the
// card and standing behind the panel, the rating large in the corner on the card's own material, the name in display
// capitals and three numbers. The back holds all six numbers, the form, the best awards, the favourite arena and the
// best streak. A tap on the card, or the turn button under it, turns it over (rotateY, 400 ms, the one easing); a drag
// tilts it a few degrees on a critically damped spring that carries the release velocity. Reduce motion: a crossfade,
// no tilt. Not a game card: no shield, no stat codes, no flags or crests.
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from "react-native";
import Svg, { Circle, Defs, G, Image as SvgImage, Line, Mask, Path, Rect } from "react-native-svg";
import Animated, { ReduceMotion, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { Logo, svgA11y } from "@arena/brand/native";
import { ICON_STROKE, type IconName } from "@arena/icons";
import { elevation, palette } from "@arena/tokens";
import { c, dur, ease, layout, radius, space, spring, stack } from "./theme";
import { Icon, Press, Skeleton, T } from "./primitives";

// ── The finishes ─────────────────────────────────────────────────────────────────────────────────────────────────────
/** A finish for each tier, and "new" for a player with no games yet. */
export type PlayerCardFinish = "new" | "rookie" | "regular" | "firstTeam" | "starPlayer" | "legend";
export const PLAYER_CARD_FINISHES: readonly PlayerCardFinish[] = ["new", "rookie", "regular", "firstTeam", "starPlayer", "legend"];

/** Portrait, 5:7. The card grows past it only when its words need the room (the back, a long name, font scale 1.3). */
export const PLAYER_CARD_RATIO = 1.4;

/** Two solid tones and the ink that reads on them. No gradient anywhere (owner, 22 Dec 2026). */
interface Material {
  /** The ground the player stands on. */
  top: string;
  /** The panel that carries the words, a step darker: the player stands behind it. The back is all panel. */
  panel: string;
  ink: string;
  muted: string;
  /** Court lines: thin and one colour (a lighter green on Night, dark green on Black). */
  lines: string;
  linesOpacity: number;
  /** The hairline on the edge, lit evenly. */
  edge: string;
  edgeOpacity: number;
  /** The top tier only: a second hairline 3 pt inside the first, as the medals' top tier has its reeded rim. */
  double?: boolean;
  /** The pin's colour. On the chalk card it is the light variant: a Black pin with the Signal dot. */
  pin: string;
}

const ink = palette.ink;
const green = palette.green;
const MUTED = c.text.onPanelMuted;
const MATERIAL: Record<PlayerCardFinish, Material> = {
  // A pitch at night before the floodlights come on: Black, dark green lines.
  new: { top: ink[850], panel: ink[900], ink: palette.chalk, muted: MUTED, lines: green[700], linesOpacity: 1, edge: palette.chalk, edgeOpacity: 0.2, pin: palette.chalk },
  rookie: { top: ink[700], panel: ink[800], ink: palette.chalk, muted: MUTED, lines: ink[500], linesOpacity: 0.8, edge: palette.chalk, edgeOpacity: 0.24, pin: palette.chalk },
  regular: { top: palette.night, panel: green[900], ink: palette.chalk, muted: MUTED, lines: green[500], linesOpacity: 0.6, edge: palette.chalk, edgeOpacity: 0.24, pin: palette.chalk },
  // Muted lines on green.700 measured 4.41:1 (AA needs 4.5): this finish takes full Chalk for them (phase 11 accessibility, #8).
  firstTeam: { top: green[700], panel: palette.night, ink: palette.chalk, muted: palette.chalk, lines: green[300], linesOpacity: 0.4, edge: palette.chalk, edgeOpacity: 0.28, pin: palette.chalk },
  starPlayer: { top: ink[50], panel: ink[200], ink: palette.black, muted: ink[700], lines: ink[300], linesOpacity: 0.7, edge: ink[400], edgeOpacity: 0.5, pin: palette.black },
  legend: { top: ink[800], panel: ink[900], ink: palette.chalk, muted: MUTED, lines: green[700], linesOpacity: 1, edge: palette.chalk, edgeOpacity: 0.32, double: true, pin: palette.chalk },
};

const R = radius.lg;
const PAD = layout.cardPadding;
/** Mask values, not colours: what shows and what doesn't. */
const SHOW = "white";
const HIDE = "black";

/** An id for the mask, one per card on the screen. */
function useUid(prefix: string) {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
}

// ── Content ──────────────────────────────────────────────────────────────────────────────────────────────────────────
/** A number over its name: "23" over "Games". The value is a dash while there is nothing in it. */
export interface PlayerCardStat { value: string; label: string }
export type FormResult = "W" | "D" | "L";
/** The player's card photo. A cut-out (the player alone, transparent around them) stands on the card's own ground. */
export interface PlayerCardPhoto { uri: string; cutout?: boolean }

export interface PlayerCardFrontContent {
  rating: string;
  /** The tier word under the rating: "First team", or "New". */
  tier: string;
  /** The sport's court icon. */
  sport: IconName;
  name: string;
  /** "Surulere · Since 2026" */
  meta: string;
  /** Three numbers. */
  stats: ReadonlyArray<PlayerCardStat>;
  /** None: the initials on court lines. */
  photo?: PlayerCardPhoto;
  initials: string;
  /** A new player's one line, under the numbers. */
  invite?: string;
}

export interface PlayerCardBackContent {
  /** All six numbers. */
  stats: ReadonlyArray<PlayerCardStat>;
  form: { title: string; results: ReadonlyArray<FormResult>; words: Record<FormResult, string>; none: string };
  awards: { title: string; items: ReadonlyArray<{ key: string; name: string; medal: ReactNode }>; none: string };
  /** The favourite arena and the best streak. */
  facts: ReadonlyArray<{ label: string; value: string }>;
  /** The rating explained, in one short line. */
  line: string;
}

// ── The edge ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** A hairline lit evenly; the top tier has a second one 3 pt inside it. Drawn above the panel, under the words. */
function Edge({ m, w, h }: { m: Material; w: number; h: number }) {
  return (
    <Svg pointerEvents="none" width={w} height={h} style={StyleSheet.absoluteFill} {...svgA11y()}>
      <Rect x={0.5} y={0.5} width={w - 1} height={h - 1} rx={R - 0.5} fill="none" stroke={m.edge} strokeOpacity={m.edgeOpacity} strokeWidth={1} />
      {m.double ? <Rect x={3.5} y={3.5} width={w - 7} height={h - 7} rx={R - 3.5} fill="none" stroke={m.edge} strokeOpacity={m.edgeOpacity * 0.6} strokeWidth={1} /> : null}
    </Svg>
  );
}

/**
 * The rating's corner: a cut of the card's own ground, rounded where it meets the photo and filleted into the edges
 * (as the photos sit in the brand's posters). The photo and the lines never run under the rating.
 */
function notchPath(nw: number, nh: number, r = 20, f = 16) {
  return `M0 0H${nw + f}A${f} ${f} 0 0 0 ${nw} ${f}V${nh - r}A${r} ${r} 0 0 1 ${nw - r} ${nh}H${f}A${f} ${f} 0 0 0 0 ${nh + f}Z`;
}

const onMaterial = (photo?: PlayerCardPhoto) => !photo || !!photo.cutout;
/** The cut-out's square: drawn at 1.15 × the width, from 0.08 × the width above the top, a little right of centre. */
const CUTOUT = { scale: 1.15, top: -0.08 } as const;
/** The ground takes at least this much of the width before the panel begins: room for the head and the shoulders. */
const ZONE = 0.7;

/** The name in display capitals at 40, or 24 when a word would not fit or it would take three lines (measured). */
function FitName({ name, width, color }: { name: string; width: number; color: string }) {
  const words = useMemo(() => name.trim().toUpperCase().split(/\s+/).filter(Boolean), [name]);
  const [sizes, setSizes] = useState<Record<string, number>>({});
  const keyOf = (w: string, i: number) => `${i}:${w}`;
  const measured = words.length > 0 && sizes.full !== undefined && words.every((w, i) => sizes[keyOf(w, i)] !== undefined);
  let big = true;
  if (measured) {
    const ws = words.map((w, i) => sizes[keyOf(w, i)] ?? 0);
    const gap = words.length > 1 ? Math.max(0, ((sizes.full ?? 0) - ws.reduce((a, b) => a + b, 0)) / (words.length - 1)) : 0;
    let lines = 1;
    let run = ws[0] ?? 0;
    for (const x of ws.slice(1)) {
      if (run + gap + x <= width) run += gap + x;
      else { lines += 1; run = x; }
    }
    big = Math.max(...ws) <= width && lines <= 2;
  }
  const set = (k: string) => (e: LayoutChangeEvent) => {
    const v = e.nativeEvent.layout.width;
    setSizes((s) => (s[k] === v ? s : { ...s, [k]: v }));
  };
  return (
    <View>
      <View aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
        style={{ position: "absolute", left: 0, top: 0, width: 4000, flexDirection: "row", alignItems: "flex-start", opacity: 0, pointerEvents: "none" }}>
        {words.map((w, i) => <T key={keyOf(w, i)} v="displayL" onLayout={set(keyOf(w, i))}>{w}</T>)}
        <T v="displayL" onLayout={set("full")}>{words.join(" ")}</T>
      </View>
      <T v={big ? "displayL" : "displayM"} style={{ color, opacity: measured ? 1 : 0 }}>{name}</T>
    </View>
  );
}

// ── The front ────────────────────────────────────────────────────────────────────────────────────────────────────────
export function PlayerCardFront({ width, height, onNeed, finish, content }: {
  width: number;
  /** Set by PlayerCardFlip so both faces match; alone, the card sizes itself. */
  height?: number;
  /** The height the front's words need (measured). */
  onNeed?: (h: number) => void;
  finish: PlayerCardFinish;
  content: PlayerCardFrontContent;
}) {
  const m = MATERIAL[finish];
  const uid = useUid("pcf");
  const [top, setTop] = useState({ w: 80, h: 82 });
  const [bottom, setBottom] = useState(0);
  const minH = Math.round(width * PLAYER_CARD_RATIO);
  // The panel begins no higher than 0.7 of the width down, so the face and the shoulders always have the ground.
  const zone = Math.max(width * ZONE, PAD + top.h + space[4]);
  const need = bottom ? Math.ceil(zone + PAD + bottom + PAD) : 0;
  useEffect(() => { if (need) onNeed?.(need); }, [need, onNeed]);
  const h = height ?? Math.max(minH, need);
  const textTop = bottom ? h - PAD - bottom : h * 0.6;
  const panelTop = Math.round(textTop - PAD);
  // Round a photo the cut leaves room; round a cut-out it only keeps a raised arm or a head out from under the rating.
  const margin = onMaterial(content.photo) ? space[2] : space[4];
  const notch = { w: PAD + top.w + margin, h: PAD + top.h + margin };
  // A pitch from above: the player stands on the centre spot, the halfway line through their shoulders.
  const hy = width * 0.56;
  const ring = width * 0.24;
  const k = content;
  return (
    <View style={{ width, height: h, borderRadius: R, overflow: "hidden", backgroundColor: m.top }}>
      <Svg width={width} height={h} style={StyleSheet.absoluteFill} {...svgA11y()}>
        <Defs>
          <Mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={width} height={h}>
            <Rect x={0} y={0} width={width} height={h} fill={SHOW} />
            <Path d={notchPath(notch.w, notch.h)} fill={HIDE} />
          </Mask>
        </Defs>
        <G mask={`url(#${uid}m)`}>
          {k.photo && !k.photo.cutout ? (
            // A plain photo fills the ground to the panel's edge; the rating keeps its corner of the card.
            <SvgImage href={k.photo.uri} x={0} y={0} width={width} height={panelTop} preserveAspectRatio="xMidYMin slice" />
          ) : (
            <>
              <G stroke={m.lines} strokeOpacity={m.linesOpacity} strokeWidth={1.5} fill="none">
                <Line x1={0} y1={hy} x2={width} y2={hy} />
                <Circle cx={width / 2} cy={hy} r={ring} />
              </G>
              <Circle cx={width / 2} cy={hy} r={2.5} fill={m.lines} fillOpacity={m.linesOpacity} />
              {/* The cut-out is framed face-centred; here it is a little larger and right of centre, clear of the rating. */}
              {k.photo ? <SvgImage href={k.photo.uri} x={0} y={width * CUTOUT.top} width={width * CUTOUT.scale} height={width * CUTOUT.scale} preserveAspectRatio="xMidYMid slice" /> : null}
            </>
          )}
        </G>
      </Svg>
      {!k.photo ? (
        <View style={{ position: "absolute", left: 0, right: 0, top: hy - 22, alignItems: "center" }}>
          <T v="displayL" style={{ color: m.muted }}>{k.initials}</T>
        </View>
      ) : null}
      {/* The panel: the player stands behind it, the words sit on it. */}
      <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: panelTop, bottom: 0, backgroundColor: m.panel }} />
      <Edge m={m} w={width} h={h} />
      <View style={[StyleSheet.absoluteFill, { padding: PAD, justifyContent: "space-between" }]}>
        <View style={{ alignSelf: "flex-start", gap: space[1] }}
          onLayout={(e) => { const { width: w, height: hh } = e.nativeEvent.layout; setTop((t) => (t.w === w && t.h === hh ? t : { w, h: hh })); }}>
          <T v="scoreXL" style={{ color: m.ink }}>{k.rating}</T>
          <View style={{ flexDirection: "row", alignItems: "center", gap: space[1.5] }}>
            <Icon name={k.sport} size={20} color={m.ink} />
            <T v="label" style={{ color: m.ink }}>{k.tier}</T>
          </View>
        </View>
        <View style={{ gap: stack.group }} onLayout={(e) => { const v = e.nativeEvent.layout.height; setBottom((b) => (b === v ? b : v)); }}>
          <View style={{ gap: stack.pair }}>
            <FitName name={k.name} width={width - 2 * PAD} color={m.ink} />
            <T v="caption" style={{ color: m.muted }}>{k.meta}</T>
          </View>
          <View style={{ gap: stack.item }}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: space[3] }}>
              {k.stats.slice(0, 3).map((s) => (
                <View key={s.label} style={{ flex: 1, gap: space[0.5] }}>
                  <T v="scoreM" style={{ color: m.ink }} numberOfLines={1}>{s.value}</T>
                  <T v="caption" style={{ color: m.muted }} numberOfLines={1}>{s.label}</T>
                </View>
              ))}
              <View style={{ paddingBottom: space[0.5] }}><Logo variant="mark" size={20} color={m.pin} /></View>
            </View>
            {k.invite ? <T v="label" style={{ color: m.ink }}>{k.invite}</T> : null}
          </View>
        </View>
      </View>
    </View>
  );
}

// ── The back ─────────────────────────────────────────────────────────────────────────────────────────────────────────
/** A result as a symbol and a word, never colour alone: a filled disc with a tick, a ring with a bar, a ring with a cross. */
function ResultSymbol({ r, m }: { r: FormResult; m: Material }) {
  const s = { fill: "none", strokeWidth: ICON_STROKE, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Svg width={20} height={20} viewBox="0 0 20 20" {...svgA11y()}>
      {r === "W" ? (
        <>
          <Circle cx={10} cy={10} r={8} fill={m.ink} />
          <Path d="M6.4 10.3L8.8 12.6L13.6 7.6" stroke={m.panel} {...s} />
        </>
      ) : r === "D" ? (
        <>
          <Circle cx={10} cy={10} r={7.25} stroke={m.ink} {...s} />
          <Path d="M6.8 10H13.2" stroke={m.ink} {...s} />
        </>
      ) : (
        <>
          <Circle cx={10} cy={10} r={7.25} stroke={m.muted} {...s} />
          <Path d="M7.7 7.7L12.3 12.3M12.3 7.7L7.7 12.3" stroke={m.muted} {...s} />
        </>
      )}
    </Svg>
  );
}

function BackSection({ title, m, children }: { title: string; m: Material; children: ReactNode }) {
  return (
    <View style={{ gap: space[2] }}>
      <T v="label" style={{ color: m.muted }}>{title}</T>
      {children}
    </View>
  );
}

export function PlayerCardBack({ width, height, onNeed, finish, content }: {
  width: number;
  height?: number;
  onNeed?: (h: number) => void;
  finish: PlayerCardFinish;
  content: PlayerCardBackContent;
}) {
  const m = MATERIAL[finish];
  const [main, setMain] = useState(0);
  const [foot, setFoot] = useState(0);
  const minH = Math.round(width * PLAYER_CARD_RATIO);
  const need = main && foot ? Math.ceil(PAD + main + stack.group + foot + PAD) : 0;
  useEffect(() => { if (need) onNeed?.(need); }, [need, onNeed]);
  const h = height ?? Math.max(minH, need);
  const k = content;
  return (
    <View style={{ width, height: h, borderRadius: R, overflow: "hidden", backgroundColor: m.panel }}>
      <Edge m={m} w={width} h={h} />
      <View style={[StyleSheet.absoluteFill, { padding: PAD, justifyContent: "space-between" }]}>
        <View style={{ gap: space[5] }} onLayout={(e) => { const v = e.nativeEvent.layout.height; setMain((x) => (x === v ? x : v)); }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", rowGap: space[5] }}>
            {k.stats.map((s) => (
              <View key={s.label} style={{ width: "33.333%", gap: space[0.5], paddingRight: space[2] }}>
                <T v="scoreM" style={{ color: m.ink }} numberOfLines={1}>{s.value}</T>
                <T v="caption" style={{ color: m.muted }} numberOfLines={1}>{s.label}</T>
              </View>
            ))}
          </View>
          <BackSection title={k.form.title} m={m}>
            {k.form.results.length ? (
              <View style={{ flexDirection: "row" }}>
                {k.form.results.slice(-5).map((r, i) => (
                  <View key={i} style={{ width: "20%", gap: space[1] }}>
                    <ResultSymbol r={r} m={m} />
                    <T v="caption" style={{ color: r === "L" ? m.muted : m.ink }}>{k.form.words[r]}</T>
                  </View>
                ))}
              </View>
            ) : <T v="caption" style={{ color: m.ink }}>{k.form.none}</T>}
          </BackSection>
          <BackSection title={k.awards.title} m={m}>
            {k.awards.items.length ? (
              <View style={{ flexDirection: "row", gap: space[3] }}>
                {k.awards.items.slice(0, 3).map((a) => (
                  <View key={a.key} style={{ flex: 1, gap: space[2] }}>
                    {a.medal}
                    <T v="caption" style={{ color: m.ink }}>{a.name}</T>
                  </View>
                ))}
              </View>
            ) : <T v="caption" style={{ color: m.ink }}>{k.awards.none}</T>}
          </BackSection>
          <View style={{ gap: space[2] }}>
            {k.facts.map((f) => (
              <View key={f.label} style={{ flexDirection: "row", alignItems: "baseline", gap: space[3] }}>
                <T v="caption" style={{ color: m.muted }}>{f.label}</T>
                <T v="label" style={{ flex: 1, color: m.ink, textAlign: "right" }}>{f.value}</T>
              </View>
            ))}
          </View>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center", gap: space[3] }}
          onLayout={(e) => { const v = e.nativeEvent.layout.height; setFoot((x) => (x === v ? x : v)); }}>
          <T v="caption" style={{ flex: 1, color: m.muted }}>{k.line}</T>
          <Logo variant="mark" size={20} color={m.pin} />
        </View>
      </View>
    </View>
  );
}

// ── Turning and tilting ──────────────────────────────────────────────────────────────────────────────────────────────
/** A drag tilts the card this far at most (degrees), a pointer on the web half as far. */
const TILT = 8;
const HOVER = 4;

/**
 * The card on the screen: both faces, turned by a tap or by `flipped` (the turn button), tilted by a drag. The label
 * follows the face that shows; the hidden face is hidden from screen readers. `pose` holds a moment still, for the kit
 * and the studio's shots.
 */
export function PlayerCardFlip({ width, finish, front, back, flipped, onFlip, label, pose, scrollable, style }: {
  width: number;
  finish: PlayerCardFinish;
  front: PlayerCardFrontContent;
  back: PlayerCardBackContent;
  flipped: boolean;
  onFlip?: () => void;
  /** One label per face. */
  label: { front: string; back: string };
  /** 0 front to 1 back, and a tilt in degrees [x, y]. */
  pose?: { turn?: number; tilt?: readonly [number, number] };
  /** On a screen that scrolls (font scale 1.3): a drag that starts sideways tilts, one that starts up or down scrolls. */
  scrollable?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const minH = Math.round(width * PLAYER_CARD_RATIO);
  const [needF, setNeedF] = useState(0);
  const [needB, setNeedB] = useState(0);
  const h = Math.max(minH, needF, needB);

  const p = useSharedValue(flipped ? 1 : 0);
  const rx = useSharedValue(0);
  const ry = useSharedValue(0);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);
  const press = useSharedValue(1);
  const dragging = useSharedValue(0);

  useEffect(() => {
    if (pose?.turn !== undefined) { p.value = pose.turn; return; }
    p.value = reduce
      ? withTiming(flipped ? 1 : 0, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.Never })
      : withTiming(flipped ? 1 : 0, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System });
  }, [flipped, reduce, pose?.turn, p]);
  useEffect(() => {
    if (!pose?.tilt || reduce) return;
    rx.value = pose.tilt[0];
    ry.value = pose.tilt[1];
  }, [pose?.tilt, reduce, rx, ry]);

  const perPoint = 20 / width;
  // The chain starts at `Gesture.Pan()` in one expression, so the worklets plugin turns every callback into a worklet and the
  // tilt runs on the UI thread (a chain that starts at a variable is skipped). The config follows, on the same gesture.
  const panBase = Gesture.Pan()
    .enabled(!reduce)
    .onBegin(() => { press.value = withTiming(0.98, { duration: dur.feedback, easing: ease, reduceMotion: ReduceMotion.System }); })
    .onStart(() => { dragging.value = 1; sx.value = rx.value; sy.value = ry.value; })
    .onUpdate((e) => {
      // Rubber-banded: the further it goes, the harder it gets, never past TILT.
      ry.value = TILT * Math.tanh((sy.value + e.translationX * perPoint) / TILT);
      rx.value = TILT * Math.tanh((sx.value - e.translationY * perPoint) / TILT);
    })
    .onEnd((e) => {
      ry.value = withSpring(0, spring(e.velocityX * perPoint));
      rx.value = withSpring(0, spring(-e.velocityY * perPoint));
    })
    .onFinalize(() => {
      dragging.value = 0;
      press.value = withTiming(1, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System });
    });
  const pan = scrollable ? panBase.activeOffsetX([-8, 8]).failOffsetY([-10, 10]) : panBase.minDistance(6);
  const tap = Gesture.Tap().maxDistance(8).onEnd((_e, ok) => { if (ok && onFlip) runOnJS(onFlip)(); });
  const hover = Gesture.Hover()
    .enabled(!reduce)
    .onUpdate((e) => {
      if (dragging.value) return;
      ry.value = withSpring(HOVER * 2 * (e.x / width - 0.5), spring(0));
      rx.value = withSpring(-HOVER * 2 * (e.y / h - 0.5), spring(0));
    })
    .onEnd(() => {
      if (dragging.value) return;
      ry.value = withSpring(0, spring(0));
      rx.value = withSpring(0, spring(0));
    });
  const gesture = Gesture.Simultaneous(hover, Gesture.Race(pan, tap));

  // Each face turns on its own, its back hidden; the opacity step at 90° keeps the hidden face out where that fails.
  const face = (side: 0 | 1) => () => {
    "worklet";
    const t = p.value;
    if (reduce) return { opacity: side ? t : 1 - t, transform: [{ scale: press.value }] };
    const lift = 1 + 0.04 * Math.sin(Math.PI * t);
    return {
      opacity: (side ? t >= 0.5 : t < 0.5) ? 1 : 0,
      transform: [
        { perspective: 1200 },
        { scale: press.value * lift },
        { rotateX: `${rx.value}deg` },
        { rotateY: `${ry.value + t * 180 - side * 180}deg` },
      ],
    };
  };
  const frontStyle = useAnimatedStyle(face(0));
  const backStyle = useAnimatedStyle(face(1));

  const box: ViewStyle = { position: "absolute", top: 0, left: 0, width, height: h, borderRadius: R, backfaceVisibility: "hidden", boxShadow: elevation.floodlight["3"] };
  const clip: ViewStyle = { width, height: h, borderRadius: R, overflow: "hidden" };
  const hiddenProps = (hidden: boolean) => ({ "aria-hidden": hidden, accessibilityElementsHidden: hidden, importantForAccessibility: hidden ? ("no-hide-descendants" as const) : ("auto" as const) });
  return (
    <GestureDetector gesture={gesture}>
      <Animated.View accessible accessibilityRole="image" accessibilityLabel={flipped ? label.back : label.front}
        style={[{ width, height: h }, style]}>
        <Animated.View style={[box, frontStyle]} {...hiddenProps(flipped)}>
          <View style={clip}>
            <PlayerCardFront width={width} height={h} onNeed={setNeedF} finish={finish} content={front} />
          </View>
        </Animated.View>
        <Animated.View style={[box, backStyle]} {...hiddenProps(!flipped)}>
          <View style={clip}>
            <PlayerCardBack width={width} height={h} onNeed={setNeedB} finish={finish} content={back} />
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

// ── The turn button and the loading card ───────────────────────────────────────────────────────────────────────────
/** Turn: an arrow coming round, drawn by the icon rules (24 grid, stroke 1.75, round caps). It turns with the card. */
function TurnGlyph({ color }: { color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24" {...svgA11y()}>
      <Path d="M19.5 12A7.5 7.5 0 1 1 17.3 6.7" fill="none" stroke={color} strokeWidth={ICON_STROKE} strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M18 3.2V7.2H14" fill="none" stroke={color} strokeWidth={ICON_STROKE} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

/** The one way to turn the card without touching it: a 44 pt button, its label the side it shows next. */
export function PlayerCardTurnButton({ flipped, onPress, label }: { flipped: boolean; onPress: () => void; label: string }) {
  const reduce = useReducedMotion();
  const turn = useSharedValue(flipped ? 1 : 0);
  useEffect(() => {
    turn.value = reduce ? (flipped ? 1 : 0) : withTiming(flipped ? 1 : 0, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System });
  }, [flipped, reduce, turn]);
  const a = useAnimatedStyle(() => ({ transform: [{ perspective: 400 }, { rotateY: `${turn.value * 180}deg` }] }));
  return (
    <Press onPress={onPress} accessibilityLabel={label}
      style={{ width: layout.tapTargetMin, height: layout.tapTargetMin, borderRadius: radius.pill, backgroundColor: c.action.secondary.bg, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={a}><TurnGlyph color={c.text.primary} /></Animated.View>
    </Press>
  );
}

/** Loading: the card's shape and its parts, breathing; as tall as a loaded card with its back's three awards. */
export function PlayerCardSkeleton({ width }: { width: number }) {
  const h = Math.round(width * 1.46);
  return (
    <View style={{ width, height: h, borderRadius: R, backgroundColor: c.surface.base, padding: PAD, justifyContent: "space-between" }}>
      <View style={{ gap: space[2] }}>
        <Skeleton width={72} height={48} radius={radius.xs} />
        <Skeleton width={104} height={16} radius={radius.xs} />
      </View>
      <View style={{ gap: stack.group }}>
        <View style={{ gap: space[2] }}>
          <Skeleton width="56%" height={36} radius={radius.xs} />
          <Skeleton width="72%" height={36} radius={radius.xs} />
          <Skeleton width="44%" height={14} radius={radius.xs} style={{ marginTop: space[1] }} />
        </View>
        <View style={{ flexDirection: "row", gap: space[3] }}>
          {[0, 1, 2].map((i) => (
            <View key={i} style={{ flex: 1, gap: space[1.5] }}>
              <Skeleton width={44} height={24} radius={radius.xs} />
              <Skeleton width={60} height={14} radius={radius.xs} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}
