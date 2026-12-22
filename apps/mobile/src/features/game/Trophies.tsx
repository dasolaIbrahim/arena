// The trophy cabinet (owner, 22 Dec 2026: "badges, accolades … like used in video games, soccer games, apple apps like
// health app"; about 14:15, the awards reference: "badges reference... blend whatever badges has been designed with
// this"): the headline and how many are earned, this month's challenge (Apple's monthly challenge), the accolades from
// tournaments as a short honours list, then each family under its own title, three across in a panel, as Apple's
// awards are. A badge opens its sheet; a badge just earned plays its unlock moment once.
import { useEffect, useMemo, useRef, useState } from "react";
import { View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { en } from "@arena/copy";
import { monthName } from "@arena/format";
import { ACCOLADE_ART, BADGE_GROUPS } from "@arena/mocks";
import { AccoladeRow, ChallengeCard, Medal, MedalPanel, Row, Skeleton, T, c, radius, space, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Group, Headline, Settle, useScenarioParam } from "@/features/bookings/lib";
import { SectionHead } from "@/features/home/parts";
import { badgesOf, daysLeft, groupOf, monthMark, useGameLocal, useProgress, type Badge } from "./data";
import { medalArt, monthArt } from "./medal-art";
import { BadgeTile } from "./parts";
import { BadgeSheet, UnlockHost } from "./sheets";

const MEDAL = 88;

function CabinetSkeleton() {
  return (
    <View style={{ gap: stack.block }} aria-hidden>
      <Skeleton height={28} width="70%" />
      <Skeleton height={140} radius={radius.lg} />
      <Row style={{ justifyContent: "space-between" }}>
        {[0, 1, 2].map((i) => <Skeleton key={i} width={MEDAL} height={MEDAL} radius={MEDAL / 2} />)}
      </Row>
    </View>
  );
}

export function TrophiesScreen() {
  useScenarioParam();
  const { badge: openId } = useLocalSearchParams<{ badge?: string }>();
  const q = useProgress();
  const seen = useGameLocal((s) => s.seen);
  const [sheet, setSheet] = useState<Badge>();
  const badges = useMemo(() => (q.data ? badgesOf(q.data, seen) : []), [q.data, seen]);
  // Home's nudge opens the cabinet on its badge (once).
  const opened = useRef(false);
  useEffect(() => {
    if (opened.current || !openId || !badges.length) return;
    opened.current = true;
    setSheet(badges.find((b) => b.id === openId));
  }, [openId, badges]);
  const cab = en.progress.cabinet;
  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      <Async q={q} skeleton={<CabinetSkeleton />}>
        {(p) => {
          const earned = badges.filter((b) => b.earned).length;
          const ch = p.challenge;
          const chDone = ch.progress >= ch.goal;
          const left = daysLeft(ch.endsOn);
          return (
            <View style={{ gap: stack.section }}>
              <Settle i={0} style={{ gap: stack.group }}>
                <View style={{ gap: stack.pair }}>
                  <Headline style={{ marginBottom: 0 }}>{cab.headline}</Headline>
                  <T v="body" tone="secondary">{earned ? cab.earned(earned, badges.length) : cab.start}</T>
                </View>
                <ChallengeCard month={monthMark(ch.month)} image={monthArt(ch.month, chDone)} title={cab.challenge(monthName(ch.month))} goal={cab.challengeGoal(ch.goal)}
                  count={cab.of(Math.min(ch.progress, ch.goal), ch.goal)} left={chDone ? cab.challengeDone : cab.daysLeft(left)} progress={Math.min(1, ch.progress / ch.goal)} done={chDone}
                  label={`${cab.challenge(monthName(ch.month))}. ${cab.challengeGoal(ch.goal)}. ${cab.of(Math.min(ch.progress, ch.goal), ch.goal)}. ${chDone ? cab.challengeDone : cab.daysLeft(left)}`} />
              </Settle>

              <Settle i={1} style={{ gap: stack.item }}>
                <SectionHead title={cab.accolades} />
                <Group inset={space[5] + 44 + space[4]}>
                  {p.accolades.map((a) => {
                    const words = en.progress.accolades[a.kind];
                    return (
                      <AccoladeRow key={a.kind} name={words.name} line={a.count && a.lastFrom ? en.progress.accolades.from(a.lastFrom) : undefined} count={a.count} none={cab.noneYet}
                        label={en.progress.accolades.a11y(words.name, a.count)}
                        medal={<Medal tier="signal" art={{ glyph: ACCOLADE_ART[a.kind] }} image={medalArt(a.kind, a.count > 0, "stack")} earned={a.count > 0} size={44} ground={c.surface.base} />} />
                    );
                  })}
                </Group>
              </Settle>

              {BADGE_GROUPS.map((g, gi) => (
                <Settle key={g} i={2 + gi} style={{ gap: stack.item }}>
                  <SectionHead title={cab.groups[g]} />
                  <MedalPanel>
                    {groupOf(badges, g).map((b) => <BadgeTile key={b.id} b={b} onPress={() => setSheet(b)} />)}
                  </MedalPanel>
                </Settle>
              ))}
            </View>
          );
        }}
      </Async>
      <BadgeSheet badge={sheet} onClose={() => setSheet(undefined)} />
      <UnlockHost progress={q.data} />
    </Screen>
  );
}
