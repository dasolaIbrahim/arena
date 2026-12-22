// DayLanes: the owner's arenas as columns, the hours down the side, a block per booking and a Signal "now" line that
// moves with the clock (M04, M06). The phone twin of ui-web's ArenaLanes, sized for a thumb: 44 pt blocks, one tap
// opens a booking, a long press offers quick actions, and a late block carries its own "Release?".
import { useEffect } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import type { BookingSource } from "@arena/api";
import { StatusSymbol, svgA11y } from "@arena/brand/native";
import { en } from "@arena/copy";
import { hour, lagosHHMM } from "@arena/format";
import type { IconName } from "@arena/icons";
import { c, dur, ease, radius, space, type } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { useNow } from "./now";

export type LaneStatus = "live" | "confirmed" | "checkin" | "late" | "completed" | "blocked";
export interface LaneBlock {
  id: string;
  arenaId: string;
  start: string;
  end: string;
  source: BookingSource | "blocked";
  /** The player's name, or what the block is for. */
  label: string;
  /** "Paid", "₦12,500", "Will sync"… one short line. */
  meta?: string;
  status: LaneStatus;
}

export const LANE_TIME_COL = 52;
const HEAD = 32;
const LINE = type.caption.lineHeight ?? 20;

const mins = (iso: string) => {
  const [h = 0, m = 0] = lagosHHMM(iso).split(":").map(Number);
  return h * 60 + m;
};

function Stripes({ id }: { id: string }) {
  return (
    <Svg style={StyleSheet.absoluteFill} {...svgA11y()}>
      <Defs>
        <Pattern id={id} width={8} height={8} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <Rect width={8} height={8} fill={c.surface.base} />
          <Rect width={4} height={8} fill={c.surface.sunken} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

const STATUS_ICON: Partial<Record<LaneStatus, IconName>> = { late: "alert", completed: "check", blocked: "minus" };
/** Every status is a symbol and a word, never colour alone. */
function Glyph({ status }: { status: LaneStatus }) {
  if (status === "live") return <StatusSymbol status="live" size={12} pulse />;
  if (status === "confirmed") return <StatusSymbol status="booked" size={12} />;
  if (status === "checkin") return <StatusSymbol status="available" size={12} />;
  const name = STATUS_ICON[status] ?? "check";
  return <Icon name={name} size={16} color={status === "late" ? c.feedback.warning : c.text.secondary} />;
}

const BG: Record<LaneStatus, string> = {
  live: c.status.live.bg, confirmed: c.surface.raised, checkin: c.surface.raised, late: c.status.full.bg, completed: c.surface.base, blocked: c.surface.base,
};

/** "Seun Bakare" → "Seun B." when three lanes share the width; the detail screen has the whole name. */
const shortName = (name: string) => { const parts = name.trim().split(/\s+/); return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1]![0]}.` : name; };

function Block({ b, top, height, short, compact, onPress, onLongPress, onRelease }: { b: LaneBlock; top: number; height: number; short: boolean; compact: boolean; onPress?: () => void; onLongPress?: () => void; onRelease?: () => void }) {
  const lines = compact ? 1 : Math.floor((height - space[3]) / LINE);
  const word = en.merchant.lanes.status[b.status];
  const quiet = b.status === "completed" || b.status === "blocked";
  const late = b.status === "late";
  const a11y = [b.label, b.meta, word, hour(lagosHHMM(b.start))].filter(Boolean).join(", ");
  // The block's press fills it from behind; the words don't take touches; "Release?" is a sibling, never a nested button.
  return (
    <View style={{ position: "absolute", left: 2, right: 2, top, height, borderRadius: radius.sm, overflow: "hidden" }}>
      <Press onPress={onPress} onLongPress={onLongPress} delayLongPress={400} disabled={!onPress && !onLongPress} accessibilityLabel={a11y} style={[StyleSheet.absoluteFill, { backgroundColor: BG[b.status] }]}>
        {b.status === "blocked" && <Stripes id={`lane${b.id}`} />}
      </Press>
      <View pointerEvents="none" style={{ paddingHorizontal: space[2], paddingVertical: space[1.5] }}>
        <Row style={{ gap: space[1] }}>
          {b.source === "offline" && <Icon name="phone" size={16} color={quiet ? c.text.secondary : c.text.primary} />}
          <T v="label" tone={quiet ? "secondary" : "primary"} numberOfLines={1} style={{ flex: 1 }}>{short && b.status !== "blocked" ? shortName(b.label) : b.label}</T>
        </Row>
        {lines >= 3 && !late && b.meta && <T v="caption" tone="secondary" numberOfLines={1}>{b.meta}</T>}
        {lines >= 2 && (
          <Row style={{ gap: space[1.5] }}>
            <Glyph status={b.status} />
            <T v="caption" tone={late ? "warning" : b.status === "live" ? "live" : "secondary"} numberOfLines={1} style={{ flex: 1 }}>{word}</T>
          </Row>
        )}
      </View>
      {late && onRelease && lines >= 3 && (
        <Press onPress={onRelease} accessibilityLabel={en.merchant.lanes.release} hitSlop={8} style={{ position: "absolute", left: space[2], right: space[2], bottom: space[1.5], height: LINE, justifyContent: "center" }}>
          <T v="label" tone="warning" numberOfLines={1}>{en.merchant.lanes.release}</T>
        </Press>
      )}
    </View>
  );
}

/** The Signal line at the current minute. One shared "now", animated on transform only. */
function NowMark({ y, dot }: { y: number; dot?: boolean }) {
  const t = useSharedValue(y);
  useEffect(() => { t.value = withTiming(y, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System }); }, [y, t]);
  const a = useAnimatedStyle(() => ({ transform: [{ translateY: t.value }] }));
  return (
    <Animated.View accessibilityRole="image" pointerEvents="none" accessibilityLabel={en.book.now} style={[{ position: "absolute", left: 0, right: 0, top: -1, height: 2, backgroundColor: c.status.live.dot }, a]}>
      {dot && <View style={{ position: "absolute", left: 0, top: -3, width: 8, height: 8, borderRadius: 4, backgroundColor: c.status.live.dot }} />}
    </Animated.View>
  );
}

/**
 * `from`/`till` are whole hours on the Lagos clock. Lanes share the width up to three arenas; more scroll sideways.
 * `hourHeight` 80 shows name, payment and status in an hour block; `compact` (mini lanes in a sheet) shows the name alone.
 */
export function DayLanes({ arenas, blocks, from = 6, till = 23, now, hourHeight = 80, compact = false, onPress, onLongPress, onRelease, label }: {
  arenas: ReadonlyArray<{ id: string; name: string }>;
  blocks: ReadonlyArray<LaneBlock>;
  from?: number;
  till?: number;
  /** Pin the clock (ms) for screenshots; otherwise it ticks every 30 s. */
  now?: number;
  hourHeight?: number;
  /** Names only (the mini lanes in a sheet). */
  compact?: boolean;
  onPress?: (b: LaneBlock) => void;
  onLongPress?: (b: LaneBlock) => void;
  onRelease?: (b: LaneBlock) => void;
  label: string;
}) {
  const t = useNow(30_000, now);
  const hours = Array.from({ length: Math.max(0, till - from) }, (_, i) => from + i);
  const bodyH = hours.length * hourHeight;
  const y = (m: number) => ((m - from * 60) / 60) * hourHeight;
  const nowM = mins(new Date(t).toISOString());
  const showNow = nowM >= from * 60 && nowM <= till * 60;
  const many = arenas.length > 3;
  const laneW = many ? 112 : undefined;
  return (
    <View accessibilityRole="summary" accessibilityLabel={label} style={{ flexDirection: "row", alignItems: "flex-start" }}>
      {/* The hours, centred on their lines; the now dot sits in this gutter. */}
      <View style={{ width: LANE_TIME_COL, paddingTop: HEAD }}>
        <View style={{ height: bodyH }}>
          {hours.map((h) => (
            <T key={h} v="caption" tone="secondary" style={{ position: "absolute", right: space[2], top: y(h * 60) - LINE / 2, fontVariant: ["tabular-nums"] }}>{hour(`${h}:00`)}</T>
          ))}
          {showNow && <NowMark y={y(nowM)} dot />}
        </View>
      </View>
      <ScrollView horizontal scrollEnabled={many} showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        <View style={{ flex: 1 }}>
          <Row style={{ height: HEAD, alignItems: "flex-start" }}>
            {arenas.map((a) => (
              <View key={a.id} style={{ flex: laneW ? undefined : 1, width: laneW, paddingHorizontal: space[2] }}>
                <T v="label" numberOfLines={1}>{a.name}</T>
              </View>
            ))}
          </Row>
          <View style={{ height: bodyH }}>
            {hours.map((h) => <View key={h} pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: y(h * 60), height: 1, backgroundColor: c.line.divider }} />)}
            <Row style={{ height: bodyH, alignItems: "stretch" }}>
              {arenas.map((a, i) => (
                <View key={a.id} style={{ flex: laneW ? undefined : 1, width: laneW, borderLeftWidth: i ? 1 : 0, borderLeftColor: c.line.divider }}>
                  {blocks.filter((b) => b.arenaId === a.id).map((b) => {
                    const s = Math.max(mins(b.start), from * 60);
                    const e = Math.min(mins(b.end), till * 60);
                    if (e <= s) return null;
                    return <Block key={b.id} b={b} top={y(s) + 1} height={y(e) - y(s) - 2} short={arenas.length > 1} compact={compact} onPress={onPress && (() => onPress(b))} onLongPress={onLongPress && (() => onLongPress(b))} onRelease={onRelease && (() => onRelease(b))} />;
                  })}
                </View>
              ))}
            </Row>
            {showNow && <NowMark y={y(nowM)} />}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const TRACK = 20;
const ROW_GAP = space[2];
const NAME_W = 64;
const NOW_DOT = 8;

/**
 * DayRibbon: the whole day at a glance, for the folded calendar on merchant Today (owner, 22 Dec 2026, 13:14: "make
 * the calender a beautifully designed accordion"; 13:39: "use a better layout for the clapsed state"). A small
 * timeline, as in Apple Calendar: one row per arena with its name inline at the left, a track across the open hours,
 * a Mint block per booking and a thin bar for a held hour, faint lines at noon and 6 pm labelled above, the hours gone
 * dimmed, and one Signal now line with a dot at its head, down through the tracks and never through the names. One
 * tone for every booking: status is never colour alone, so it waits in DayLanes (opened by the fold around this),
 * where each block has its symbol and word.
 */
export function DayRibbon({ arenas, blocks, from = 6, till = 23, now, label }: {
  arenas: ReadonlyArray<{ id: string; name: string }>;
  blocks: ReadonlyArray<LaneBlock>;
  from?: number;
  till?: number;
  now?: number;
  label: string;
}) {
  const t = useNow(30_000, now);
  const span = Math.max(1, (till - from) * 60);
  const at = (m: number) => Math.min(100, Math.max(0, ((m - from * 60) / span) * 100));
  const nowM = mins(new Date(t).toISOString());
  const showNow = nowM >= from * 60 && nowM <= till * 60;
  const named = arenas.length > 1;
  // Noon and the evening rush: two marks read the day without crowding a phone's width.
  const marks = [12, 18].filter((h) => h > from && h < till);
  const axis = type.caption.lineHeight ?? 20;
  return (
    <View accessibilityRole="summary" accessible accessibilityLabel={label}>
      <Row style={{ alignItems: "flex-start", gap: named ? space[3] : 0 }}>
        {named && (
          <View style={{ width: NAME_W, paddingTop: axis + space[2], gap: ROW_GAP }}>
            {arenas.map((a) => (
              <View key={a.id} style={{ height: TRACK, justifyContent: "center" }}>
                <T v="caption" tone="secondary" numberOfLines={1}>{a.name}</T>
              </View>
            ))}
          </View>
        )}
        <View style={{ flex: 1 }}>
          <View style={{ height: axis, marginBottom: space[2] }}>
            {marks.map((h) => (
              <T key={h} v="caption" tone="tertiary" style={{ position: "absolute", top: 0, left: `${at(h * 60)}%`, width: 56, marginLeft: -28, textAlign: "center", fontVariant: ["tabular-nums"] }}>{hour(`${h}:00`)}</T>
            ))}
          </View>
          <View style={{ gap: ROW_GAP }}>
            {arenas.map((a) => (
              <View key={a.id} style={{ height: TRACK, borderRadius: radius.xs, backgroundColor: c.surface.sunken, overflow: "hidden" }}>
                {marks.map((h) => <View key={h} style={{ position: "absolute", top: 0, bottom: 0, left: `${at(h * 60)}%`, width: 1, backgroundColor: c.line.divider }} />)}
                {blocks.filter((b) => b.arenaId === a.id).map((b) => {
                  const s = at(mins(b.start));
                  const e = at(mins(b.end));
                  if (e <= s) return null;
                  const held = b.status === "blocked";
                  // A hairline either side, so back-to-back games read as games, not one bar.
                  return <View key={b.id} style={{ position: "absolute", top: held ? TRACK / 2 - 2 : 0, height: held ? 4 : TRACK, left: `${s}%`, width: `${e - s}%`, borderLeftWidth: 1, borderRightWidth: 1, borderColor: c.surface.sunken, borderRadius: held ? 2 : radius.xs / 2, backgroundColor: held ? c.line.strong : c.status.booked.dot }} />;
                })}
                {/* The hours gone sink back, so the day reads as moving left to right. */}
                {showNow && <View style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: `${at(nowM)}%`, backgroundColor: c.surface.sunken, opacity: 0.55 }} />}
              </View>
            ))}
          </View>
          {showNow && (
            <View pointerEvents="none" style={{ position: "absolute", top: axis + space[2] - NOW_DOT, bottom: -space[1], left: `${at(nowM)}%`, width: NOW_DOT, marginLeft: -NOW_DOT / 2, alignItems: "center" }}>
              <View style={{ width: NOW_DOT, height: NOW_DOT, borderRadius: NOW_DOT / 2, backgroundColor: c.status.live.dot }} />
              <View style={{ flex: 1, width: 2, borderRadius: 1, backgroundColor: c.status.live.dot }} />
            </View>
          )}
        </View>
      </Row>
    </View>
  );
}
