// Teams on the web kit (owner, 23 Dec 2026: "each teams should have their own avatar, with either their badge, or an
// image, or initials"): the avatar in its three kinds at 24 · 32 · 40 · 64 · 96, the six badge shapes and five tones, and the
// tournament parts that draw a team (bracket, standings) with each kind showing. The phone's own are in the phone kit.
import { BADGE_SHAPES, CREST_TONES, type TeamAvatarData } from "@arena/api";
import { Bracket, StandingsTable, TeamAvatar, TeamAvatarBlank } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const SIZES = [24, 32, 40, 64, 96] as const;
const NAME = "Surulere Stars";
const KINDS: ReadonlyArray<{ label: string; avatar: TeamAvatarData }> = [
  { label: "Photo", avatar: { kind: "image", url: "/tiles/pitch-lights.jpg" } },
  { label: "Badge", avatar: { kind: "badge", shape: "shield", tone: "pitch" } },
  { label: "Initials", avatar: { kind: "initials", tone: "pitch" } },
];

export function TeamsKit() {
  return (
    <Section id="teams" title="Teams" note="One avatar everywhere: photo, else badge, else initials · solid tones, no gradients">
      <div className={s.specs}>
        <Spec label="Team avatar · photo, badge, initials, at 24 · 32 · 40 · 64 · 96 (initials drop to one letter at 24)" wide>
          <div className={s.col}>
            {KINDS.map((k) => (
              <div key={k.label} style={{ display: "flex", alignItems: "flex-end", gap: "var(--space-4)" }}>
                {SIZES.map((size) => <TeamAvatar key={size} name={NAME} avatar={k.avatar} size={size} />)}
              </div>
            ))}
          </div>
        </Spec>
        <Spec label="Badge shapes · shield · circle · hexagon · pennant · diamond · arch, with the initials, then the sport's icon" wide>
          <div className={s.col}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
              {BADGE_SHAPES.map((shape, i) => <TeamAvatar key={shape} name="Office Ballers" size={64} avatar={{ kind: "badge", shape, tone: CREST_TONES[i % CREST_TONES.length]! }} />)}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
              {BADGE_SHAPES.map((shape, i) => <TeamAvatar key={shape} name="Office Ballers" sport={i % 2 ? "basketball" : "football5"} size={64} avatar={{ kind: "badge", shape, tone: CREST_TONES[(i + 2) % CREST_TONES.length]!, mark: "sport" }} />)}
            </div>
          </div>
        </Spec>
        <Spec label="Initials tones · pitch · night · chalk · mint · stone (never Signal, never red) · a side not known yet" wide>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--space-4)" }}>
            {CREST_TONES.map((tone) => <TeamAvatar key={tone} name="Ajah Rovers" size={64} avatar={{ kind: "initials", tone }} />)}
            <TeamAvatarBlank size={64} />
          </div>
        </Spec>
        <Spec label="In a tournament · bracket" wide>
          <Bracket label="Surulere 5s Cup bracket" yourTeam="Yaba Ballers" rounds={[
            { name: "Semi-finals", matches: [
              { id: "s1", a: { name: "Yaba Ballers", score: 1 }, b: { name: "Surulere Stars", score: 1 }, live: true },
              { id: "s2", a: { name: "Ajah Rovers", score: 2 }, b: { name: "VI Select", score: 0 }, winner: "a" },
            ] },
            { name: "Final", matches: [{ id: "f", a: { name: "To be decided" }, b: { name: "Ajah Rovers" } }] },
          ]} />
        </Spec>
        <Spec label="In a tournament · standings" wide>
          <StandingsTable label="Group A" yourTeam="Yaba Ballers" rows={[
            { pos: 1, team: "Surulere Stars", p: 3, w: 2, d: 1, l: 0, gd: 5, pts: 7 },
            { pos: 2, team: "Yaba Ballers", p: 3, w: 2, d: 0, l: 1, gd: 3, pts: 6 },
            { pos: 3, team: "Lekki FC", p: 3, w: 1, d: 0, l: 2, gd: -2, pts: 3 },
            { pos: 4, team: "Ikeja United", p: 3, w: 0, d: 1, l: 2, gd: -6, pts: 1 },
          ]} />
        </Spec>
      </div>
    </Section>
  );
}
