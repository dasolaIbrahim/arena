// The pieces of progress that sit on other screens: the score and level under your name (Profile), the week's rings
// and streak, the two tiles into the cabinet and the player card (Profile), the score under your name in the Menu, and
// Home's one nudge card.
import { View } from "react-native";
import { useRouter } from "expo-router";
import { en } from "@arena/copy";
import type { PlayerProgress } from "@arena/mocks";
import { BadgeCell, Divider, GameGlyph, LevelBar, MEDAL_CELL, Medal, MedalPanel, NudgeCard, RING_TONES, RingKey, Rings, Row, ScoreChip, Skeleton, StreakDots, T, c, radius, space, stack } from "@arena/ui-native";
import { href } from "@/features/bookings/lib";
import { SectionHead } from "@/features/home/parts";
import { artOf, badgesOf, cellMeta, levelWords, metaOf, nextBadge, pts, useGameLocal, useProgress, type Badge } from "./data";
import { medalArt } from "./medal-art";

/** Under the name on Profile: the score chip (opens how points work), then where you play. */
export function ScoreRow({ progress, onScore, area }: { progress: PlayerProgress; onScore: () => void; area?: string }) {
  const lv = levelWords(progress.score);
  const score = pts(progress.score);
  return (
    <Row style={{ gap: space[3], flexWrap: "wrap" }}>
      <ScoreChip value={score} onPress={onScore} label={en.progress.score.a11y(score, lv.level)} />
      {area ? <T v="body" tone="secondary">{area}</T> : null}
    </Row>
  );
}

/** The level bar, the width of the page, under the avatar. */
export function LevelRow({ progress }: { progress: PlayerProgress }) {
  const lv = levelWords(progress.score);
  return <LevelBar level={lv.name} tier={lv.tierName} toNext={lv.toNextLine} progress={lv.progress} label={lv.a11y} />;
}

/** This week, as Apple Fitness shows a day: three rings, their counts, then the streak a dot a week. */
export function WeekCard({ progress }: { progress: PlayerProgress }) {
  const w = en.progress.week;
  const s = en.progress.streak;
  const { games, hours, friends } = progress.week;
  const rings = [
    { key: "games", ...games, color: RING_TONES.games, name: w.rings.games },
    { key: "hours", ...hours, color: RING_TONES.hours, name: w.rings.hours },
    { key: "friends", ...friends, color: RING_TONES.friends, name: w.rings.friends },
  ];
  const playedThisWeek = games.value > 0;
  const streakLine = progress.streakWeeks ? s.weeks(progress.streakWeeks) : s.none;
  // Eight empty dots say nothing to someone who hasn't played yet: the line takes the row until a week is played.
  const anyRecent = progress.recentWeeks.some(Boolean);
  return (
    <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, padding: space[5], gap: space[5] }}>
      <T v="label" tone="secondary">{w.title}</T>
      <Row style={{ gap: space[6] }}>
        <Rings rings={rings} size={104} stroke={11} label={w.a11y(w.of(games.value, games.goal), w.of(hours.value, hours.goal), w.of(friends.value, friends.goal))} />
        <View style={{ flex: 1, gap: space[1] }}>
          {rings.map((r) => <RingKey key={r.key} color={r.color} name={r.name} value={w.of(r.value, r.goal)} closed={r.value >= r.goal} closedLabel={w.closed} />)}
        </View>
      </Row>
      <Divider />
      <Row style={{ justifyContent: "space-between", gap: space[3] }}>
        <View style={{ flexShrink: 1, gap: space[0.5] }}>
          <T v="bodyStrong" numberOfLines={2}>{streakLine}</T>
          {progress.streakWeeks > 0 && !playedThisWeek && <T v="caption" tone="secondary">{s.keep}</T>}
        </View>
        {anyRecent && <StreakDots weeks={progress.recentWeeks} label={s.a11y(progress.streakWeeks)} />}
      </Row>
    </View>
  );
}

/** The three badges the shelf shows: the latest earned first, filled from the locked ones in the cabinet's order. */
function shelfOf(badges: readonly Badge[]): Badge[] {
  const earned = badges.filter((b) => b.earned).sort((a, b) => (b.earnedAt ?? "").localeCompare(a.earnedAt ?? ""));
  return [...earned, ...badges.filter((b) => !b.earned)].slice(0, 3);
}

/** A badge in a medal panel, wired to its art, its words and its sheet. */
export function BadgeTile({ b, onPress, ground = c.surface.base }: { b: Badge; onPress: () => void; ground?: string }) {
  return (
    <BadgeCell style={MEDAL_CELL} name={b.name} meta={cellMeta(b)} fresh={b.fresh} locked={!b.earned}
      label={en.progress.cabinet.cell(b.name, metaOf(b))} onPress={onPress}
      medal={<Medal tier={b.tier} art={artOf(b.art)} image={medalArt(b.id, b.earned, "cell")} earned={b.earned} progress={b.progress / b.goal} fresh={b.fresh} size={88} ground={ground} />} />
  );
}

/**
 * Profile's trophy shelf, as Apple's awards shelf has it: the title with "See all", and the three latest medals in a
 * panel. A medal opens the cabinet on its sheet.
 */
export function TrophyShelf({ progress }: { progress: PlayerProgress }) {
  const router = useRouter();
  const seen = useGameLocal((s) => s.seen);
  const shelf = shelfOf(badgesOf(progress, seen));
  return (
    <View style={{ gap: stack.item }}>
      <SectionHead title={en.progress.cabinet.title} onSeeAll={() => router.push(href("/trophies"))} />
      <MedalPanel>
        {shelf.map((b) => <BadgeTile key={b.id} b={b} onPress={() => router.push(href(`/trophies?badge=${b.id}`))} />)}
      </MedalPanel>
    </View>
  );
}

/**
 * Progress in the history module (owner, 22 Dec 2026, about 14:31, of the week card and the shelf: "these stats should
 * also be part of the history module"): Bookings' Past segment opens with the same week card and, once a badge is
 * earned, the trophy shelf. Loading shows their skeleton; without data (offline, an error) they stay out, quietly.
 */
export function HistoryProgress() {
  const q = useProgress();
  const seen = useGameLocal((s) => s.seen);
  if (!q.data) return q.isPending ? <ProgressSkeleton /> : null;
  const anyEarned = badgesOf(q.data, seen).some((b) => b.earned);
  return (
    <View style={{ gap: stack.group }}>
      <WeekCard progress={q.data} />
      {anyEarned && <TrophyShelf progress={q.data} />}
    </View>
  );
}

export function ProgressSkeleton() {
  return (
    <View style={{ gap: stack.group }} aria-hidden>
      <Skeleton height={228} radius={radius.lg} />
      <Skeleton height={248} radius={radius.lg} />
    </View>
  );
}

/** The Menu's line under your name: the rising mark, the score and the level. */
export function MenuScoreLine({ progress }: { progress: PlayerProgress }) {
  const lv = levelWords(progress.score);
  return (
    <Row style={{ gap: space[1.5] }}>
      <GameGlyph name="rising" size={16} color={c.status.live.fg} />
      <T v="caption" tone="secondary" numberOfLines={1} style={{ fontVariant: ["tabular-nums"] }}>{en.progress.score.line(pts(progress.score), lv.level)}</T>
    </Row>
  );
}

/** Home's one small card (owner's brief: "1 game to your next badge"): the next badge, its arc, what's left. */
export function HomeNudge() {
  const router = useRouter();
  const q = useProgress();
  const seen = useGameLocal((s) => s.seen);
  if (!q.data) return null;
  const b = nextBadge(badgesOf(q.data, seen));
  if (!b) return null;
  const n = en.progress.nudge;
  return (
    <NudgeCard
      medal={<Medal tier={b.tier} art={artOf(b.art)} image={medalArt(b.id, false, "stack")} earned={false} progress={b.progress / b.goal} size={56} ground={c.surface.base} animate />}
      title={n.next(b.left)} line={n.line(b.name, b.progress, b.goal)} label={n.a11y(b.left, b.name)}
      onPress={() => router.push(href(`/trophies?badge=${b.id}`))} />
  );
}
