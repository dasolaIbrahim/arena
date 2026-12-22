import { useState } from "react";
import { ScrollView, View } from "react-native";
import { Image } from "expo-image";
import Svg, { Path } from "react-native-svg";
import { svgA11y, type Status } from "@arena/brand/native";
import Animated, { useAnimatedStyle, withTiming } from "react-native-reanimated";
import type { Sport } from "@arena/api";
import { en } from "@arena/copy";
import { SPORT_ICON } from "@arena/icons";
import { c, dur, ease, radius, space, stack } from "./theme";
import { Divider, Icon, Press, Row, T } from "./primitives";
import { Avatar, SegmentedControl } from "./controls";
import { StatusBadge } from "./feedback";
import { photoUri } from "./arena";
import { buzz } from "./now";

export type TournamentStatus = keyof typeof en.tournament.status;

// A card's one badge: the brand status that matches, with the tournament's own short word.
const BADGE: Record<TournamentStatus, Status> = { open: "available", few: "available", full: "full", ongoing: "live", finished: "closed", cancelled: "closed" };

/**
 * A tournament in a list, top to bottom (owner, 22 Dec 2026): the sport icon, the name and one badge; the arena's photo,
 * edge to edge; then the dates, the fee and how full it is.
 */
export function TournamentCard({ name, sport, dates, fee, taken, total, status, photo, onOpen }: { name: string; sport: Sport; dates: string; fee: string; taken: number; total: number; status: TournamentStatus; photo?: { uri: string; alt?: string; thumbhash?: string }; onOpen?: () => void }) {
  const few = status === "few";
  const spots = en.tournament.spotsLeft(total - taken, total);
  // Spots only matter while a tournament can still take teams (QA 22 Dec 2026).
  const over = status === "finished" || status === "cancelled";
  const fill = useAnimatedStyle(() => ({ transform: [{ scaleX: withTiming(Math.min(1, taken / total), { duration: dur.enter, easing: ease }) }] }), [taken, total]);
  return (
    <Press onPress={onOpen} disabled={!onOpen} accessibilityRole="button" accessibilityLabel={[name, en.tournament.badge[status], dates, fee, over ? null : spots].filter(Boolean).join(", ")} style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}>
      {/* The badge sits under the name, so a long name keeps the width and never cuts off. */}
      <Row style={{ gap: space[4], alignItems: "flex-start", paddingHorizontal: space[5], paddingTop: space[5], paddingBottom: space[4] }}>
        <View style={{ width: 40, height: 40, borderRadius: radius.sm, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
          <Icon name={SPORT_ICON[sport]} size={24} />
        </View>
        <View style={{ flex: 1, gap: space[2], alignItems: "flex-start" }}>
          <T v="titleM" numberOfLines={2}>{name}</T>
          <StatusBadge status={BADGE[status]} size="pill" pulse={status === "ongoing"}>{en.tournament.badge[status]}</StatusBadge>
        </View>
      </Row>
      <View style={{ aspectRatio: 16 / 9, backgroundColor: c.surface.raised }}>
        {photo && <Image source={photo.uri} accessibilityLabel={photo.alt} style={{ flex: 1 }} contentFit="cover" transition={dur.change} placeholder={photo.thumbhash ? { thumbhash: photo.thumbhash } : undefined} />}
      </View>
      <View style={{ padding: space[5], gap: space[5] }}>
        <View style={{ gap: stack.pair }}>
          <T v="body" tone="secondary">{dates}</T>
          <T v="bodyStrong">{fee}</T>
        </View>
        {!over && (
          <View style={{ gap: space[3] }}>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: c.surface.raised, overflow: "hidden" }}>
              <Animated.View style={[{ height: 4, width: "100%", backgroundColor: few ? c.feedback.warning : c.text.primary, transformOrigin: "left" }, fill]} />
            </View>
            <T v="caption" tone={few ? "warning" : "secondary"}>{spots}</T>
          </View>
        )}
      </View>
    </Press>
  );
}

export interface Match { id: string; a: { name: string; score?: number }; b: { name: string; score?: number }; live?: boolean; winner?: "a" | "b" }
export interface Round { name: string; matches: ReadonlyArray<Match> }

/** Rounds side by side; swipe across. Your team in full white, the winner's score bold, a live dot on games in play. */
export function Bracket({ rounds, yourTeam, label }: { rounds: ReadonlyArray<Round>; yourTeam?: string; label: string }) {
  const side = (m: Match, k: "a" | "b") => {
    const t = m[k];
    const won = m.winner === k;
    return (
      <Row key={k} style={{ justifyContent: "space-between", gap: space[3], paddingVertical: space[3] }}>
        <T v={t.name === yourTeam ? "bodyStrong" : "body"} tone={m.winner && !won ? "secondary" : "primary"} numberOfLines={1} style={{ flex: 1 }}>{t.name}</T>
        <T v={won ? "bodyStrong" : "body"} tone={m.winner && !won ? "secondary" : "primary"} style={{ fontVariant: ["tabular-nums"] }}>{t.score ?? ""}</T>
      </Row>
    );
  };
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} accessibilityLabel={label} contentContainerStyle={{ gap: space[5] }}>
      {rounds.map((r) => (
        <View key={r.name} style={{ width: 220, gap: space[4] }}>
          {/* The round's name sits on one line across the columns; the games spread out under it to meet the next round. */}
          <T v="label" tone="secondary">{r.name}</T>
          <View style={{ flex: 1, gap: space[4], justifyContent: "space-around" }}>
            {r.matches.map((m) => (
              <View key={m.id} style={{ paddingHorizontal: space[4], paddingVertical: space[1], borderRadius: radius.md, backgroundColor: c.surface.base }}>
                {m.live && <View style={{ position: "absolute", top: space[4], right: -space[1], width: 8, height: 8, borderRadius: 4, backgroundColor: c.status.live.dot }} />}
                {side(m, "a")}
                <Divider />
                {side(m, "b")}
              </View>
            ))}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

export interface StandingRow { pos: number; team: string; p: number; w: number; d: number; l: number; gd: number; pts: number }

/** The table: position, team, P W D L, goal difference, points. Your team sits on the selected tone. */
export function StandingsTable({ rows, yourTeam, label, onPress }: { rows: ReadonlyArray<StandingRow>; yourTeam?: string; label: string; onPress?: (team: string) => void }) {
  const h = en.tournament.standings;
  const nums = ["p", "w", "d", "l"] as const;
  // The team name gets the room; the stats sit at label size, tabular, so a 390 pt screen fits every column.
  const cell = { width: 24, textAlign: "right" as const, fontVariant: ["tabular-nums" as const] };
  return (
    <View accessibilityLabel={label}>
      <Row style={{ paddingHorizontal: space[2], paddingBottom: space[3] }}>
        <T v="label" tone="secondary" style={{ width: 32 }}>{h.pos}</T>
        <T v="label" tone="secondary" style={{ flex: 1 }}>{h.team}</T>
        {nums.map((k) => <T key={k} v="label" tone="secondary" style={cell}>{h[k]}</T>)}
        <T v="label" tone="secondary" style={{ ...cell, width: 32 }}>{h.gd}</T>
        <T v="label" tone="secondary" style={{ ...cell, width: 32 }}>{h.pts}</T>
      </Row>
      {rows.map((r) => {
        const yours = r.team === yourTeam;
        const a11y = yours ? `${en.tournament.you}, ${r.team}` : r.team;
        const line = { minHeight: 56, flexDirection: "row" as const, alignItems: "center" as const, paddingHorizontal: space[2], borderRadius: radius.sm, backgroundColor: yours ? c.surface.selected : "transparent", borderTopWidth: yours ? 0 : 1, borderTopColor: c.line.divider };
        const cells = (
          <>
            <T v="body" tone="secondary" style={{ width: 32 }}>{r.pos}</T>
            <T v={yours ? "bodyStrong" : "body"} numberOfLines={1} style={{ flex: 1 }}>{r.team}</T>
            {nums.map((k) => <T key={k} v="label" tone="secondary" style={cell}>{r[k]}</T>)}
            <T v="label" tone="secondary" style={{ ...cell, width: 32 }}>{r.gd > 0 ? `+${r.gd}` : r.gd}</T>
            <T v="bodyStrong" style={{ ...cell, width: 32 }}>{r.pts}</T>
          </>
        );
        return onPress ? (
          <Press key={r.team} onPress={() => onPress(r.team)} accessibilityLabel={a11y} style={line}>{cells}</Press>
        ) : (
          <View key={r.team} accessibilityLabel={a11y} style={line}>{cells}</View>
        );
      })}
    </View>
  );
}

/** The last results, newest last: a win is a lit Signal dot, a draw a stone dot, a loss an empty ring. */
export function FormDots({ form, label, size = 8 }: { form: ReadonlyArray<"W" | "D" | "L">; label: string; size?: number }) {
  return (
    <Row accessibilityLabel={label} style={{ gap: space[1] }}>
      {form.map((f, i) => (
        <View key={i} style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: f === "W" ? c.status.live.dot : f === "D" ? c.text.tertiary : "transparent", borderWidth: f === "L" ? 1.5 : 0, borderColor: c.line.strong }} />
      ))}
    </Row>
  );
}

export interface FeedMedia { kind: "photo" | "video"; url: string; alt: string; poster?: string }

/** A post in the live feed: who and where, the photo or video (never autoplays on cellular), caption, like and share. */
export function FeedPost({ user, arena, time, media, caption, likes, onShare, onPlay }: { user: { name: string; avatarUrl?: string }; arena: string; time: string; media: FeedMedia; caption: string; likes: number; onShare?: () => void; onPlay?: () => void }) {
  const [liked, setLiked] = useState(false);
  return (
    <View style={{ gap: space[4] }}>
      <Row style={{ gap: space[3] }}>
        <Avatar name={user.name} src={user.avatarUrl ? photoUri(user.avatarUrl) : undefined} size={40} />
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="bodyStrong">{user.name}</T>
          <T v="caption" tone="secondary">{arena} · {time}</T>
        </View>
      </Row>
      <View style={{ aspectRatio: 4 / 5, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base }}>
        <Image source={photoUri(media.kind === "photo" ? media.url : media.poster ?? media.url)} accessibilityLabel={media.alt} style={{ flex: 1 }} contentFit="cover" transition={dur.change} />
        {media.kind === "video" && (
          <Press onPress={onPlay} accessibilityLabel={en.feed.play} style={{ position: "absolute", alignSelf: "center", top: "50%", marginTop: -28, width: 56, height: 56, borderRadius: 28, backgroundColor: c.surface.scrim, alignItems: "center", justifyContent: "center" }}>
            <Svg width={24} height={24} viewBox="0 0 24 24" {...svgA11y()}><Path d="M8 5.5v13l10.5-6.5z" fill={c.text.primary} /></Svg>
          </Press>
        )}
      </View>
      <T v="body">{caption}</T>
      <Row style={{ gap: space[1] }}>
        <Press onPress={() => { buzz("light"); setLiked((v) => !v); }} accessibilityLabel={liked ? en.feed.liked : en.feed.like} accessibilityState={{ selected: liked }} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
          <Icon name="heart" size={24} color={liked ? c.status.live.fg : c.text.primary} />
        </Press>
        <T v="label" tone="secondary" style={{ flex: 1 }}>{en.feed.likes(likes + (liked ? 1 : 0))}</T>
        {onShare && (
          <Press onPress={onShare} accessibilityLabel={en.feed.share} style={{ width: 44, height: 44, alignItems: "center", justifyContent: "center" }}>
            <Icon name="share" size={24} />
          </Press>
        )}
      </Row>
    </View>
  );
}

/** Merchant mode's pill in the header: which arena you're running; tap to switch. */
export function ModePill({ arena, onPress }: { arena: string; onPress?: () => void }) {
  return (
    // A 44 touch box around the 36 pill, without moving the header (QA 22 Dec 2026).
    <Press onPress={onPress} accessibilityLabel={`${en.mode.pill(arena)}. ${en.mode.switchArena}`}
      style={{ height: 44, marginVertical: -4, justifyContent: "center", alignSelf: "flex-start" }}>
      <View style={{ height: 36, paddingLeft: space[4], paddingRight: space[3], borderRadius: radius.pill, flexDirection: "row", alignItems: "center", gap: space[2], backgroundColor: c.surface.selected }}>
        <T v="label" style={{ color: c.merchant.chromeText }}>{en.mode.pill(arena)}</T>
        <Icon name="down" size={16} color={c.merchant.chromeText} />
      </View>
    </Press>
  );
}

export function ModeSwitch({ mode, onChange }: { mode: "player" | "merchant"; onChange: (m: "player" | "merchant") => void }) {
  return <SegmentedControl label={en.mode.label} value={mode} onChange={onChange} options={[{ value: "player", label: en.mode.player }, { value: "merchant", label: en.mode.merchant }]} />;
}
