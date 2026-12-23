// P29 Run your tournament: the organiser's view of a tournament they started (P28). Before the start: the invite link,
// the teams (add, rename) and Start. Once it's on: Next up with Add score, the table or bracket, fixtures and results,
// the score sheet; a league's table rows open Rename. End and Cancel each ask first. Every change goes through
// organise.ts and TanStack Query, so the table, the lists and "Your tournaments" follow at once.
import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, day, naira } from "@arena/format";
import { readyToScore, shareFor, type Tournament, type TournamentMatch } from "@arena/mocks";
import { Banner, BottomSheet, Bracket, Button, Chip, EmptyState, FixtureRow, Icon, IconButton, Input, InviteLink, Rise, Row, SegmentedControl, StandingsTable, StatusBadge, Stepper, T, buzz, c, space, stack, TeamFace } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { useNote } from "@/features/shared/actions";
import { SharePreview } from "@/features/share";
import { BottomBar, Group, GroupRow, SectionLabel, Settle, Shell, href } from "@/features/bookings/lib";
import { arenaOf, formatLine } from "./data";
import { ExpandHead, ExpandedBracket } from "./Expand";
import { addTeam, copyInvite, endTournament, enterScore, everyLine, feeLabel, groupLine, inviteUrl, renameTeam, shareOnWhatsApp, startTournament, useTournamentAction } from "./organise";

const R = en.tournaments.run;
const C = en.tournaments.create;
const MAX_TEAMS = 16;
type Tab = "table" | "fixtures" | "results";
type Sheet = null | { kind: "invite" } | { kind: "team"; from?: string } | { kind: "score"; mid: string } | { kind: "confirm"; what: "start" | "end" | "cancel" } | { kind: "bracket" };

const failText = (e: unknown) => (e instanceof ApiError ? en.errors[e.code] : en.errors.server_error);
const when = (m: TournamentMatch) => (m.at ? `${day(m.at)} · ${clock(m.at)}` : undefined);

export function RunTournament({ t }: { t: Tournament }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<Sheet>(null);
  const [tab, setTab] = useState<Tab>("table");
  const arena = arenaOf(t);
  const knockout = t.format !== "league";
  const all = t.rounds?.flatMap((r) => r.matches) ?? [];
  const results = all.filter((m) => m.winner).reverse();
  const draw = (m: TournamentMatch) => !knockout && m.a.score !== undefined && m.a.score === m.b.score;
  // Next up: the first round with a game still to play, and its games both sides of which are known.
  const round = t.rounds?.find((r) => r.matches.some((m) => !m.winner));
  const nextUp = round ? round.matches.filter((m) => !m.winner && readyToScore(t, m)) : [];
  const live = t.status === "ongoing";
  const close = () => setSheet(null);
  const score = (m: TournamentMatch) => setSheet({ kind: "score", mid: m.id });

  const bar = t.status === "open" ? (
    <BottomBar>
      <Button variant="primary" disabled={t.teams.length < 3} reason={t.teams.length < 3 ? R.needTeams : undefined} onPress={() => setSheet({ kind: "confirm", what: "start" })}>{R.start}</Button>
    </BottomBar>
  ) : live && nextUp[0] ? (
    <BottomBar><Button variant="primary" onPress={() => score(nextUp[0]!)}>{R.enterScore}</Button></BottomBar>
  ) : undefined;

  const facts = (
    <Group>
      <GroupRow label={en.tournaments.format} value={formatLine(t)} />
      <GroupRow label={R.when} value={everyLine(t)} />
      <GroupRow label={en.tournaments.venue} value={arena ? arenaName(arena) : R.tbd} onPress={arena ? () => router.push(href(`/arena/${arena.id}`)) : undefined} />
      <GroupRow label={en.tournaments.fee} value={feeLabel(t)} />
      <GroupRow label={R.joining} value={t.privacy === "open" ? R.openShort : C.invite} />
    </Group>
  );
  const tabs: { value: Tab; label: string }[] = [
    { value: "table", label: knockout ? en.tournaments.tabs.bracket : en.tournaments.stats.segments.table },
    ...(live ? [{ value: "fixtures" as const, label: en.tournaments.tabs.fixtures }] : []),
    { value: "results", label: en.tournaments.tabs.results },
  ];
  const shown = tabs.some((x) => x.value === tab) ? tab : "table";
  let i = 1;

  return (
    <Shell bar={bar}>
      <Screen bottom={bar ? "bar" : "none"}>
        <TopBar onBack="router" right={t.status === "open" || live ? <IconButton icon="share" label={R.invite} tone="plain" onPress={() => setSheet({ kind: "invite" })} /> : undefined} />
        <View style={{ gap: stack.section, marginTop: space[3] }}>
          <Settle i={0} style={{ gap: stack.item }}>
            <Mark t={t} />
            <View style={{ gap: stack.pair }}>
              <T v="titleL">{t.name}</T>
              <T v="body" tone="secondary">{[R.youRun, groupLine(t)].filter(Boolean).join(" · ")}</T>
            </View>
          </Settle>

          {t.status === "open" && (
            <>
              <Settle i={i++}>
                <InviteLink url={inviteUrl(t)} onCopy={() => void copyInvite(t)} onShare={() => shareOnWhatsApp(t)} />
              </Settle>
              <Settle i={i++} style={{ gap: stack.item }}>
                <SectionLabel>{R.teamsCount(t.teams.length, t.teamsTotal)}</SectionLabel>
                {t.teams.length === 0 ? (
                  <EmptyState art="bracket" title={en.emptyStates.teams.title} body={en.emptyStates.teams.body} action={R.addTeam} onAction={() => setSheet({ kind: "team" })} />
                ) : (
                <Group>
                  {t.teams.map((x) => (
                    <Rise key={x.name} from={space[1]}>
                      <GroupRow leading={<TeamFace name={x.name} size={32} />} label={x.name} value={x.captain || undefined} onPress={() => setSheet({ kind: "team", from: x.name })} />
                    </Rise>
                  ))}
                  {t.teams.length < MAX_TEAMS ? <GroupRow icon="plus" label={R.addTeam} chevron={false} onPress={() => setSheet({ kind: "team" })} /> : null}
                </Group>
                )}
              </Settle>
            </>
          )}

          {live && nextUp.length > 0 && (
            <Settle i={i++} style={{ gap: stack.item }}>
              <SectionLabel>{`${R.nextUp} · ${round?.name ?? ""}`}</SectionLabel>
              <Group>
                {nextUp.map((m) => <FixtureRow key={m.id} a={m.a} b={m.b} yourTeam={t.joinedAs} meta={when(m)} action={R.addScore} onPress={() => score(m)} />)}
              </Group>
            </Settle>
          )}

          {t.status === "finished" && t.winner && (
            <Settle i={i++} style={{ gap: stack.item }}>
              <SectionLabel>{en.tournaments.winner}</SectionLabel>
              <Row style={{ gap: space[3] }}>
                <Icon name="tournaments" size={24} />
                <T v="titleM" style={{ flex: 1 }}>{t.winner}</T>
              </Row>
            </Settle>
          )}

          {t.rounds && t.status !== "cancelled" && (
            <Settle i={i++} style={{ gap: stack.group }}>
              <SegmentedControl label={t.name} value={shown} onChange={setTab} options={tabs} />
              <Rise key={shown} from={space[1]} style={{ gap: stack.item }}>
                {shown === "table" && !knockout && t.standings && (
                  <StandingsTable rows={t.standings} yourTeam={t.joinedAs} label={en.tournaments.tabs.standings} onPress={live ? (team) => setSheet({ kind: "team", from: team }) : undefined} />
                )}
                {shown === "table" && knockout && (
                  <>
                    <ExpandHead onExpand={() => setSheet({ kind: "bracket" })} />
                    <Bracket rounds={t.rounds} yourTeam={t.joinedAs} label={en.tournaments.tabs.bracket} />
                  </>
                )}
                {shown === "fixtures" && t.rounds.filter((r) => r.matches.some((m) => !m.winner)).map((r) => (
                  <View key={r.name} style={{ gap: stack.item }}>
                    <SectionLabel>{r.name}</SectionLabel>
                    <Group>
                      {r.matches.filter((m) => !m.winner).map((m) => {
                        const ready = readyToScore(t, m);
                        return <FixtureRow key={m.id} a={m.a} b={m.b} yourTeam={t.joinedAs} meta={when(m)} action={ready ? R.addScore : undefined} onPress={ready ? () => score(m) : undefined} />;
                      })}
                    </Group>
                  </View>
                ))}
                {shown === "results" && (results.length ? (
                  <>
                    <ExpandHead onExpand={() => setSheet({ kind: "bracket" })} />
                    <Group>
                      {results.map((m) => <FixtureRow key={m.id} a={m.a} b={m.b} winner={m.winner} draw={draw(m)} yourTeam={t.joinedAs} meta={when(m)} onPress={live ? () => score(m) : undefined} />)}
                    </Group>
                  </>
                ) : <EmptyState art="bracket" title={en.tournaments.noResults.title} body={en.tournaments.noResults.body} />)}
              </Rise>
            </Settle>
          )}

          <Settle i={i++} style={{ gap: stack.item }}>
            <SectionLabel>{R.details}</SectionLabel>
            {facts}
          </Settle>

          {(t.status === "open" || live) && (
            <Settle i={i++}>
              <Group>
                {live ? <GroupRow label={R.end} tone="error" chevron={false} onPress={() => setSheet({ kind: "confirm", what: "end" })} /> : null}
                <GroupRow label={R.cancel} tone="error" chevron={false} onPress={() => setSheet({ kind: "confirm", what: "cancel" })} />
              </Group>
            </Settle>
          )}
        </View>
      </Screen>

      <BottomSheet open={sheet?.kind === "invite"} onClose={close} title={R.invite} closeLabel={en.menu.close}>
        {/* The card the link unfurls into, so the organiser sees what their friends will get. */}
        <SharePreview item={shareFor.tournament(t)} />
        <InviteLink bare url={inviteUrl(t)} onCopy={() => void copyInvite(t)} onShare={() => shareOnWhatsApp(t)} />
      </BottomSheet>
      <TeamSheet t={t} open={sheet?.kind === "team"} from={sheet?.kind === "team" ? sheet.from : undefined} onClose={close} />
      <ScoreSheet t={t} mid={sheet?.kind === "score" ? sheet.mid : undefined} onClose={close} />
      <ConfirmSheet t={t} what={sheet?.kind === "confirm" ? sheet.what : undefined} onClose={close} />
      <ExpandedBracket t={t} open={sheet?.kind === "bracket"} onClose={close} yourTeam={t.joinedAs} />
    </Shell>
  );
}

/** The status in the brand's symbols; a finished one gets the quiet trophy (red stays for Closed and destructive). */
function Mark({ t }: { t: Tournament }) {
  if (t.status === "finished") {
    return (
      <Row style={{ gap: space[2] }}>
        <Icon name="tournaments" size={16} color={c.text.secondary} />
        <T v="label">{en.tournament.status.finished}</T>
      </Row>
    );
  }
  if (t.status === "cancelled") return <StatusBadge status="closed">{en.tournament.status.cancelled}</StatusBadge>;
  return t.status === "ongoing" ? <StatusBadge status="live" pulse>{en.tournament.status.ongoing}</StatusBadge> : <StatusBadge status="available">{en.tournament.status.open}</StatusBadge>;
}

/** Keeps what a sheet showed while it slides away, so it doesn't empty on the way out. */
function useLast<V>(v: V | undefined) {
  const last = useRef(v);
  if (v !== undefined) last.current = v;
  return last.current;
}

/** Add a team (name, captain optional) or rename one. A name already in the tournament is refused. */
function TeamSheet({ t, open, from, onClose }: { t: Tournament; open: boolean; from?: string; onClose: () => void }) {
  const [name, setName] = useState("");
  const [captain, setCaptain] = useState("");
  useEffect(() => { if (open) { setName(from ?? ""); setCaptain(""); } }, [open, from]);
  const add = useTournamentAction(addTeam, () => { buzz("success"); onClose(); });
  const rename = useTournamentAction(renameTeam, () => { buzz("success"); onClose(); });
  const m = from ? rename : add;
  const clean = name.trim();
  const clash = clean && clean.toLowerCase() !== from?.toLowerCase() ? t.teams.find((x) => x.name.toLowerCase() === clean.toLowerCase()) : undefined;
  const taken = !!clash;
  const save = () => (from ? rename.mutate([t.id, from, clean]) : add.mutate([t.id, { name: clean, captain: captain.trim() }]));
  return (
    <BottomSheet open={open} onClose={onClose} title={from ? R.renameTeam : R.addTeam} closeLabel={en.menu.close}
      footer={<Button variant="primary" loading={m.isPending} disabled={!clean || taken || clean === from} onPress={save}>{from ? R.save : R.add}</Button>}>
      <Input label={R.teamName} value={name} onChangeText={setName} autoCapitalize="words" maxLength={30} error={clash ? R.taken(clash.name) : undefined} autoFocus />
      {!from && <Input label={R.captain} value={captain} onChangeText={setCaptain} autoCapitalize="words" maxLength={40} helper={C.optional} />}
      {m.isError && <Banner tone="warning">{failText(m.error)}</Banner>}
    </BottomSheet>
  );
}

/** Two steppers; a level knockout asks who went through. Saving updates the table at once. */
function ScoreSheet({ t, mid, onClose }: { t: Tournament; mid?: string; onClose: () => void }) {
  const note = useNote((s) => s.show);
  const id = useLast(mid);
  const m = t.rounds?.flatMap((r) => r.matches).find((x) => x.id === id);
  const roundName = t.rounds?.find((r) => r.matches.some((x) => x.id === id))?.name;
  const [s, setS] = useState<{ a: number; b: number; through?: "a" | "b" }>({ a: 0, b: 0 });
  useEffect(() => {
    if (mid && m) setS({ a: m.a.score ?? 0, b: m.b.score ?? 0, through: m.a.score !== undefined && m.a.score === m.b.score ? m.winner : undefined });
    // Reset only when a new game opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mid]);
  const save = useTournamentAction(enterScore, (nt) => { buzz("success"); onClose(); note(nt.status === "finished" && nt.winner ? R.finished(nt.winner) : R.scoreSaved); });
  const knockout = t.format !== "league";
  const level = knockout && s.a === s.b;
  const pick = level && !s.through;
  return (
    <BottomSheet open={!!mid} onClose={onClose} title={R.enterScore} closeLabel={en.menu.close}
      footer={<Button variant="primary" loading={save.isPending} disabled={pick} reason={pick ? R.pickWinner : undefined} onPress={() => m && save.mutate([t.id, m.id, s.a, s.b, level ? s.through : undefined])}>{R.saveScore}</Button>}>
      {m && (
        <>
          {roundName ? <T v="body" tone="secondary" style={{ marginTop: -space[4] }}>{[roundName, when(m)].filter(Boolean).join(" · ")}</T> : null}
          <View style={{ gap: space[5] }}>
            {(["a", "b"] as const).map((k) => (
              <Row key={k} style={{ gap: space[4] }}>
                <T v="bodyStrong" numberOfLines={2} style={{ flex: 1 }}>{m[k].name}</T>
                <Stepper size="l" value={s[k]} min={0} max={99} onChange={(v) => setS((x) => ({ ...x, [k]: v }))}
                  label={R.scoreOf(m[k].name)} lessLabel={R.less(R.scoreOf(m[k].name))} moreLabel={R.more(R.scoreOf(m[k].name))} />
              </Row>
            ))}
          </View>
          {level && (
            <Rise style={{ gap: stack.item }}>
              <T v="label" tone="secondary">{R.level}</T>
              <Row style={{ gap: space[2], flexWrap: "wrap" }}>
                {(["a", "b"] as const).map((k) => <Chip key={k} selected={s.through === k} onPress={() => setS((x) => ({ ...x, through: k }))}>{m[k].name}</Chip>)}
              </Row>
            </Rise>
          )}
          {save.isError && <Banner tone="warning">{failText(save.error)}</Banner>}
        </>
      )}
    </BottomSheet>
  );
}

/** Start, End and Cancel each ask first; End and Cancel are red, Start is the screen's own primary. */
function ConfirmSheet({ t, what, onClose }: { t: Tournament; what?: "start" | "end" | "cancel"; onClose: () => void }) {
  const note = useNote((s) => s.show);
  const w = useLast(what) ?? "start";
  const start = useTournamentAction(startTournament, () => { buzz("success"); onClose(); });
  const end = useTournamentAction(endTournament, (nt) => { buzz("success"); onClose(); if (nt.status === "finished" && nt.winner) note(R.finished(nt.winner)); });
  const m = w === "start" ? start : end;
  const leader = t.standings?.[0]?.team;
  const copy = {
    start: { head: R.startHead(t.teams.length), body: R.startBody, go: R.startGo },
    end: { head: R.endHead, body: R.endBody(t.format === "league" ? leader : undefined), go: R.endGo },
    cancel: { head: R.cancelHead, body: R.cancelBody(t.feeKobo && t.teams.length ? naira(t.feeKobo) : undefined), go: R.cancelGo },
  }[w];
  const go = () => (w === "start" ? start.mutate([t.id]) : end.mutate([t.id, w === "end" ? "finished" : "cancelled"]));
  return (
    <BottomSheet open={!!what} onClose={onClose} title={copy.head} closeLabel={en.menu.close}
      footer={
        <View style={{ gap: space[3] }}>
          <Button variant={w === "start" ? "primary" : "danger"} loading={m.isPending} onPress={go}>{copy.go}</Button>
          <Button variant="ghost" size="m" onPress={onClose}>{w === "start" ? R.notYet : R.keep}</Button>
        </View>
      }>
      <T v="body" tone="secondary">{copy.body}</T>
      {m.isError && <Banner tone="warning">{failText(m.error)}</Banner>}
    </BottomSheet>
  );
}
