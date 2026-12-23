// P28 Start a tournament (owner, 22 Dec 2026, 12:56: "general users can create and manage their own mini tournaments..
// usecases includes coleagues in a workplace, group of friends, schools or colleges etc"). Four steps, one at a time:
// who's playing · sport and format · where and when · who can join, each with Back, the step bar and one Continue in the
// bottom bar; then the invite link and Add teams, which opens the organiser's view (P29).
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type Sport } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, day, time, weekday } from "@arena/format";
import { SPORT_ICON } from "@arena/icons";
import { byesFor, lagosDay, leagueGames, leagueMatchdays, shareFor, showcase, type Tournament, type TournamentGroupKind } from "@arena/mocks";
import { Banner, Button, Chip, ChoiceRow, Icon, Input, InviteLink, ProgressSteps, Rise, Row, SegmentedControl, Stepper, T, buzz, c, gutter, radius, space, stack } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { SharePreview } from "@/features/share";
import { BottomBar, Group, GroupRow, RowsSkeleton, SectionLabel, Shell, href, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, formatLine } from "./data";
import { ArenaRow, ArenaSearch, ArenaSearchSheet, FindArenaRow, Settled, bookedFor } from "./ArenaSearch";
import { copyInvite, createTournament, everyLine, feeLabel, groupLine, inviteUrl, shareOnWhatsApp, useTournamentAction } from "./organise";

const C = en.tournaments.create;
const R = en.tournaments.run;
const KINDS: readonly TournamentGroupKind[] = ["workplace", "friends", "school", "college", "other"];
const SPORTS: readonly Sport[] = ["football5", "football11", "basketball", "volleyball", "padel", "tennis"];
const TIMES = ["07:00", "09:00", "16:00", "17:00", "18:00", "19:00", "20:00"] as const;
const DAYS = Array.from({ length: 14 }, (_, i) => lagosDay(i + 1));
const noon = (ymd: string) => showcase.at(ymd, "12:00");
/** The first Friday from tomorrow: after-work games are the common case. */
const FRIDAY = DAYS.find((d) => new Date(noon(d)).getUTCDay() === 5) ?? DAYS[0]!;
const STEPS = 4;

interface Draft {
  kind?: TournamentGroupKind; name: string; group: string;
  sport: Sport; format: "league" | "knockout"; teams: number;
  /** Not chosen yet (undefined), decided later (""), or an arena id. */
  arena?: string;
  /** Arenas found by search, newest first: they sit at the top of the list, so a pick is still there when the step is reopened. */
  found: Arena[];
  date: string; time: string;
  privacy: "invite" | "open"; paid: boolean; amount: string;
}
const FRESH: Draft = { name: "", group: "", sport: "football5", format: "league", teams: 6, found: [], date: FRIDAY, time: "18:00", privacy: "invite", paid: false, amount: "" };
const kobo = (s: string) => (Number(s.replace(/\D/g, "")) || 0) * 100;

export function CreateTournamentScreen() {
  useScenarioParam();
  const router = useRouter();
  const [d, setD] = useState<Draft>(FRESH);
  const [step, setStep] = useState(0);
  const [created, setCreated] = useState<Tournament | null>(null);
  const patch = (p: Partial<Draft>) => setD((x) => ({ ...x, ...p }));
  const create = useTournamentAction(createTournament, (t) => { buzz("success"); setCreated(t); });

  if (created) return <Created t={created} onAdd={() => router.replace(href(`/tournaments/${created.id}`))} onClose={() => router.replace(href("/tournaments"))} />;

  const why = [
    !d.kind ? C.need.kind : d.name.trim().length < 2 ? C.need.name : undefined,
    undefined,
    d.arena === undefined ? C.need.arena : undefined,
    d.paid && kobo(d.amount) <= 0 ? C.need.amount : undefined,
  ][step];
  const last = step === STEPS - 1;
  const submit = () => create.mutate([{
    kind: d.kind ?? "other", name: d.name, group: d.group, sport: d.sport, format: d.format, teams: d.teams, arenaId: d.arena ?? "",
    start: showcase.at(d.date, d.time), kickoff: d.time, privacy: d.privacy, feeKobo: d.paid ? kobo(d.amount) : 0,
  }]);
  const next = () => { buzz("light"); if (last) submit(); else setStep(step + 1); };
  const failed = create.error instanceof ApiError ? en.errors[create.error.code] : C.failed;

  return (
    <Shell bar={<BottomBar><Button variant="primary" disabled={!!why} reason={why} loading={create.isPending} onPress={next}>{last ? C.create : C.continue}</Button></BottomBar>}>
      {/* Keyed by step, so each step opens at its top. */}
      <Screen key={step} bottom="bar">
        <TopBar onBack={step === 0 ? "router" : () => setStep(step - 1)} />
        <View style={{ marginTop: space[3], gap: stack.block, paddingBottom: space[8] }}>
          <ProgressSteps total={STEPS} current={step + 1} label={C.step(step + 1, STEPS)} />
          {create.isError && last && <Banner tone="warning" action={en.actions.retry} onAction={submit}>{failed}</Banner>}
          <Rise style={{ gap: stack.block }}>
            <T v="displayM" accessibilityRole="header">{C.heads[step]}</T>
            {step === 0 && <Who d={d} patch={patch} />}
            {step === 1 && <Game d={d} patch={patch} />}
            {step === 2 && <Where d={d} patch={patch} />}
            {step === 3 && <Joining d={d} patch={patch} />}
          </Rise>
        </View>
      </Screen>
    </Shell>
  );
}

type StepProps = { d: Draft; patch: (p: Partial<Draft>) => void };

function Who({ d, patch }: StepProps) {
  const kind = d.kind ?? "other";
  return (
    <>
      <Row style={{ flexWrap: "wrap", gap: space[2] }}>
        {KINDS.map((k) => <Chip key={k} selected={d.kind === k} onPress={() => patch({ kind: k })}>{C.kinds[k]}</Chip>)}
      </Row>
      <View style={{ gap: stack.group }}>
        <Input label={C.name} value={d.name} onChangeText={(name) => patch({ name })} placeholder={C.namePlaceholder[kind]} autoCapitalize="words" maxLength={40} />
        <Input label={C.group[kind]} helper={C.optional} value={d.group} onChangeText={(group) => patch({ group })} autoCapitalize="words" maxLength={40} />
      </View>
    </>
  );
}

function Game({ d, patch }: StepProps) {
  const shape = d.format === "league" ? C.leagueShape(leagueGames(d.teams), leagueMatchdays(d.teams)) : C.knockoutShape(d.teams - 1, byesFor(d.teams));
  return (
    <>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.sport}</SectionLabel>
        <Row style={{ flexWrap: "wrap", gap: space[2] }}>
          {SPORTS.map((s) => <Chip key={s} icon={SPORT_ICON[s]} selected={d.sport === s} onPress={() => patch({ sport: s, arena: d.sport === s ? d.arena : undefined })}>{en.sport[s]}</Chip>)}
        </Row>
      </View>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.format}</SectionLabel>
        <SegmentedControl label={C.format} value={d.format} onChange={(format) => patch({ format })} options={[{ value: "league", label: C.formats.league }, { value: "knockout", label: C.formats.knockout }]} />
      </View>
      <View style={{ gap: stack.item, padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
        <Row style={{ gap: space[4] }}>
          <T v="bodyStrong" style={{ flex: 1 }}>{C.teams}</T>
          <Stepper value={d.teams} min={3} max={16} onChange={(teams) => patch({ teams })} label={C.teams} lessLabel={R.less(C.teams)} moreLabel={R.more(C.teams)} />
        </Row>
        <Rise key={d.format + shape} from={space[1]}><T v="caption" tone="secondary">{`${C.formatLine[d.format]} · ${shape}`}</T></Rise>
      </View>
    </>
  );
}

function Where({ d, patch }: StepProps) {
  const [finding, setFinding] = useState(false);
  // The arenas they have booked for this sport. None (never booked) puts the search on the step itself.
  const q = useQuery({ queryKey: ["tournament-arenas", d.sport], queryFn: () => bookedFor(d.sport) });
  const code = q.error instanceof ApiError ? q.error.code : "server_error";
  const word = en.sport[d.sport].toLowerCase();
  // Arenas found by search come first, then the ones they booked (an arena in both shows once, at the top).
  const found = d.found.filter((a) => a.sport === d.sport);
  const listed = [...found, ...(q.data ?? []).filter((a) => !found.some((f) => f.id === a.id))];
  const never = q.isSuccess && listed.length === 0;
  const pick = (a: Arena) => { patch({ arena: a.id, found: [a, ...d.found.filter((x) => x.id !== a.id)] }); setFinding(false); };
  return (
    <>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.arena}</SectionLabel>
        {q.isPending ? <RowsSkeleton rows={3} height={72} /> : q.isError ? (
          <Banner tone={code === "offline" ? "offline" : "warning"} action={en.actions.retry} onAction={() => void q.refetch()}>{code === "offline" ? en.common.offlineTitle : C.arenasFailed}</Banner>
        ) : never ? (
          <Rise key="never" style={{ gap: stack.item }}>
            <T v="body" tone="secondary">{C.neverBooked(word)}</T>
            <ArenaSearch sport={d.sport} selected={d.arena} onPick={pick} />
          </Rise>
        ) : (
          <View style={{ gap: space[2] }}>
            {listed.map((a) => <Settled key={a.id}><ArenaRow a={a} selected={d.arena === a.id} onPress={() => patch({ arena: a.id })} /></Settled>)}
            <FindArenaRow sport={d.sport} onPress={() => setFinding(true)} />
          </View>
        )}
        {q.isError && <FindArenaRow sport={d.sport} onPress={() => setFinding(true)} />}
        <ChoiceRow label={C.decideLater} note={C.decideLaterNote} selected={d.arena === ""} onPress={() => patch({ arena: "" })} />
      </View>
      <ArenaSearchSheet open={finding} onClose={() => setFinding(false)} sport={d.sport} selected={d.arena} onPick={pick} />
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.starts}</SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
          {DAYS.map((x) => <Chip key={x} selected={d.date === x} onPress={() => patch({ date: x })}>{day(noon(x))}</Chip>)}
        </ScrollView>
      </View>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.kickoff}</SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
          {TIMES.map((x) => <Chip key={x} selected={d.time === x} onPress={() => patch({ time: x })}>{time(x)}</Chip>)}
        </ScrollView>
      </View>
      <Row style={{ gap: space[3] }}>
        <Icon name="calendar" size={20} color={c.text.secondary} />
        <T v="body" tone="secondary" style={{ flex: 1 }}>{C.every(weekday(noon(d.date)), time(d.time))}</T>
      </Row>
    </>
  );
}

function Joining({ d, patch }: StepProps) {
  return (
    <>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.joining}</SectionLabel>
        <View style={{ gap: space[2] }}>
          <ChoiceRow label={C.invite} note={C.inviteNote} selected={d.privacy === "invite"} onPress={() => patch({ privacy: "invite" })} />
          <ChoiceRow label={C.open} note={C.openNote} selected={d.privacy === "open"} onPress={() => patch({ privacy: "open" })} />
        </View>
      </View>
      <View style={{ gap: stack.item }}>
        <SectionLabel>{C.fee}</SectionLabel>
        <SegmentedControl label={C.fee} value={d.paid ? "paid" : "free"} onChange={(v) => patch({ paid: v === "paid" })} options={[{ value: "free", label: C.fees.free }, { value: "paid", label: C.fees.paid }]} />
        {d.paid && (
          <Rise style={{ marginTop: space[2] }}>
            <Input label={C.amount} prefix="₦" value={d.amount} onChangeText={(x) => patch({ amount: x.replace(/\D/g, "").slice(0, 7) })} keyboardType="number-pad" helper={C.feeNote} />
          </Rise>
        )}
      </View>
    </>
  );
}

/** Made: the link first (it's what the headline asks for), then the tournament in one group, then Add teams. */
function Created({ t, onAdd, onClose }: { t: Tournament; onAdd: () => void; onClose: () => void }) {
  const arena = arenaOf(t);
  return (
    <Shell bar={<BottomBar><Button variant="primary" onPress={onAdd}>{C.addTeams}</Button></BottomBar>}>
      <Screen bottom="bar">
        <TopBar onBack={onClose} />
        <Rise style={{ gap: stack.block, marginTop: space[3] }}>
          <T v="displayM" accessibilityRole="header">{C.createdHead}</T>
          <View style={{ gap: stack.item }}>
            {/* The card the link unfurls into: what the friends will see. */}
            <SharePreview item={shareFor.tournament(t)} />
            <InviteLink url={inviteUrl(t)} onCopy={() => void copyInvite(t)} onShare={() => shareOnWhatsApp(t)} />
          </View>
          <Group>
            <View style={{ padding: space[5], gap: stack.pair }}>
              <T v="titleM">{t.name}</T>
              {groupLine(t) ? <T v="body" tone="secondary">{groupLine(t)}</T> : null}
            </View>
            <GroupRow label={en.tournaments.format} value={formatLine(t)} />
            <GroupRow label={R.when} value={everyLine(t)} />
            <GroupRow label={en.tournaments.venue} value={arena ? arenaName(arena) : R.tbd} />
            <GroupRow label={en.tournaments.fee} value={feeLabel(t)} />
          </Group>
        </Rise>
      </Screen>
    </Shell>
  );
}
