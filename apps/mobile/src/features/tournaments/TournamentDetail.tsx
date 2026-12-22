// P19 Tournament detail: the photo, the name and who runs it, the facts in one group, how many spots are left, the rules
// folded away, who's in, and the one action for its state: join, wait for a spot, see your fixtures, or the result.
import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { arenaName, naira } from "@arena/format";
import { ME, type Tournament } from "@arena/mocks";
import type { Status } from "@arena/brand/native";
import { AvatarStack, Banner, BottomSheet, Bracket, Button, Icon, Input, LiveScore, Press, Row, SpotsMeter, StandingsTable, StatusBadge, T, buzz, c, dur, photoUri, radius, space, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, Group, GroupRow, RowsSkeleton, SectionLabel, Settle, Shell, href, useRequireSession, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, datesLine, formatLine, getTournament, joinedAs, liveMatch, spotsLabel, useTournamentsLocal } from "./data";
import { hasStats, scoreWord, topScorers } from "./stats";

/** The eyebrow is a status, so it is the brand's symbol plus the word, never tinted text alone (QA 22 Dec 2026). */
const EYEBROW: Record<Tournament["status"], Status> = { open: "available", few: "available", full: "full", closed: "full", ongoing: "live", finished: "closed", cancelled: "closed" };

export function TournamentDetailScreen({ id }: { id: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: ["tournament", id], queryFn: () => getTournament(id) });
  return (
    <Async q={q} skeleton={<Screen bottom="none"><TopBar onBack="router" /><RowsSkeleton rows={3} height={120} /></Screen>}>
      {(t) => <Detail t={t} />}
    </Async>
  );
}

function Detail({ t }: { t: Tournament }) {
  const router = useRouter();
  const need = useRequireSession();
  const local = useTournamentsLocal();
  const team = joinedAs(t, local.joined);
  const arena = arenaOf(t);
  const [rules, setRules] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [teamName, setTeamName] = useState(ME.teams[0]?.name ?? "");
  const [captain, setCaptain] = useState(ME.name);
  const [joining, setJoining] = useState(false);
  const joinable = (t.status === "open" || t.status === "few") && !team;
  const live = liveMatch(t);
  const scorers = topScorers(t, 3);
  const scoreUnit = scoreWord(t.sport);
  const statusText = t.status === "cancelled" ? en.bookingStatus.cancelled : t.status === "closed" ? en.tournaments.closed : en.tournament.status[t.status];
  // "You're registered" belongs to a tournament that is still to play or playing, never a finished one (QA 22 Dec 2026).
  const upcoming = t.status !== "finished" && t.status !== "cancelled";
  const join = () => {
    setJoining(true);
    setTimeout(() => { local.join(t.id, teamName); setJoining(false); setSheet(false); buzz("success"); }, 800);
  };
  const bar = joinable ? (
    <BottomBar><Button variant="go" onPress={() => need(() => setSheet(true))}>{en.tournaments.joinFor(naira(t.feeKobo))}</Button></BottomBar>
  ) : t.status === "full" && !team ? (
    <BottomBar>
      {local.notify[t.id] ? <Button variant="secondary" disabled reason={en.tournaments.notifying}>{en.tournaments.notify}</Button> : <Button variant="secondary" onPress={() => { local.setNotify(t.id); buzz("light"); }}>{en.tournaments.notify}</Button>}
    </BottomBar>
  ) : t.status === "closed" && !team ? (
    <BottomBar><Button variant="secondary" disabled reason={en.tournaments.closed}>{en.tournaments.joinFor(naira(t.feeKobo))}</Button></BottomBar>
  ) : team && t.status !== "finished" && t.status !== "cancelled" ? (
    <BottomBar><Button variant="secondary" onPress={() => router.push(href("/tournaments/mine"))}>{en.tournaments.mine}</Button></BottomBar>
  ) : undefined;
  return (
    <Shell bar={bar}>
    <Screen bottom={bar ? "bar" : "none"}>
      <TopBar onBack="router" />
      <View style={{ gap: stack.section, marginTop: space[3] }}>
        <Settle i={0} style={{ gap: stack.group }}>
          <View style={{ aspectRatio: 16 / 10, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base }}>
            {arena?.photo && <Image source={photoUri(arena.photo.url)} accessibilityLabel={arena.photo.alt} style={{ flex: 1 }} contentFit="cover" transition={dur.change} />}
          </View>
          <View style={{ gap: stack.pair }}>
            <StatusBadge status={EYEBROW[t.status]} pulse={t.status === "ongoing"}>{statusText}</StatusBadge>
            <T v="titleL">{t.name}</T>
            <Row style={{ gap: space[1] }}>
              <T v="body" tone="secondary">{t.organiser.name}</T>
              {t.organiser.verified && <Icon name="verified" size={16} color={c.text.secondary} />}
            </Row>
          </View>
          {t.status === "cancelled" && <Banner tone="warning">{en.tournaments.cancelledLine(naira(t.feeKobo))}</Banner>}
          {team && upcoming && <Banner tone="info">{en.tournaments.joinedLine(team)}</Banner>}
        </Settle>

        {live && (
          <Settle i={1}>
            <LiveScore home={live.a.name} away={live.b.name} homeScore={live.a.score} awayScore={live.b.score} live status={en.tournaments.live(live.minute ?? 0)} yourTeam={team} label={`${live.a.name} ${live.a.score ?? ""} ${live.b.name} ${live.b.score ?? ""}`} />
          </Settle>
        )}

        <Settle i={2}>
          <Group>
            <GroupRow label={en.tournaments.format} value={formatLine(t)} />
            <GroupRow label={en.tournaments.dates} value={datesLine(t)} />
            <GroupRow label={en.tournaments.fee} value={en.tournaments.perTeam(naira(t.feeKobo))} />
            {t.prizeKobo ? <GroupRow label={en.tournaments.prize} value={naira(t.prizeKobo)} /> : null}
            {arena && <GroupRow label={en.tournaments.venue} value={arenaName(arena)} onPress={() => router.push(href(`/arena/${arena.id}`))} />}
          </Group>
        </Settle>

        {t.status !== "finished" && t.status !== "cancelled" && (
          <Settle i={3}>
            <SpotsMeter taken={t.teamsTaken} total={t.teamsTotal} label={spotsLabel(t)} few={t.status === "few"} />
          </Settle>
        )}

        {t.status === "finished" && t.winner && (
          <Settle i={3} style={{ gap: stack.item }}>
            <SectionLabel>{en.tournaments.winner}</SectionLabel>
            <Row style={{ gap: space[3] }}>
              <Icon name="tournaments" size={24} />
              <T v="titleM">{t.winner}</T>
            </Row>
          </Settle>
        )}

        {t.standings && (
          <Settle i={4} style={{ gap: stack.item }}>
            <SectionLabel>{en.tournaments.tabs.standings}</SectionLabel>
            <StandingsTable rows={t.standings} yourTeam={team} label={en.tournaments.tabs.standings} />
          </Settle>
        )}

        {t.rounds && t.format !== "league" && (
          <Settle i={4} style={{ gap: stack.item }}>
            <SectionLabel>{en.tournaments.tabs.bracket}</SectionLabel>
            <Bracket rounds={t.rounds} yourTeam={team} label={en.tournaments.tabs.bracket} />
          </Settle>
        )}

        {hasStats(t) && (
          <Settle i={5} style={{ gap: stack.item }}>
            <SectionLabel>{scorers.length ? en.tournaments.stats.topScorers : en.tournaments.stats.title}</SectionLabel>
            <Group>
              {scorers.map((p) => <GroupRow key={p.name} label={`${p.rank}. ${p.name}`} value={en.tournaments.stats.count(p.value, scoreUnit)} />)}
              <GroupRow label={en.tournaments.stats.all} chevron onPress={() => router.push(href(`/tournaments/${t.id}/stats`))} />
            </Group>
          </Settle>
        )}

        <Settle i={6} style={{ gap: stack.item }}>
          <Press onPress={() => setRules((v) => !v)} accessibilityState={{ expanded: rules }} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 44 }}>
            <SectionLabel>{en.tournaments.rules}</SectionLabel>
            <Icon name={rules ? "down" : "chevron"} size={20} color={c.text.tertiary} />
          </Press>
          {(rules ? t.rules : t.rules.slice(0, 1)).map((r) => <T key={r} v="body" tone="secondary">{r}</T>)}
          {rules && <Button variant="ghost" size="s" full={false} icon="document">{en.tournaments.downloadRules}</Button>}
        </Settle>

        <Settle i={7} style={{ gap: stack.item }}>
          <SectionLabel>{en.tournaments.teamsIn}</SectionLabel>
          <AvatarStack people={t.teams.slice(0, 4).map((x) => ({ name: x.name }))} total={t.teamsTaken} more={en.tournaments.more} />
        </Settle>
      </View>
    </Screen>
    <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t.name} closeLabel={en.menu.close}
      footer={<Button variant="go" loading={joining} disabled={!teamName.trim()} onPress={join}>{en.tournaments.pay(naira(t.feeKobo))}</Button>}>
      <Input label={en.tournaments.teamName} value={teamName} onChangeText={setTeamName} />
      <Input label={en.tournaments.captain} value={captain} onChangeText={setCaptain} helper={en.tournaments.playersHint} />
      <T v="caption" tone="secondary">{en.tournaments.refundNote}</T>
    </BottomSheet>
    </Shell>
  );
}
