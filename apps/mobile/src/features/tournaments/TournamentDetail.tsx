// P19 Tournament detail: the photo, the name and who runs it, the facts in one group, how many spots are left, the rules
// folded away, who's in, and the one action for its state: join, wait for a spot, see your fixtures, or the result.
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { SPORT_ICON } from "@arena/icons";
import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, naira } from "@arena/format";
import { ME, type Tournament } from "@arena/mocks";
import type { Status } from "@arena/brand/native";
import { AvatarStack, Banner, BottomSheet, Bracket, Button, buzz, c, EmptyState, Icon, imageFade, Input, LiveScore, photoUri, Press, radius, Row, space, SpotsMeter, stack, StandingsTable, StatusBadge, T, gutter, useScreenPx, TeamAvatarStack, TeamFace } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, Group, GroupRow, RowsSkeleton, SectionLabel, Settle, Shell, href, useRequireSession, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, datesLine, formatLine, getTournament, joinedAs, liveMatch, spotsLabel, useTournamentsLocal } from "./data";
import { hasStats, scoreWord, topScorers } from "./stats";
import { ExpandHead, ExpandedBracket } from "./Expand";
import { feeLabel, groupLine, isMine, isPlayerRun, joinOwn, useTournamentAction } from "./organise";
import { RunTournament } from "./RunTournament";

/** The eyebrow is a status, so it is the brand's symbol plus the word, never tinted text alone (QA 22 Dec 2026). */
const EYEBROW: Record<Tournament["status"], Status> = { open: "available", few: "available", full: "full", closed: "full", ongoing: "live", finished: "closed", cancelled: "closed" };

export function TournamentDetailScreen({ id }: { id: string }) {
  useScenarioParam();
  const router = useRouter();
  const q = useQuery({ queryKey: ["tournament", id], queryFn: () => getTournament(id) });
  // A failed load keeps the back button. A tournament that's gone (an old invite link, one deleted) points to the list.
  if (q.data === undefined && q.isError) {
    const gone = q.error instanceof ApiError && q.error.code === "not_found";
    return (
      <Screen bottom="none">
        <TopBar onBack="router" />
        {gone ? <EmptyState art="bracket" title={en.errors.not_found} action={en.tournaments.browse} onAction={() => router.replace(href("/tournaments"))} /> : <Async q={q} skeleton={null}>{() => null}</Async>}
      </Screen>
    );
  }
  return (
    <Async q={q} skeleton={<Screen bottom="none"><TopBar onBack="router" /><RowsSkeleton rows={3} height={120} /></Screen>}>
      {/* The organiser of a player-run tournament gets the running view (P29); everyone else the detail. */}
      {(t) => (isMine(t) ? <RunTournament t={t} /> : <Detail t={t} />)}
    </Async>
  );
}

function Detail({ t }: { t: Tournament }) {
  // The photo box is the screen's width less the gutters: ask for the 480 or 960 webp, not the full jpg (owner, 23 Dec 2026, 01:27: "each tournament card opens an empty image").
  const px = useScreenPx() - 2 * gutter;
  const router = useRouter();
  const need = useRequireSession();
  const joined = useTournamentsLocal((s) => s.joined);
  const notify = useTournamentsLocal((s) => s.notify);
  const setNotify = useTournamentsLocal((s) => s.setNotify);
  const joinTeam = useTournamentsLocal((s) => s.join);
  const team = joinedAs(t, joined);
  const arena = arenaOf(t);
  const [rules, setRules] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [teamName, setTeamName] = useState(ME.teams[0]?.name ?? "");
  const [captain, setCaptain] = useState(ME.name);
  const [joining, setJoining] = useState(false);
  const [expanded, setExpanded] = useState(false);
  // A player-run tournament (P29, seen by someone who doesn't run it): invite only unless the link brought you here.
  const own = isPlayerRun(t);
  const { invite } = useLocalSearchParams<{ invite?: string }>();
  const gated = own && t.privacy !== "open" && !team && invite !== t.inviteCode;
  const joinOwnTeam = useTournamentAction(joinOwn, () => { setSheet(false); buzz("success"); });
  const feeWord = t.feeKobo ? naira(t.feeKobo) : en.tournaments.run.free;
  const joinable = (t.status === "open" || t.status === "few") && !team;
  const live = liveMatch(t);
  const scorers = topScorers(t, 3);
  const scoreUnit = scoreWord(t.sport);
  const statusText = t.status === "cancelled" ? en.bookingStatus.cancelled : t.status === "closed" ? en.tournaments.closed : en.tournament.status[t.status];
  // "You're registered" belongs to a tournament that is still to play or playing, never a finished one (QA 22 Dec 2026).
  const upcoming = t.status !== "finished" && t.status !== "cancelled";
  const join = () => {
    if (own) { joinOwnTeam.mutate([t.id, { name: teamName.trim(), captain: captain.trim() }]); return; }
    setJoining(true);
    setTimeout(() => { joinTeam(t.id, teamName); setJoining(false); setSheet(false); buzz("success"); }, 800);
  };
  const bar = joinable && gated ? (
    <BottomBar><Button variant="secondary" disabled reason={en.tournaments.run.inviteOnly}>{en.tournaments.joinFor(feeWord)}</Button></BottomBar>
  ) : joinable ? (
    <BottomBar><Button variant="go" onPress={() => need(() => setSheet(true))}>{en.tournaments.joinFor(feeWord)}</Button></BottomBar>
  ) : t.status === "full" && !team ? (
    <BottomBar>
      {notify[t.id] ? <Button variant="secondary" disabled reason={en.tournaments.notifying}>{en.tournaments.notify}</Button> : <Button variant="secondary" onPress={() => { setNotify(t.id); buzz("light"); }}>{en.tournaments.notify}</Button>}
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
          {/* A player-run one with no arena yet has no photo to show, so the name leads. */}
          {(arena || !own) && (
            <View style={{ aspectRatio: 16 / 10, borderRadius: radius.lg, overflow: "hidden", backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
              {/* The sport's mark holds the box while the photo loads, or when there is none, so it never opens blank. */}
              <Icon name={SPORT_ICON[t.sport]} size={32} color={c.text.tertiary} />
              {arena?.photo && <Image source={photoUri(arena.photo.url, px)} accessibilityLabel={arena.photo.alt} style={StyleSheet.absoluteFill} contentFit="cover" transition={imageFade()} placeholder={arena.photo.thumbhash ? { thumbhash: arena.photo.thumbhash } : undefined} />}
            </View>
          )}
          <View style={{ gap: stack.pair }}>
            <StatusBadge status={EYEBROW[t.status]} pulse={t.status === "ongoing"}>{statusText}</StatusBadge>
            <T v="titleL">{t.name}</T>
            <Row style={{ gap: space[1] }}>
              <T v="body" tone="secondary" style={{ flexShrink: 1 }}>{own ? [en.tournaments.run.runBy(t.organiser.name), groupLine(t)].filter(Boolean).join(" · ") : t.organiser.name}</T>
              {t.organiser.verified && <Icon name="verified" size={16} color={c.text.secondary} />}
            </Row>
          </View>
          {t.status === "cancelled" && <Banner tone="warning">{en.tournaments.cancelledLine(naira(t.feeKobo))}</Banner>}
          {team && upcoming && <Banner tone="info" leading={<TeamFace name={team} size={32} />}>{en.tournaments.joinedLine(team)}</Banner>}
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
            <GroupRow label={en.tournaments.fee} value={feeLabel(t)} />
            {t.prizeKobo ? <GroupRow label={en.tournaments.prize} value={naira(t.prizeKobo)} /> : null}
            {arena ? <GroupRow label={en.tournaments.venue} value={arenaName(arena)} onPress={() => router.push(href(`/arena/${arena.id}`))} /> : own ? <GroupRow label={en.tournaments.venue} value={en.tournaments.run.tbd} /> : null}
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
            <ExpandHead label={en.tournaments.tabs.bracket} onExpand={() => setExpanded(true)} />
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
          <TeamAvatarStack teams={t.teams.map((x) => x.name)} total={t.teamsTaken} more={en.tournaments.more} />
        </Settle>
      </View>
    </Screen>
    <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t.name} closeLabel={en.menu.close}
      footer={<Button variant="go" loading={joining || joinOwnTeam.isPending} disabled={!teamName.trim()} onPress={join}>{t.feeKobo ? en.tournaments.pay(naira(t.feeKobo)) : en.tournaments.run.join}</Button>}>
      <Input label={en.tournaments.teamName} value={teamName} onChangeText={setTeamName} />
      <Input label={en.tournaments.captain} value={captain} onChangeText={setCaptain} helper={en.tournaments.playersHint} />
      {t.feeKobo ? <T v="caption" tone="secondary">{en.tournaments.refundNote}</T> : null}
      {joinOwnTeam.isError && <Banner tone="warning">{joinOwnTeam.error instanceof ApiError ? en.errors[joinOwnTeam.error.code] : en.errors.server_error}</Banner>}
    </BottomSheet>
    {t.rounds && t.format !== "league" && <ExpandedBracket t={t} open={expanded} onClose={() => setExpanded(false)} yourTeam={team} />}
    </Shell>
  );
}
