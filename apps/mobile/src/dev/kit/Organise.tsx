// Kit parts for tournaments players run (P28, P29; owner, 22 Dec 2026, 12:56) and the expandable bracket (owner's team
// meeting, 22 Dec 2026): the stepper, the choice row, the fixture row, the invite link and the bracket full screen.
// Shown inside "Tournaments and feed". Studio tooling: spec labels are spec words; the parts speak the product's copy.
import { useState } from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { en } from "@arena/copy";
import { ARENAS } from "@arena/mocks";
import { BracketSheet, Button, ChoiceRow, FixtureRow, InviteLink, Rows, Row, Stepper, T, c, photoUri, radius, space } from "@arena/ui-native";
import { ArenaFinder, ArenaRow, ArenaSearchSheet, FindArenaRow, type Found } from "@/features/tournaments/ArenaSearch";
import { Spec } from "./parts";

const R = en.tournaments.run;
const NEAR = ARENAS.filter((a) => a.sport === "football5").slice(0, 3);
const FIND_STATES: [string, Found][] = [
  ["Results · nearest first", { kind: "results", items: NEAR }],
  ["Loading", { kind: "loading" }],
  ["No match", { kind: "none", q: "Ibadan" }],
  ["No arenas of this sport", { kind: "empty" }],
  ["Offline", { kind: "offline" }],
];
const ROUNDS = [
  { name: "Quarter-finals", matches: [
    { id: "q1", a: { name: "Office Ballers", score: 3 }, b: { name: "Legal Eagles", score: 1 }, winner: "a" as const },
    { id: "q2", a: { name: "Finance FC", score: 2 }, b: { name: "Ops Rovers", score: 2 }, winner: "b" as const },
  ] },
  { name: "Semi-finals", matches: [
    { id: "s1", a: { name: "Design XI" }, b: { name: "Office Ballers" } },
    { id: "s2", a: { name: "Sales United" }, b: { name: "Ops Rovers" } },
  ] },
  { name: "Final", matches: [{ id: "f", a: { name: R.tbd }, b: { name: R.tbd } }] },
];

export function OrganiseKit() {
  const [teams, setTeams] = useState(3);
  const [goals, setGoals] = useState(2);
  const [pick, setPick] = useState("arena_06");
  const [open, setOpen] = useState(false);
  const [finding, setFinding] = useState(false);
  const [found, setFound] = useState("");
  const [text, setText] = useState("");
  return (
    <>
      <Spec label="Stepper · teams 3 to 16 (minus stops at 3) · a score, size l">
        <Row style={{ justifyContent: "space-between" }}>
          <T v="bodyStrong">{en.tournaments.create.teams}</T>
          <Stepper value={teams} min={3} max={16} onChange={setTeams} label={en.tournaments.create.teams} lessLabel={R.less(en.tournaments.create.teams)} moreLabel={R.more(en.tournaments.create.teams)} />
        </Row>
        <Row style={{ justifyContent: "space-between" }}>
          <T v="bodyStrong">Office Ballers</T>
          <Stepper size="l" value={goals} min={0} max={99} onChange={setGoals} label={R.scoreOf("Office Ballers")} lessLabel={R.less("Goals")} moreLabel={R.more("Goals")} />
        </Row>
      </Spec>
      <Spec label="Choice row · chosen (selected tone, tick) · not chosen · with a photo">
        <ChoiceRow label="Pitch A · Ikeja Turf" note="Ikeja · ₦15,000/hr" selected={pick === "arena_06"} onPress={() => setPick("arena_06")}
          leading={<Image source={photoUri("/tiles/pitch-lights.jpg")} style={{ width: 48, height: 48, borderRadius: radius.xs }} contentFit="cover" />} />
        <ChoiceRow label={en.tournaments.create.decideLater} note={en.tournaments.create.decideLaterNote} selected={pick === ""} onPress={() => setPick("")} />
      </Spec>
      <Spec label="Find another arena · after the arenas you booked, before Decide later · opens the search sheet · the search icon sits where the photo does">
        {NEAR[0] && <ArenaRow a={NEAR[0]} selected={found === NEAR[0].id} onPress={() => setFound(NEAR[0]!.id)} />}
        <FindArenaRow sport="football5" onPress={() => setFinding(true)} />
        <ChoiceRow label={en.tournaments.create.decideLater} note={en.tournaments.create.decideLaterNote} selected={false} onPress={() => {}} />
      </Spec>
      <Spec label="Arena search · the field, then the states under it · on the step itself for a player who has never booked, in the sheet for the rest">
        <T v="caption" tone="secondary">{en.tournaments.create.neverBooked("5-a-side")}</T>
        {FIND_STATES.map(([label, state]) => (
          <View key={label} style={{ gap: space[3] }}>
            <T v="label" tone="secondary">{label}</T>
            <ArenaFinder sport="football5" text={state.kind === "none" ? "Ibadan" : state.kind === "results" ? text : ""} onText={setText} found={state} selected={found} onPick={(a) => setFound(a.id)} />
          </View>
        ))}
      </Spec>
      <ArenaSearchSheet open={finding} onClose={() => setFinding(false)} sport="football5" selected={found} onPick={(a) => { setFound(a.id); setFinding(false); }} />
      <Spec label="Fixture row · to play, with Add score · played · a draw · your team in semibold">
        <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}>
          <Rows inset={space[5]}>
            <FixtureRow a={{ name: "Office Ballers" }} b={{ name: "Finance FC" }} yourTeam="Office Ballers" meta="Fri 9 Jan · 6 pm" action={R.addScore} onPress={() => {}} />
            <FixtureRow a={{ name: "Sales United", score: 3 }} b={{ name: "Design XI", score: 1 }} winner="a" meta="Fri 2 Jan · 7 pm" />
            <FixtureRow a={{ name: "Ops Rovers", score: 2 }} b={{ name: "Legal Eagles", score: 2 }} winner="a" draw meta="Fri 2 Jan · 8 pm" />
          </Rows>
        </View>
      </Spec>
      <Spec label="Invite link · Copy turns to Copied · Share on WhatsApp">
        <InviteLink url="arena.ng/t/bw5s24" onCopy={() => {}} onShare={() => {}} />
      </Spec>
      <Spec label="Bracket full screen · your team's games a step up · Share beside Close · swipe down to close">
        <Button variant="secondary" size="m" full={false} icon="open" onPress={() => setOpen(true)}>{en.tournaments.full.expand}</Button>
      </Spec>
      <BracketSheet open={open} onClose={() => setOpen(false)} title="Office 5s Cup" rounds={ROUNDS} yourTeam="Office Ballers" onShare={() => {}} />
    </>
  );
}
