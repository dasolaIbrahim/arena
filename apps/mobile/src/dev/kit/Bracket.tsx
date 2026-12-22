// The bracket tree in the phone kit (owner, 22 Dec 2026: the two posters for arena tournaments, and "this expanded view
// is supposed to show the entire thing at a glance"): fitted at eight teams with a champion, fitted at sixteen (two
// sections of three rounds, the final under them), and a league's results list. The inline row is the Bracket above.
import { useState } from "react";
import { View } from "react-native";
import { BracketTree, ResultsList, T, space, type Round } from "@arena/ui-native";

const done = (id: string, a: string, x: number, b: string, y: number) => ({ id, a: { name: a, score: x }, b: { name: b, score: y }, winner: x > y ? ("a" as const) : ("b" as const) });

const EIGHT: Round[] = [
  { name: "Quarter-finals", matches: [done("q1", "Yaba Ballers", 3, "Lekki FC", 1), done("q2", "Surulere Stars", 2, "Ikeja United", 0), done("q3", "Festac Kings", 0, "Ajah Rovers", 1), done("q4", "VI Select", 4, "Magodo FC", 2)] },
  { name: "Semi-finals", matches: [done("s1", "Yaba Ballers", 2, "Surulere Stars", 1), done("s2", "Ajah Rovers", 0, "VI Select", 2)] },
  { name: "Final", matches: [done("f", "Yaba Ballers", 3, "VI Select", 2)] },
];

const TEAMS = ["Akoka FC", "Sabo Stars", "Onike Boys", "Iwaya Kings", "Jibowu Juniors", "Ebute Metta", "Ojuelegba FC", "Aguda United", "Lawanson Lions", "Bode Thomas XI", "Itire Rovers", "Ijesha Boys", "Masha Mavericks", "Kilo Kings", "Ogba Boys", "Alausa XI"];
const SIXTEEN: Round[] = [
  { name: "Round of 16", matches: Array.from({ length: 8 }, (_, i) => done(`r${i}`, TEAMS[i * 2]!, 2, TEAMS[i * 2 + 1]!, i % 2)) },
  { name: "Quarter-finals", matches: Array.from({ length: 4 }, (_, i) => ({ id: `q${i}`, a: { name: TEAMS[i * 4]! }, b: { name: TEAMS[i * 4 + 2]! }, live: i === 1 })) },
  { name: "Semi-finals", matches: [{ id: "s1", a: { name: "Winner QF1" }, b: { name: "Winner QF2" } }, { id: "s2", a: { name: "Winner QF3" }, b: { name: "Winner QF4" } }] },
  { name: "Final", matches: [{ id: "f", a: { name: "Winner SF1" }, b: { name: "Winner SF2" } }] },
];

const LEAGUE: Round[] = [
  { name: "Matchday 1", matches: [done("m1", "Office Ballers", 3, "Legal Eagles", 1), { id: "m2", a: { name: "Finance FC", score: 2 }, b: { name: "Design XI", score: 2 } }, done("m3", "Sales United", 1, "Ops Rovers", 0)] },
  { name: "Matchday 2", matches: [{ id: "m4", a: { name: "Design XI", score: 0 }, b: { name: "Office Ballers", score: 1 }, live: true }, { id: "m5", a: { name: "Legal Eagles" }, b: { name: "Ops Rovers" } }, { id: "m6", a: { name: "Finance FC" }, b: { name: "Sales United" } }] },
];

export function BracketKit() {
  const [w, setW] = useState(0);
  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ gap: space[8] }}>
      {w > 0 && (
        <>
          <View style={{ gap: space[4] }}>
            <T v="label" tone="secondary">Fitted · 8 teams · the expanded sheet</T>
            <BracketTree label="Surulere 5s Cup" rounds={EIGHT} yourTeam="Yaba Ballers" width={w} tone="base" />
          </View>
          <View style={{ gap: space[4] }}>
            <T v="label" tone="secondary">Fitted · 16 teams · two sections, then the final</T>
            <BracketTree label="Lagos 5s Cup" rounds={SIXTEEN} yourTeam="Iwaya Kings" width={w} tone="base" />
          </View>
          <View style={{ gap: space[4] }}>
            <T v="label" tone="secondary">League · results, matchday by matchday</T>
            <ResultsList label="Office 5s League" rounds={LEAGUE} yourTeam="Office Ballers" tone="base" />
          </View>
        </>
      )}
    </View>
  );
}
