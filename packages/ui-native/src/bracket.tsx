// The bracket as a tree, after the owner's two posters (22 Dec 2026, about 13:50, "tournament bracket reference for arena
// tournaments": WNBA Playoffs '24 and the Davis Cup Final 8). Rounds read left to right; an elbow joins each pair of games
// to the game their winners meet in; each round's name steps down with its column; the trophy stands under the final.
// Given a width, it fits it (13:41: "this expanded view is supposed to show the entire thing at a glance"): no sideways
// scroll at any size. Sixteen teams and up split into sections of three rounds, stacked, with the last rounds under them.
// A league's matchdays read as a results list instead (ResultsList).
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { StatusSymbol, svgA11y } from "@arena/brand/native";
import { en } from "@arena/copy";
import { c, radius, space, type } from "./theme";
import { Icon, Row, T } from "./primitives";
import type { Match, Round } from "./community";
import { TeamAvatarBlank, TeamFace } from "./teams";

const F = en.tournaments.full;
const LINE = type.caption.lineHeight ?? 20;
const GAP_X = space[3]; // between columns: the elbows' room
const GAP_Y = { fit: space[6], row: space[4] }; // between the first round's games: roomier when it fits the screen
const PAD_X = space[2];
const PAD_Y = space[2];
const SCORE_W = space[4];
const FACE = 24; // a team's avatar, at the smallest size the app draws
const TITLE = LINE + space[2]; // a round's name and the space under it
const CHAMP_GAP = space[5];
const CHAMP_H = 24 + space[2] + LINE + space[0.5] + LINE * 2;
// Sora at 14, semibold, about this wide a letter (measured: "Banana Island Pair" is 130 px): it only decides one line
// of name or two.
const CHAR_W = 7.3;
// Games still waiting on earlier ones ("Winner SF1", "To be decided") sit back.
const WAITING = new RegExp(`^(Winner|Loser) |^TBD$|^${F.toDecide}$`);

type Tone = "base" | "raised";

/** One line of name or two: two when the longest name won't fit one, wrapped at the word. */
function linesFor(rounds: ReadonlyArray<Round>, colW: number): 1 | 2 {
  const room = colW - PAD_X * 2 - SCORE_W - space[1] - FACE - space[1];
  const names = rounds.flatMap((r) => r.matches.flatMap((m) => [m.a.name, m.b.name]));
  return names.some((n) => n.length * CHAR_W > room) ? 2 : 1;
}

const spoken = (m: Match) =>
  [`${m.a.name}${m.a.score !== undefined ? ` ${m.a.score}` : ""}`, `${m.b.name}${m.b.score !== undefined ? ` ${m.b.score}` : ""}`, m.live ? en.tournament.badge.ongoing : null].filter(Boolean).join(", ");

// What a card sits on: a sheet (base) under raised cards, the page (canvas) under base ones. The Live notch takes it.
const GROUND: Record<Tone, string> = { raised: c.surface.base, base: c.surface.canvas };

function Game({ m, left, top, w, lines, yourTeam, tone }: { m: Match; left: number; top: number; w: number; lines: 1 | 2; yourTeam?: string; tone: Tone }) {
  const rowH = lines * LINE + PAD_Y * 2;
  const yours = !!yourTeam && (m.a.name === yourTeam || m.b.name === yourTeam);
  const side = (k: "a" | "b") => {
    const t = m[k];
    const won = m.winner === k;
    const lost = !!m.winner && !won;
    return (
      <Row style={{ height: rowH, paddingHorizontal: PAD_X, gap: space[1] }}>
        {WAITING.test(t.name) ? <TeamAvatarBlank size={FACE} /> : <TeamFace name={t.name} size={FACE} />}
        <T v={won || t.name === yourTeam ? "label" : "caption"} tone={WAITING.test(t.name) ? "tertiary" : lost ? "secondary" : "primary"} numberOfLines={lines} style={{ flex: 1 }}>{t.name}</T>
        <T v={won ? "label" : "caption"} tone={lost ? "secondary" : "primary"} style={{ minWidth: SCORE_W, textAlign: "right", fontVariant: ["tabular-nums"] }}>{t.score ?? ""}</T>
      </Row>
    );
  };
  return (
    <View accessibilityRole="summary" accessible accessibilityLabel={spoken(m)} style={{ position: "absolute", left, top, width: w, height: rowH * 2 + 1, borderRadius: radius.sm, borderCurve: "continuous", backgroundColor: c.surface[tone] }}>
      {yours && <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, borderRadius: radius.sm, backgroundColor: c.surface.selected }} />}
      {side("a")}
      <View style={{ height: 1, marginHorizontal: PAD_X, backgroundColor: c.line.divider }} />
      {side("b")}
      {/* Live is a notch in the card's top edge, cut in the ground's tone like a legend: the symbol and the word, never
          the colour alone, and clear of the names under it. */}
      {m.live && (
        <Row pointerEvents="none" style={{ position: "absolute", top: -LINE / 2, right: PAD_X, height: LINE, gap: space[1], paddingHorizontal: space[1.5], borderRadius: radius.pill, backgroundColor: GROUND[tone] }}>
          <StatusSymbol status="live" size={12} pulse />
          <T v="label" tone="live">{en.tournament.badge.ongoing}</T>
        </Row>
      )}
    </View>
  );
}

/** One tree: its own width (columns × colW), its height from the first round. */
function Tree({ rounds, colW, lines, yourTeam, tone, final, gapY }: { rounds: ReadonlyArray<Round>; colW: number; lines: 1 | 2; yourTeam?: string; tone: Tone; final?: boolean; gapY: number }) {
  const m = rounds.length;
  const h = (lines * LINE + PAD_Y * 2) * 2 + 1;
  const k0 = Math.max(1, rounds[0]?.matches.length ?? 1);
  const H = k0 * (h + gapY);
  const band = TITLE - gapY / 2; // so the first round's name sits at the very top
  const x = (i: number) => i * (colW + GAP_X);
  const cy = (i: number, j: number) => band + (H / Math.max(1, rounds[i]!.matches.length)) * (j + 0.5);
  const W = m * colW + (m - 1) * GAP_X;
  const last = rounds[m - 1];
  const champ = final && last?.matches.length === 1 ? last.matches[0] : undefined;
  const champTop = champ ? cy(m - 1, 0) + h / 2 + CHAMP_GAP : 0;
  const total = Math.max(band + H, champ ? champTop + CHAMP_H : 0);
  const winner = champ?.winner ? champ[champ.winner].name : undefined;

  const elbows: string[] = [];
  for (let i = 0; i < m - 1; i++) {
    const k = rounds[i]!.matches.length;
    const next = rounds[i + 1]!.matches.length;
    const x0 = x(i) + colW;
    const xm = x0 + GAP_X / 2;
    const x1 = x(i + 1);
    if (k === next * 2) {
      for (let p = 0; p < next; p++) elbows.push(`M${x0} ${cy(i, 2 * p)}H${xm}V${cy(i, 2 * p + 1)}H${x0}M${xm} ${cy(i + 1, p)}H${x1}`);
    } else if (k === next) {
      for (let j = 0; j < k; j++) elbows.push(`M${x0} ${cy(i, j)}H${x1}`);
    }
  }

  return (
    <View style={{ width: W, height: total }}>
      <Svg width={W} height={total} style={{ position: "absolute" }} {...svgA11y()}>
        <Path d={elbows.join("")} stroke={c.line.strong} strokeWidth={1.5} fill="none" />
      </Svg>
      {rounds.map((r, i) => r.matches.length ? (
        <T key={`t${r.name}`} v="label" tone="secondary" numberOfLines={1} style={{ position: "absolute", left: x(i), top: cy(i, 0) - h / 2 - TITLE, width: colW }}>{r.name}</T>
      ) : null)}
      {rounds.map((r, i) => r.matches.map((g, j) => (
        <Game key={g.id} m={g} left={x(i)} top={cy(i, j) - h / 2} w={colW} lines={lines} yourTeam={yourTeam} tone={tone} />
      )))}
      {champ && (
        <View accessibilityRole="summary" accessible accessibilityLabel={winner ? `${F.champions}, ${winner}` : `${F.champions}, ${F.toDecide}`}
          style={{ position: "absolute", left: x(m - 1), top: champTop, width: colW, alignItems: "center", gap: space[0.5] }}>
          <View style={{ marginBottom: space[2] - space[0.5] }}><Icon name="tournaments" size={24} color={winner ? c.text.primary : c.text.tertiary} /></View>
          <T v="caption" tone="secondary">{F.champions}</T>
          {winner ? <T v="label" numberOfLines={2} style={{ textAlign: "center" }}>{winner}</T> : <T v="caption" tone="tertiary" style={{ textAlign: "center" }}>{F.toDecide}</T>}
        </View>
      )}
    </View>
  );
}

/**
 * The knockout bracket. With `width`, it fits: up to three rounds side by side, more in stacked sections of three, the
 * last rounds centred under them. With `colW`, every round at that width, for a row that scrolls (the inline bracket).
 */
export function BracketTree({ rounds, yourTeam, label, width, colW: fixed, tone = "raised" }: { rounds: ReadonlyArray<Round>; yourTeam?: string; label: string; width?: number; colW?: number; tone?: Tone }) {
  const live = rounds.filter((r) => r.matches.length > 0);
  if (!live.length) return null;
  if (fixed || !width) {
    const colW = fixed ?? 168;
    return (
      <View accessibilityRole="summary" accessibilityLabel={label}>
        <Tree rounds={live} colW={colW} lines={linesFor(live, colW)} yourTeam={yourTeam} tone={tone} final gapY={GAP_Y.row} />
      </View>
    );
  }
  const n = live.length;
  const cols = Math.min(n, 3);
  const colW = (width - (cols - 1) * GAP_X) / cols;
  const lines = linesFor(live, colW);
  const parts = n > 3 ? 2 ** (n - 3) : 1;
  const even = live.slice(0, 3).every((r) => r.matches.length % parts === 0);
  if (parts === 1 || !even) {
    // Three rounds or fewer (or an uneven draw): one tree across the width.
    const w = (width - (n - 1) * GAP_X) / n;
    return (
      <View accessibilityRole="summary" accessibilityLabel={label}>
        <Tree rounds={live} colW={w} lines={linesFor(live, w)} yourTeam={yourTeam} tone={tone} final gapY={GAP_Y.fit} />
      </View>
    );
  }
  const sections = Array.from({ length: parts }, (_, p) =>
    live.slice(0, 3).map((r) => {
      const size = r.matches.length / parts;
      return { name: r.name, matches: r.matches.slice(p * size, (p + 1) * size) };
    }),
  );
  const rest = live.slice(3);
  const restW = rest.length * colW + (rest.length - 1) * GAP_X;
  return (
    <View accessibilityRole="summary" accessibilityLabel={label} style={{ gap: space[8] }}>
      {sections.map((s, p) => <Tree key={p} rounds={s} colW={colW} lines={lines} yourTeam={yourTeam} tone={tone} gapY={GAP_Y.fit} />)}
      <View style={{ alignSelf: "center", width: restW }}>
        <Tree rounds={rest} colW={colW} lines={lines} yourTeam={yourTeam} tone={tone} final gapY={GAP_Y.fit} />
      </View>
    </View>
  );
}

/**
 * A league's games, matchday by matchday, one line each: home, the score, away. The winner in semibold, the loser
 * quieter, a draw level; your team's games a step up. Unplayed games show a dash. Reads top to bottom, never sideways.
 */
export function ResultsList({ rounds, yourTeam, label, tone = "raised" }: { rounds: ReadonlyArray<Round>; yourTeam?: string; label: string; tone?: Tone }) {
  return (
    <View accessibilityRole="summary" accessibilityLabel={label} style={{ gap: space[5] }}>
      {rounds.filter((r) => r.matches.length > 0).map((r) => (
        <View key={r.name} style={{ gap: space[2] }}>
          <T v="label" tone="secondary" accessibilityRole="header">{r.name}</T>
          <View style={{ borderRadius: radius.md, borderCurve: "continuous", backgroundColor: c.surface[tone], overflow: "hidden" }}>
            {r.matches.map((m, i) => <Result key={m.id} m={m} yourTeam={yourTeam} first={i === 0} />)}
          </View>
        </View>
      ))}
    </View>
  );
}

function Result({ m, yourTeam, first }: { m: Match; yourTeam?: string; first: boolean }) {
  const a = m.a.score;
  const b = m.b.score;
  const played = a !== undefined && b !== undefined;
  const level = played && a === b;
  const won = (k: "a" | "b") => played && !level && (m.winner ? m.winner === k : k === "a" ? a! > b! : b! > a!);
  const yours = !!yourTeam && (m.a.name === yourTeam || m.b.name === yourTeam);
  const name = (k: "a" | "b") => {
    const t = m[k];
    const lost = played && !level && !won(k);
    const face = WAITING.test(t.name) ? <TeamAvatarBlank size={FACE} /> : <TeamFace name={t.name} size={FACE} />;
    const text = <T v={won(k) || t.name === yourTeam ? "label" : "caption"} tone={lost ? "secondary" : "primary"} numberOfLines={1} style={{ flex: 1, textAlign: k === "a" ? "right" : "left" }}>{t.name}</T>;
    // Each side's face sits on the outside, by the edge: a's after its name, b's before its name.
    return <Row style={{ flex: 1, gap: space[2] }}>{k === "a" ? <>{text}{face}</> : <>{face}{text}</>}</Row>;
  };
  return (
    <View accessibilityRole="summary" accessible accessibilityLabel={spoken(m)} style={{ borderTopWidth: first ? 0 : 1, borderTopColor: c.line.divider }}>
      {yours && <View pointerEvents="none" style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: c.surface.selected }} />}
      {/* Read, not pressed: rows sit tight so a six-team league's five matchdays fit one screen. */}
      <Row style={{ minHeight: LINE + space[1.5] * 2, paddingHorizontal: space[4], gap: space[3] }}>
        {name("a")}
        <Row style={{ width: 64, justifyContent: "center", gap: space[1] }}>
          {m.live && <StatusSymbol status="live" size={12} pulse />}
          <T v="label" tone={played ? "primary" : "tertiary"} style={{ fontVariant: ["tabular-nums"] }}>{played ? `${a}–${b}` : "–"}</T>
        </Row>
        {name("b")}
      </Row>
    </View>
  );
}
