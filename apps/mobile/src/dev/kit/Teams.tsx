// Teams (owner, 23 Dec 2026: players create and edit teams; every team has an avatar, shown the same everywhere): the
// avatar in its three kinds (photo, badge, initials) at 24 · 32 · 40 · 64 · 96, the six badge shapes and five tones, the
// avatar editor, a team row, a member row, an upcoming game, the team link, the confirm sheet, the empty state and the
// skeleton; then the tournament parts that draw a team (bracket, table, fixtures, live score) with each kind showing.
// Studio tooling: spec labels are spec words; the parts speak the product's copy.
import { useState, type ReactNode } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { BADGE_SHAPES, CREST_TONES, type TeamAvatarData } from "@arena/api";
import { Bracket, Button, EmptyState, FixtureRow, LiveScore, MEMBER_ROW_INSET, MemberRow, Rows, StandingsTable, TEAM_ROW_INSET, TeamAvatar, TeamAvatarBlank, TeamAvatarStack, TeamRow, c, radius, space } from "@arena/ui-native";
import { FRESH_AVATAR, toAvatar, type AvatarDraft } from "@/features/teams/avatar";
import { AvatarEditor, ConfirmSheet, GameRow, TeamLink, TeamSkeleton, TeamsSkeleton } from "@/features/teams/parts";
import { Section, Spec } from "./parts";

const SIZES = [24, 32, 40, 64, 96] as const;
const NAME = "Surulere Stars";
const KINDS: ReadonlyArray<{ label: string; avatar: TeamAvatarData }> = [
  { label: "Photo", avatar: { kind: "image", url: "/tiles/pitch-lights.jpg" } },
  { label: "Badge", avatar: { kind: "badge", shape: "shield", tone: "pitch" } },
  { label: "Initials", avatar: { kind: "initials", tone: "pitch" } },
];

const List = ({ children, inset }: { children: ReactNode; inset: number }) => (
  <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}><Rows inset={inset}>{children}</Rows></View>
);

export function TeamsKit() {
  const [draft, setDraft] = useState<AvatarDraft>({ ...FRESH_AVATAR, kind: "badge" });
  const [confirm, setConfirm] = useState<"leave" | "delete" | null>(null);
  const C = en.teams.confirm;
  return (
    <Section title="Teams" note="One avatar everywhere: photo, else badge, else initials · solid tones · rows · editor">
      <Spec label="Team avatar · photo, badge, initials, at 24 · 32 · 40 · 64 · 96 (initials drop to one letter at 24)">
        {KINDS.map((k) => (
          <View key={k.label} style={{ flexDirection: "row", alignItems: "flex-end", gap: space[4] }}>
            {SIZES.map((s) => <TeamAvatar key={s} name={NAME} avatar={k.avatar} size={s} />)}
          </View>
        ))}
      </Spec>
      <Spec label="Badge shapes · shield · circle · hexagon · pennant · diamond · arch, with the initials" wrap>
        {BADGE_SHAPES.map((shape, i) => <TeamAvatar key={shape} name="Office Ballers" size={64} avatar={{ kind: "badge", shape, tone: CREST_TONES[i % CREST_TONES.length]! }} />)}
      </Spec>
      <Spec label="Badge shapes · with the sport's icon" wrap>
        {BADGE_SHAPES.map((shape, i) => <TeamAvatar key={shape} name="Office Ballers" sport={i % 2 ? "basketball" : "football5"} size={64} avatar={{ kind: "badge", shape, tone: CREST_TONES[(i + 2) % CREST_TONES.length]!, mark: "sport" }} />)}
      </Spec>
      <Spec label="Initials tones · pitch · night · chalk · mint · stone (never Signal, never red)" wrap>
        {CREST_TONES.map((tone) => <TeamAvatar key={tone} name="Ajah Rovers" size={64} avatar={{ kind: "initials", tone }} />)}
        <TeamAvatarBlank size={64} />
      </Spec>
      <Spec label="Entries · a tournament's teams, then +n">
        <TeamAvatarStack teams={["Yaba Ballers", "Surulere Stars", "Lekki FC", "Ikeja United", "Festac Kings"]} total={16} more={en.tournaments.more} />
      </Spec>

      <Spec label="Avatar editor · initials, badge or photo · the preview follows">
        <View style={{ alignItems: "center", paddingVertical: space[2] }}><TeamAvatar name={NAME} sport="football5" size={96} avatar={toAvatar(draft)} /></View>
        <AvatarEditor name={NAME} sport="football5" value={draft} onChange={setDraft} />
      </Spec>

      <Spec label="Team rows · Your teams">
        <List inset={TEAM_ROW_INSET}>
          <TeamRow name="Surulere Stars" avatar={{ kind: "badge", shape: "shield", tone: "pitch" }} sport="football5" line={en.teams.line(en.sport.football5, 8)} onPress={() => {}} />
          <TeamRow name="Office Ballers" avatar={{ kind: "image", url: "/tiles/hoops-night.jpg" }} sport="basketball" line={en.teams.line(en.sport.basketball, 10)} onPress={() => {}} />
          <TeamRow name="Padel Pairs" avatar={{ kind: "initials", tone: "mint" }} sport="padel" line={en.teams.line(en.sport.padel, 2)} onPress={() => {}} />
        </List>
      </Spec>
      <Spec label="Member rows · captain (star and word) · you · member · with options (the captain editing)">
        <List inset={MEMBER_ROW_INSET}>
          <MemberRow name="Tobi Adeyemi" role="captain" roleLabel={en.teams.roles.captain} you={en.teams.you} />
          <MemberRow name="Seun Bakare" role="member" roleLabel={en.teams.roles.member} />
          <MemberRow name="Chidi Okafor" role="member" roleLabel={en.teams.roles.member} onPress={() => {}} label={en.teams.options("Chidi Okafor")} />
        </List>
      </Spec>
      <Spec label="Upcoming games · a booking, a tournament match">
        <List inset={space[5]}>
          <GameRow title="Pitch B · Legends Court" line="Tue 27 Dec · 8 pm to 9 pm" onPress={() => {}} />
          <GameRow title={en.teams.page.versus("Ojuelegba FC", "Surulere 5s")} line="Fri 26 Dec · 9:40 am" onPress={() => {}} />
        </List>
      </Spec>
      <Spec label="Team link · Copy">
        <TeamLink url="arena.ng/s/team/team_1" onCopy={() => {}} />
      </Spec>
      <Spec label="Confirm · leave (plain) · delete (the one red moment)" wrap>
        <Button variant="secondary" size="m" full={false} onPress={() => setConfirm("leave")}>{en.teams.page.leave}</Button>
        <Button variant="secondary" size="m" full={false} onPress={() => setConfirm("delete")}>{en.teams.edit.delete}</Button>
      </Spec>
      <ConfirmSheet open={confirm === "leave"} onClose={() => setConfirm(null)} head={C.leave.head(NAME)} body={C.leave.body} go={C.leave.go} keep={C.leave.stay} onGo={() => setConfirm(null)} />
      <ConfirmSheet open={confirm === "delete"} onClose={() => setConfirm(null)} danger head={C.delete.head(NAME)} body={C.delete.body} go={C.delete.go} keep={C.delete.keep} onGo={() => setConfirm(null)} />
      <Spec label="Empty · Your teams">
        <EmptyState art="pin" title={en.teams.empty.title} body={en.teams.empty.body} />
      </Spec>
      <Spec label="Loading · Your teams, then a team page">
        <TeamsSkeleton />
        <TeamSkeleton />
      </Spec>

      <Spec label="In a tournament · bracket, with a photo, a badge and initials">
        <Bracket label="Surulere 5s Cup bracket" yourTeam="Yaba Ballers" rounds={[
          { name: "Semi-finals", matches: [
            { id: "s1", a: { name: "Yaba Ballers", score: 1 }, b: { name: "Surulere Stars", score: 1 }, live: true },
            { id: "s2", a: { name: "Ajah Rovers", score: 2 }, b: { name: "VI Select", score: 0 }, winner: "a" },
          ] },
          { name: "Final", matches: [{ id: "f", a: { name: "Winner SF1" }, b: { name: "Ajah Rovers" } }] },
        ]} />
      </Spec>
      <Spec label="In a tournament · standings">
        <StandingsTable label="Group A" yourTeam="Yaba Ballers" rows={[
          { pos: 1, team: "Surulere Stars", p: 3, w: 2, d: 1, l: 0, gd: 5, pts: 7 },
          { pos: 2, team: "Yaba Ballers", p: 3, w: 2, d: 0, l: 1, gd: 3, pts: 6 },
          { pos: 3, team: "Lekki FC", p: 3, w: 1, d: 0, l: 2, gd: -2, pts: 3 },
          { pos: 4, team: "Ikeja United", p: 3, w: 0, d: 1, l: 2, gd: -6, pts: 1 },
        ]} />
      </Spec>
      <Spec label="In a tournament · fixtures and results · live score">
        <List inset={0}>
          <FixtureRow a={{ name: "Yaba Ballers" }} b={{ name: "Festac Kings" }} yourTeam="Yaba Ballers" meta="Fri 9 Jan · 6 pm" action={en.tournaments.run.addScore} onPress={() => {}} />
          <FixtureRow a={{ name: "Lekki FC", score: 3 }} b={{ name: "Magodo FC", score: 1 }} winner="a" meta="Fri 2 Jan · 7 pm" />
        </List>
        <LiveScore home="Yaba Ballers" away="Surulere Stars" homeScore={1} awayScore={1} live status={en.tournaments.live(54)} yourTeam="Yaba Ballers" label="Yaba Ballers 1, Surulere Stars 1" />
      </Spec>
    </Section>
  );
}
