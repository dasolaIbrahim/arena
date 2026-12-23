// P20 My tournaments: the ones you've joined, one at a time. Your next fixture first (where and when, with directions),
// a live score when you're playing, then Fixtures · Bracket · Standings · Results.
import { useMemo, useState } from "react";
import { Linking, ScrollView, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { arenaName, clock, day } from "@arena/format";
import { ME, type Tournament, type TournamentMatch } from "@arena/mocks";
import { Bracket, Button, Chip, Divider, EmptyState, FormDots, LiveScore, Row, SegmentedControl, StandingsTable, T, gutter, space, stack, TeamFace } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Group, GroupRow, Headline, RowsSkeleton, SectionLabel, href, Settle, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, joinedAs, listTournaments, myNextMatch, useTournamentsLocal } from "./data";
import { hasStats, myNumbers, scoreWord, teamStat } from "./stats";
import { ExpandHead, ExpandedBracket } from "./Expand";

type Tab = keyof typeof en.tournaments.tabs;
const ORDER: Record<Tournament["status"], number> = { ongoing: 0, few: 1, open: 1, full: 1, closed: 1, finished: 2, cancelled: 3 };

export function MyTournamentsScreen() {
  useScenarioParam();
  const router = useRouter();
  const local = useTournamentsLocal((s) => s.joined);
  const q = useQuery({ queryKey: ["tournaments"], queryFn: listTournaments });
  // ?id= picks one, from a row of "Your tournaments" on the Tournaments tab.
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [picked, setPicked] = useState<string | undefined>(id);
  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      <Headline>{en.tournaments.mine}</Headline>
      <Async q={q} skeleton={<RowsSkeleton rows={3} height={120} />}
        empty={(all) => all.some((t) => joinedAs(t, local)) ? null : <EmptyState title={en.tournaments.none} body={en.tournaments.noneBody} action={en.tournaments.browse} onAction={() => router.push(href("/tournaments"))} />}>
        {(all) => {
          const mine = all.filter((t) => joinedAs(t, local)).sort((a, b) => ORDER[a.status] - ORDER[b.status]);
          const current = mine.find((t) => t.id === picked) ?? mine[0]!;
          return (
            <View style={{ gap: stack.block }}>
              {mine.length > 1 && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
                  {mine.map((t) => <Chip key={t.id} selected={t.id === current.id} onPress={() => setPicked(t.id)}>{t.name}</Chip>)}
                </ScrollView>
              )}
              <One key={current.id} t={current} team={joinedAs(current, local)!} />
            </View>
          );
        }}
      </Async>
    </Screen>
  );
}

function MatchRow({ m, team }: { m: TournamentMatch; team: string }) {
  const side = (name: string, score?: number, won?: boolean) => (
    <Row style={{ flex: 1, justifyContent: "space-between", gap: space[3] }}>
      <T v={name === team ? "bodyStrong" : "body"} tone={m.winner && !won ? "secondary" : "primary"} numberOfLines={1} style={{ flex: 1 }}>{name}</T>
      {score !== undefined && <T v={won ? "bodyStrong" : "body"} style={{ fontVariant: ["tabular-nums"] }}>{score}</T>}
    </Row>
  );
  return (
    <View style={{ paddingVertical: space[3], paddingHorizontal: space[5], gap: space[1] }}>
      {side(m.a.name, m.a.score, m.winner === "a")}
      {side(m.b.name, m.b.score, m.winner === "b")}
      {m.at && !m.winner && <T v="caption" tone="secondary" style={{ marginTop: space[1] }}>{m.live ? en.tournaments.live(m.minute ?? 0) : `${day(m.at)} · ${clock(m.at)}`}</T>}
    </View>
  );
}

/** Your team's record in this tournament, your own numbers, and the way to everyone's. */
function MyStats({ t, team }: { t: Tournament; team: string }) {
  const router = useRouter();
  const s = teamStat(t, team);
  const me = myNumbers(t, ME.name);
  const sets = t.sport === "padel" || t.sport === "tennis";
  return (
    <View style={{ gap: stack.group }}>
      {s && (
        <Group>
          {s.pts !== undefined ? <GroupRow label={en.tournaments.tabs.standings} value={en.tournaments.stats.position(s.pos, s.pts)} /> : null}
          <GroupRow label={en.tournaments.stats.played} value={`${s.p} · ${en.tournaments.stats.record(s.w, s.d, s.l)}`} />
          <GroupRow label={sets ? en.tournaments.stats.metrics.sets : en.tournaments.stats.metrics[scoreWord(t.sport)]} value={sets ? en.tournaments.stats.sets(s.gf, s.ga) : en.tournaments.stats.goals(s.gf, s.ga)} />
          {s.form.length > 0 && <GroupRow label={en.tournaments.stats.form} trailing={<FormDots form={s.form} label={s.form.map((f) => en.tournaments.stats.formWord[f]).join(", ")} />} />}
          {me && <GroupRow label={en.tournaments.stats.yourNumbers} value={en.tournaments.stats.yourLine(me.goals, me.assists, me.mvp)} />}
        </Group>
      )}
      <Button variant="secondary" size="m" full={false} onPress={() => router.push(href(`/tournaments/${t.id}/stats`))}>{en.tournaments.stats.all}</Button>
    </View>
  );
}

function One({ t, team }: { t: Tournament; team: string }) {
  const [tab, setTab] = useState<Tab>(t.standings ? "standings" : "fixtures");
  const [expanded, setExpanded] = useState(false);
  const arena = arenaOf(t);
  const next = useMemo(() => myNextMatch(t, team), [t, team]);
  const all = t.rounds?.flatMap((r) => r.matches) ?? [];
  const results = all.filter((m) => m.winner);
  const fixtures = all.filter((m) => !m.winner);
  const tabs = (Object.keys(en.tournaments.tabs) as Tab[]).filter((k) => (k === "standings" ? !!t.standings : k === "bracket" ? !!t.rounds && t.format !== "league" : k === "stats" ? hasStats(t) : true));
  const directions = () => void Linking.openURL(`https://maps.google.com/?q=${arena ? `${arena.location.lat},${arena.location.lng}` : encodeURIComponent(t.name)}`);
  return (
    <View style={{ gap: stack.block }}>
      <Settle i={0} style={{ gap: stack.pair }}>
        <T v="titleM">{t.name}</T>
        <Row style={{ gap: space[2] }}><TeamFace name={team} size={24} /><T v="body" tone="secondary" style={{ flexShrink: 1 }}>{team}{arena ? ` · ${arenaName(arena)}` : ""}</T></Row>
      </Settle>

      {next?.live ? (
        <Settle i={1}>
          <LiveScore home={next.a.name} away={next.b.name} homeScore={next.a.score} awayScore={next.b.score} live status={en.tournaments.live(next.minute ?? 0)} yourTeam={team} label={`${next.a.name} ${next.a.score ?? ""} ${next.b.name} ${next.b.score ?? ""}`} />
        </Settle>
      ) : next ? (
        <Settle i={1} style={{ gap: stack.item }}>
          <SectionLabel>{en.tournaments.nextFixture}</SectionLabel>
          <Group>
            <View style={{ padding: space[5], gap: stack.group }}>
              <View style={{ gap: stack.pair }}>
                <T v="titleM">{next.a.name} · {next.b.name}</T>
                <T v="body" tone="secondary">{next.at ? `${day(next.at)} · ${clock(next.at)}` : ""}{arena ? ` · ${arenaName(arena)}` : ""}</T>
              </View>
              <Button variant="secondary" size="m" icon="location" full={false} onPress={directions}>{en.actions.directions}</Button>
            </View>
          </Group>
        </Settle>
      ) : null}

      <Settle i={2} style={{ gap: stack.group }}>
        <SegmentedControl label={en.tournaments.title} value={tab} onChange={setTab} options={tabs.map((k) => ({ value: k, label: en.tournaments.tabs[k] }))} />
        {tab === "fixtures" && (fixtures.length ? <Group inset={space[5]}>{fixtures.map((m) => <MatchRow key={m.id} m={m} team={team} />)}</Group> : <EmptyState art="bracket" title={en.tournaments.noFixtures} body={en.emptyStates.fixtures.body} />)}
        {tab === "bracket" && t.rounds && (
          <>
            <ExpandHead onExpand={() => setExpanded(true)} />
            <Bracket rounds={t.rounds} yourTeam={team} label={en.tournaments.tabs.bracket} />
          </>
        )}
        {tab === "standings" && t.standings && <StandingsTable rows={t.standings} yourTeam={team} label={en.tournaments.tabs.standings} />}
        {tab === "results" && (results.length ? (
          <>
            <ExpandHead onExpand={() => setExpanded(true)} />
            <Group inset={space[5]}>
              {results.map((m) => <MatchRow key={m.id} m={m} team={team} />)}
            </Group>
          </>
        ) : <EmptyState art="bracket" title={en.tournaments.noResults.title} body={en.tournaments.noResults.body} />)}
        {tab === "stats" && <MyStats t={t} team={team} />}
        {t.winner && tab === "results" && (
          <>
            <Divider />
            <Row style={{ gap: space[3] }}>
              <T v="label" tone="secondary">{en.tournaments.winner}</T>
              <T v="bodyStrong">{t.winner}</T>
            </Row>
          </>
        )}
      </Settle>
      <ExpandedBracket t={t} open={expanded} onClose={() => setExpanded(false)} yourTeam={team} />
    </View>
  );
}
