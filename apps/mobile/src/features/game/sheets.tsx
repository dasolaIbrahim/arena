// The two sheets of progress: how the score works (from Profile's score chip and the Menu), and one badge up close
// (from the cabinet and Home's nudge). Then the unlock moment's host: it plays once for a badge just earned.
import { useEffect, useMemo, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { dayMonth } from "@arena/format";
import { POINTS, shareFor, type BadgeId, type PlayerProgress } from "@arena/mocks";
import { BottomSheet, Button, LevelBar, Medal, Meter, Row, Rows, T, UnlockMoment, c, dur, space, stack } from "@arena/ui-native";
import { href } from "@/features/bookings/lib";
import { shareThing } from "@/features/share";
import { useApp } from "@/lib/store";
import { actionFor, artOf, badgesOf, levelWords, pointsFor, pts, useGameLocal, type Badge } from "./data";
import { medalArt } from "./medal-art";

/** The award goes out as its card, with the player's name on it. */
function shareAward(id: BadgeId, who?: { name: string }) {
  const item = shareFor.award(id, who);
  if (item) shareThing(item);
}

/** The player's name for the award card. */
function useWho() {
  const name = useApp((st) => st.session?.user.name);
  return name ? { name } : undefined;
}

const RULES = [
  ["game", POINTS.game],
  ["onTime", POINTS.onTime],
  ["newArena", POINTS.newArena],
  ["teamGame", POINTS.teamGame],
  ["review", POINTS.review],
] as const;

/** Player score: the number, what this week added, the level, the promise, and how points are earned. */
export function ScoreSheet({ open, onClose, progress }: { open: boolean; onClose: () => void; progress?: PlayerProgress }) {
  const s = en.progress.score;
  if (!progress) return null;
  const lv = levelWords(progress.score);
  return (
    <BottomSheet open={open} onClose={onClose} title={s.title} footer={<Button onPress={onClose}>{s.gotIt}</Button>}>
      <View style={{ gap: stack.group }}>
        <View style={{ gap: stack.item }}>
          <Row style={{ alignItems: "baseline", gap: space[3] }}>
            <T v="scoreL">{pts(progress.score)}</T>
            {progress.scoreThisWeek > 0 && <T v="label" tone="secondary">{s.thisWeek(pts(progress.scoreThisWeek))}</T>}
          </Row>
          <LevelBar level={lv.name} tier={lv.tierName} toNext={lv.toNextLine} progress={lv.progress} label={lv.a11y} />
        </View>
        <T v="body" tone="secondary">{s.onlyUp}</T>
        <View style={{ gap: space[2] }}>
          <T v="label" tone="secondary">{s.earn}</T>
          <Rows>
            {RULES.map(([k, n]) => (
              <Row accessibilityRole="summary" key={k} accessible accessibilityLabel={`${s.rules[k]}, ${s.plus(pts(n))}`} style={{ minHeight: 44, justifyContent: "space-between", gap: space[3] }}>
                <T v="body">{s.rules[k]}</T>
                <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{s.plus(pts(n))}</T>
              </Row>
            ))}
            <Row accessibilityRole="summary" accessible accessibilityLabel={`${s.rules.badge}, ${s.range(pts(POINTS.badge.night), pts(POINTS.badge.signal))}`} style={{ minHeight: 44, justifyContent: "space-between", gap: space[3] }}>
              <T v="body">{s.rules.badge}</T>
              <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{s.range(pts(POINTS.badge.night), pts(POINTS.badge.signal))}</T>
            </Row>
          </Rows>
        </View>
      </View>
    </BottomSheet>
  );
}

/** One badge up close: the medal, how to earn it, then the date and points, or how far along and a way to work on it. */
export function BadgeSheet({ badge, onClose }: { badge?: Badge; onClose: () => void }) {
  const router = useRouter();
  const [shown, setShown] = useState(badge);
  const markSeen = useGameLocal((s) => s.markSeen);
  // Opening a new badge is seeing it: "New" leaves the cabinet once the sheet closes.
  useEffect(() => { if (badge) { setShown(badge); if (badge.fresh) markSeen(badge.id); } }, [badge, markSeen]);
  const b = shown;
  const sh = en.progress.sheet;
  const go = (action: ReturnType<typeof actionFor>) => {
    onClose();
    if (action === "invite") router.push(href("/invite"));
    else if (action === "play") router.push("/explore");
    else if (action === "bookings") router.push("/bookings");
    else if (action === "tournaments") router.push(href("/tournaments"));
    else router.push(href("/tournaments/new"));
  };
  const who = useWho();
  const action = b ? actionFor(b.id, b.group) : "play";
  const footer = !b ? null : b.earned
    ? <Button icon="share" onPress={() => shareAward(b.id, who)}>{sh.share}</Button>
    : <Button variant="secondary" onPress={() => go(action)}>{sh.actions[action]}</Button>;
  return (
    <BottomSheet open={!!badge} onClose={onClose} title={b?.name ?? ""} footer={footer}>
      {b && (
        <View style={{ alignItems: "center", gap: stack.group, paddingTop: space[2] }}>
          <Medal tier={b.tier} art={artOf(b.art)} image={medalArt(b.id, b.earned, "hero")} earned={b.earned} progress={b.progress / b.goal} fresh={b.fresh} size={136} ground={c.surface.base} animate />
          <View style={{ alignItems: "center", gap: stack.pair }}>
            <T v="body" style={{ textAlign: "center" }}>{b.how}</T>
            <T v="caption" tone="secondary" style={{ textAlign: "center" }}>
              {b.earned && b.earnedAt ? `${sh.earnedOn(dayMonth(b.earnedAt))} · ${sh.points(pts(pointsFor(b)))}` : sh.points(pts(pointsFor(b)))}
            </T>
          </View>
          {!b.earned && (
            <View style={{ alignSelf: "stretch", gap: space[2] }}>
              <Meter value={b.progress / b.goal} />
              <Row style={{ justifyContent: "space-between" }}>
                <T v="caption" style={{ fontVariant: ["tabular-nums"] }}>{sh.progress(b.progress, b.goal)}</T>
                <T v="caption" tone="secondary">{sh.toGo(b.left)}</T>
              </Row>
            </View>
          )}
        </View>
      )}
    </BottomSheet>
  );
}

/**
 * Plays the unlock moment once for a badge just earned and not yet seen on this phone. `?unlock=<badge id>` plays it
 * for that badge whatever was seen (the studio's shots, and the kit).
 */
export function UnlockHost({ progress }: { progress?: PlayerProgress }) {
  const { unlock } = useLocalSearchParams<{ unlock?: string }>();
  const played = useGameLocal((s) => s.played);
  const markPlayed = useGameLocal((s) => s.markPlayed);
  const [done, setDone] = useState<BadgeId[]>([]);
  const badge = useMemo(() => {
    if (!progress) return undefined;
    const all = badgesOf(progress);
    const forced = all.find((b) => b.id === unlock && b.earned && !done.includes(b.id));
    return forced ?? all.find((b) => b.earned && b.fresh && !played.includes(b.id) && !done.includes(b.id));
  }, [progress, unlock, played, done]);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<Badge>();
  // A beat after the screen settles, so the moment arrives on a still page.
  useEffect(() => {
    if (!badge || open) return;
    // Seen the moment it shows, so leaving the screen half way never plays it twice.
    const id = setTimeout(() => { setCurrent(badge); setOpen(true); markPlayed(badge.id); setDone((d) => [...d, badge.id]); }, dur.enter + dur.change);
    return () => clearTimeout(id);
  }, [badge, open, markPlayed]);
  const who = useWho();
  if (!current) return null;
  const close = () => setOpen(false);
  const u = en.progress.unlock;
  return (
    <UnlockMoment open={open} onClose={close} tier={current.tier} art={artOf(current.art)} image={medalArt(current.id, true, "hero")} kicker={u.kicker} title={current.name}
      points={u.points(pts(pointsFor(current)))} shareLabel={u.share} doneLabel={u.done}
      onShare={() => shareAward(current.id, who)} label={u.a11y(current.name, pts(pointsFor(current)))} />
  );
}
