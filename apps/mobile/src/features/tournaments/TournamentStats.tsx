// P19b Tournament stats: one tournament's table, players and teams, one segment at a time. A team opens as a sheet with
// its record, form and players. Owner, 19 Dec 2026: "add things like standings, player stats, team stats etc for tournaments".
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { en, ordinal } from "@arena/copy";
import { ME, type Tournament } from "@arena/mocks";
import { BottomSheet, Chip, EmptyState, FormDots, Press, Row, SegmentedControl, StandingsTable, T, c, gutter, radius, space, stack, TeamFace } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Group, GroupRow, RowsSkeleton, SectionLabel, Settle, useScenarioParam } from "@/features/bookings/lib";
import { getTournament, joinedAs, useTournamentsLocal } from "./data";
import { metricsFor, playerTable, scoreWord, squadOf, teamStats, type Metric, type RankedPlayer, type TeamStat } from "./stats";

export function TournamentStatsScreen({ id }: { id: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: ["tournament", id], queryFn: () => getTournament(id) });
  return (
    <Async q={q} skeleton={<Screen bottom="none"><TopBar onBack="router" /><RowsSkeleton rows={5} height={56} /></Screen>}>
      {(t) => <Stats t={t} />}
    </Async>
  );
}

type Seg = keyof typeof en.tournaments.stats.segments;
const isSets = (t: Tournament) => t.sport === "padel" || t.sport === "tennis";

function Stats({ t }: { t: Tournament }) {
  const joined = useTournamentsLocal((s) => s.joined);
  const team = joinedAs(t, joined);
  const metrics = metricsFor(t.sport);
  const teams = useMemo(() => teamStats(t), [t]);
  const hasPlayers = (t.players?.length ?? 0) > 0 && metrics.length > 0;
  const segs = useMemo<Seg[]>(() => [...(t.standings ? (["table"] as const) : []), ...(hasPlayers ? (["players"] as const) : []), ...(teams.length ? (["teams"] as const) : [])], [t.standings, hasPlayers, teams.length]);
  const [seg, setSeg] = useState<Seg>(segs[0] ?? "teams");
  const [metric, setMetric] = useState<Metric>(metrics[0] ?? "goals");
  const [open, setOpen] = useState<string | null>(null);
  const word = scoreWord(t.sport);
  const metricLabel = (m: Metric) => (m === "goals" ? en.tournaments.stats.metrics[word] : en.tournaments.stats.metrics[m]);
  const rows = useMemo(() => playerTable(t, metric), [t, metric]);
  const picked = open ? teams.find((s) => s.team === open) : undefined;

  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      {segs.length === 0 ? (
        <EmptyState art="bracket" title={t.name} body={en.tournaments.stats.notYet} />
      ) : (
        <View style={{ gap: stack.block, marginTop: space[3] }}>
          <Settle i={0} style={{ gap: stack.pair }}>
            <T v="label" tone="secondary">{en.tournaments.stats.title}</T>
            <T v="titleL">{t.name}</T>
          </Settle>
          {segs.length > 1 && (
            <Settle i={1}>
              <SegmentedControl label={en.tournaments.stats.title} value={seg} onChange={setSeg} options={segs.map((s) => ({ value: s, label: en.tournaments.stats.segments[s] }))} />
            </Settle>
          )}
          <Settle key={seg} i={2} style={{ gap: stack.group }}>
            {seg === "table" && t.standings && <StandingsTable rows={t.standings} yourTeam={team} label={en.tournaments.tabs.standings} onPress={setOpen} />}
            {seg === "players" && (
              <>
                {metrics.length > 1 && (
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
                    {metrics.map((m) => <Chip key={m} selected={m === metric} onPress={() => setMetric(m)}>{metricLabel(m)}</Chip>)}
                  </ScrollView>
                )}
                {rows.length ? <PlayerList rows={rows} you={ME.name} valueLabel={metricLabel(metric)} onTeam={setOpen} /> : <EmptyState art="bracket" title={en.tournaments.stats.notYet} />}
              </>
            )}
            {seg === "teams" && <TeamList teams={teams} yourTeam={team} onOpen={setOpen} />}
          </Settle>
        </View>
      )}
      <TeamSheet t={t} stat={picked} onClose={() => setOpen(null)} />
    </Screen>
  );
}

/** Ranked players for one metric: the rank, the name over the team, the number. Your own row is lit. */
function PlayerList({ rows, you, valueLabel, onTeam }: { rows: RankedPlayer[]; you: string; valueLabel: string; onTeam: (team: string) => void }) {
  return (
    <View>
      <Row style={{ paddingHorizontal: space[2], paddingBottom: space[3] }}>
        <T v="label" tone="secondary" style={{ width: 32 }}>{en.tournament.standings.pos}</T>
        <T v="label" tone="secondary" style={{ flex: 1 }}>{en.tournaments.stats.squad}</T>
        <T v="label" tone="secondary">{valueLabel}</T>
      </Row>
      {rows.map((p, i) => {
        const yours = p.name === you;
        return (
          <Press key={p.name} onPress={() => onTeam(p.team)} accessibilityLabel={`${ordinal(p.rank)}, ${p.name}, ${p.team}, ${p.value} ${valueLabel}`}
            style={{ minHeight: 60, flexDirection: "row", alignItems: "center", paddingHorizontal: space[2], borderRadius: radius.sm, backgroundColor: yours ? c.surface.selected : "transparent", borderTopWidth: yours || i === 0 ? 0 : 1, borderTopColor: c.line.divider }}>
            <T v="body" tone="secondary" style={{ width: 32, fontVariant: ["tabular-nums"] }}>{p.rank}</T>
            <View style={{ flex: 1, gap: space[0.5] }}>
              <T v={yours ? "bodyStrong" : "body"} numberOfLines={1}>{p.name}{yours ? ` · ${en.tournaments.stats.you}` : ""}</T>
              <T v="caption" tone="secondary" numberOfLines={1}>{p.team}</T>
            </View>
            <T v="titleM" style={{ fontVariant: ["tabular-nums"] }}>{p.value}</T>
          </Press>
        );
      })}
    </View>
  );
}

/** Every team's record, best first: the name over won · drawn · lost, the form on the right. */
function TeamList({ teams, yourTeam, onOpen }: { teams: TeamStat[]; yourTeam?: string; onOpen: (team: string) => void }) {
  return (
    <View>
      {teams.map((s, i) => {
        const yours = s.team === yourTeam;
        return (
          <Press key={s.team} onPress={() => onOpen(s.team)} accessibilityLabel={`${ordinal(s.pos)}, ${s.team}, ${en.tournaments.stats.record(s.w, s.d, s.l)}`}
            style={{ minHeight: 60, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[2], borderRadius: radius.sm, backgroundColor: yours ? c.surface.selected : "transparent", borderTopWidth: yours || i === 0 ? 0 : 1, borderTopColor: c.line.divider }}>
            <T v="body" tone="secondary" style={{ width: 32, fontVariant: ["tabular-nums"] }}>{s.pos}</T>
            <TeamFace name={s.team} size={32} />
            <View style={{ flex: 1, gap: space[0.5] }}>
              <T v={yours ? "bodyStrong" : "body"} numberOfLines={1}>{s.team}</T>
              <T v="caption" tone="secondary" numberOfLines={1}>{yours ? `${en.tournament.you} · ` : ""}{en.tournaments.stats.record(s.w, s.d, s.l)}</T>
            </View>
            {s.form.length > 0 && <FormDots form={s.form} label={s.form.map((f) => en.tournaments.stats.formWord[f]).join(", ")} />}
          </Press>
        );
      })}
    </View>
  );
}

/** One team: its record, form and players, in a sheet. */
function TeamSheet({ t, stat, onClose }: { t: Tournament; stat?: TeamStat; onClose: () => void }) {
  const squad = stat ? squadOf(t, stat.team) : [];
  const unit = scoreWord(t.sport);
  return (
    <BottomSheet open={!!stat} onClose={onClose} title={stat?.team ?? ""} closeLabel={en.menu.close}>
      {stat && (
        <View style={{ gap: stack.group }}>
          {stat.captain && <T v="body" tone="secondary">{en.tournaments.stats.captain(stat.captain)}</T>}
          <Group>
            {stat.pts !== undefined && <GroupRow label={en.tournaments.tabs.standings} value={en.tournaments.stats.position(stat.pos, stat.pts)} />}
            <GroupRow label={en.tournaments.stats.played} value={`${stat.p} · ${en.tournaments.stats.record(stat.w, stat.d, stat.l)}`} />
            <GroupRow label={isSets(t) ? en.tournaments.stats.metrics.sets : en.tournaments.stats.metrics[unit]} value={isSets(t) ? en.tournaments.stats.sets(stat.gf, stat.ga) : en.tournaments.stats.goals(stat.gf, stat.ga)} />
            {stat.form.length > 0 && <GroupRow label={en.tournaments.stats.form} trailing={<FormDots form={stat.form} label={stat.form.map((f) => en.tournaments.stats.formWord[f]).join(", ")} />} />}
          </Group>
          {squad.length > 0 && (
            <View style={{ gap: stack.item }}>
              <SectionLabel>{en.tournaments.stats.squad}</SectionLabel>
              <Group>
                {squad.map((p) => (
                  <GroupRow key={p.name} label={p.name} value={en.tournaments.stats.playerLine(p.goals, p.assists, p.cleanSheets ?? 0, unit)} />
                ))}
              </Group>
            </View>
          )}
        </View>
      )}
    </BottomSheet>
  );
}
