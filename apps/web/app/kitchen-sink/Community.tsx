import { Bracket, FeedPost, StandingsTable, TournamentCard } from "@arena/ui-web";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

export function Community() {
  return (
    <Section id="community" title="Tournaments and feed" note="Road to the final · your team on the quiet tone">
      <div className={s.phones}>
        <Spec label="Tournament · open"><div className={s.phone}><TournamentCard name="Surulere 5s Cup" sport="football5" dates="Sat 10 Jan to Sun 11 Jan" fee="₦25,000 a team" taken={10} total={16} status="open" onOpen={() => {}} /></div></Spec>
        <Spec label="Tournament · few spots · ongoing"><div className={s.phone}>
          <TournamentCard name="Yaba Hoops Night" sport="basketball" dates="Fri 16 Jan" fee="₦15,000 a team" taken={7} total={8} status="few" onOpen={() => {}} />
          <TournamentCard name="Ikoyi Padel Open" sport="padel" dates="Today" fee="₦20,000 a pair" taken={12} total={12} status="ongoing" />
        </div></Spec>
        <Spec label="Feed · photo · video (tap to load)"><div className={s.phone}>
          <FeedPost user={{ name: "Kemi Bello" }} arena="Pitch A · Legends Court" time="2 h" media={{ kind: "video", url: "", alt: "Last-minute winner at Legends Court", poster: "/tiles/night-stride.jpg" }} caption="Last kick of the game. Yaba Ballers take it 4-3." likes={48} onShare={() => {}} />
        </div></Spec>
      </div>
      <div className={s.specs}>
        <Spec label="Bracket · live semi-final" wide>
          <Bracket label="Surulere 5s Cup bracket" yourTeam="Yaba Ballers" rounds={[
            { name: "Quarter-finals", matches: [
              { id: "q1", a: { name: "Yaba Ballers", score: 3 }, b: { name: "Lekki FC", score: 1 }, winner: "a" },
              { id: "q2", a: { name: "Surulere Stars", score: 2 }, b: { name: "Ikeja United", score: 2 }, winner: "a" },
              { id: "q3", a: { name: "Festac Kings", score: 0 }, b: { name: "Ajah Rovers", score: 1 }, winner: "b" },
              { id: "q4", a: { name: "VI Select", score: 4 }, b: { name: "Magodo FC", score: 2 }, winner: "a" },
            ] },
            { name: "Semi-finals", matches: [
              { id: "s1", a: { name: "Yaba Ballers", score: 1 }, b: { name: "Surulere Stars", score: 1 }, live: true },
              { id: "s2", a: { name: "Ajah Rovers" }, b: { name: "VI Select" } },
            ] },
            { name: "Final", matches: [{ id: "f", a: { name: "To be decided" }, b: { name: "To be decided" } }] },
          ]} />
        </Spec>
        <Spec label="Standings" wide>
          <div className={s.col}>
            <StandingsTable label="Group A" yourTeam="Yaba Ballers" rows={[
              { pos: 1, team: "Surulere Stars", p: 3, w: 2, d: 1, l: 0, gd: 5, pts: 7 },
              { pos: 2, team: "Yaba Ballers", p: 3, w: 2, d: 0, l: 1, gd: 3, pts: 6 },
              { pos: 3, team: "Lekki FC", p: 3, w: 1, d: 0, l: 2, gd: -2, pts: 3 },
              { pos: 4, team: "Ikeja United", p: 3, w: 0, d: 1, l: 2, gd: -6, pts: 1 },
            ]} />
          </div>
        </Spec>
      </div>
    </Section>
  );
}
