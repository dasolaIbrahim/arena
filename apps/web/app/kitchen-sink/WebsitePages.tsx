"use client";
// The four website pages' pieces (23 Dec 2026), from apps/web/features/site/pages/ (direction §21): janeb's hero
// headline with its live controls (the switch at type size, the slot pill, the naira chip, the pin pill, the note and
// its drawn arrow, the profile pill), then the new parts of /players/, /owners/, /tournaments/ and /about/.
// Each runs here as it does on the pages; the heroes sit at a smaller poster size so they fit a card. The phone and
// browser frames play their flows through the site's one LiveScreen.
import { useState, type CSSProperties, type ReactNode } from "react";
import { en, site } from "@arena/copy";
import { naira } from "@arena/format";
import { ARENAS, ME } from "@arena/mocks";
import { pictureSrc, useReduceMotion } from "../../features/site/motion";
import { ContactPill, Values } from "../../features/site/pages/About";
import {
  BigSwitch, CourtsGround, FloodlightGround, FormatGround, NairaChip, Note, PersonPill, PinPill, Row, Slot, SlotPill, SwapWord, Word, useBeat,
  type SlotState,
} from "../../features/site/pages/Heroes";
import { EscrowLine, RefundDial } from "../../features/site/pages/money";
import { Browser, Choice, Closing, LayFlat, Odometer, Phone, PillLink, SideNote, Stack, shows } from "../../features/site/pages/parts";
import { Awards, Bracket, ResultsCard, Standings, TypeRows } from "../../features/site/pages/play";
import hero from "../../features/site/pages/hero.module.css";
import pages from "../../features/site/pages/pages.module.css";
import { Section, Spec } from "./Section";
import s from "./ks.module.css";

const UI = site.pagesUi;
const LEGENDS = ARENAS[0]!;
/** The page's hero is 32 to 120 px; in a kit card it runs a size smaller, so both lines sit whole. */
const BIG = "clamp(calc(var(--type-display-m-size) + var(--space-2)), 5.4vw, calc(var(--type-display-xl-size) * 1.45))";
const SMALL = "calc(var(--type-display-m-size) + var(--space-2))";
const pill: CSSProperties = {
  justifySelf: "start", minHeight: "var(--layout-tap-target-min)", padding: "0 var(--space-5)", borderRadius: "var(--radius-pill)",
  border: 0, background: "var(--color-surface-raised)", color: "var(--color-text-primary)", cursor: "pointer",
};

/** The hero's own frame and type, at kit size (the controls are sized in em, like the words around them). */
function HeroBox({ size, ground, plain, children }: { size: string; ground?: ReactNode; plain?: boolean; children: ReactNode }) {
  return (
    <div className={hero.hero} style={{ minHeight: 0, width: "100%", borderRadius: "var(--radius-lg)", ...(plain ? { paddingBlock: "var(--space-8)" } : {}), "--hero-size": size } as CSSProperties}>
      {ground}
      <div className={hero.stage}>{children}</div>
    </div>
  );
}

/** Players: Lights [switch] on / Play [slot pill] tonight, with the profile pill, the note and the floodlights behind. */
function PlayersDemo() {
  const H = UI.players.hero;
  const reduce = useReduceMotion();
  const [on, setOn] = useState(false);
  const [landed, onIn] = useBeat(reduce);
  const slot: SlotState = on ? "live" : landed ? "booked" : "free";
  return (
    <HeroBox size={BIG} ground={<FloodlightGround on={on} />}>
      <PersonPill name={ME.name} role={H.role(ME.area ?? "Lagos")} photo={pictureSrc("ball-head", 480)} position="58% 16%" zoom={1.9} live />
      <div className={hero.headline}>
        <Row>
          <Word k={0}>{H.top[0]!}</Word>
          <Slot k={1} note={<Note>{H.note}</Note>}><BigSwitch checked={on} onChange={setOn} label={H.switchLabel} /></Slot>
          <Word k={2}>{H.top[1]!}</Word>
        </Row>
        <Row>
          <Word k={3} bold>{H.bottom[0]!}</Word>
          <Slot k={4} hidden onIn={onIn}><SlotPill state={slot} words={H.slot} /></Slot>
          <Word k={5}>{H.bottom[1]!}</Word>
        </Row>
      </div>
      <p className={hero.line}>{site.players.hero.line}</p>
    </HeroBox>
  );
}

/** Owners: Go [switch] live / Paid [₦] daily; each switch-on drops the sign again (a payout landing). */
function OwnersDemo() {
  const H = UI.owners.hero;
  const [on, setOn] = useState(false);
  const [drops, setDrops] = useState(0);
  const flip = (v: boolean) => { setOn(v); if (v) setDrops((n) => n + 1); };
  return (
    <HeroBox size={SMALL} ground={<FloodlightGround on={on} />} plain>
      <PersonPill name={LEGENDS.venueName ?? LEGENDS.name} role={site.inline([LEGENDS.name, LEGENDS.area])} photo={pictureSrc("court-floodlight", 640)} position="50% 40%" place live={on} />
      <div className={hero.headline} style={{ marginTop: "var(--space-6)" }}>
        <Row>
          <Word k={0}>{H.top[0]!}</Word>
          <Slot k={1}><BigSwitch checked={on} onChange={flip} label={H.switchLabel} /></Slot>
          <Word k={2}>{H.top[1]!}</Word>
        </Row>
        <Row>
          <Word k={3} bold>{H.bottom[0]!}</Word>
          <Slot k={4} hidden onIn={() => setDrops((n) => (n === 0 ? 1 : n))}><NairaChip drops={drops} /></Slot>
          <Word k={5}>{H.bottom[1]!}</Word>
        </Row>
      </div>
    </HeroBox>
  );
}

/** Tournaments: League [format switch] knockout; the words trade weight, the chosen shape behind steps up a tone. */
function TournamentsDemo() {
  const H = UI.tournaments.hero;
  const [knockout, setKnockout] = useState(false);
  return (
    <HeroBox size={SMALL} ground={<FormatGround knockout={knockout} />} plain>
      <div className={hero.headline} style={{ marginTop: 0 }}>
        <Row>
          <SwapWord k={0} on={!knockout} toward="end">{H.top[0]!}</SwapWord>
          <Slot k={1}><BigSwitch checked={knockout} onChange={setKnockout} label={H.switchLabel} format /></Slot>
          <SwapWord k={2} on={knockout} toward="start">{H.top[1]!}</SwapWord>
        </Row>
        <Row>
          <Word k={3} bold>{H.bottom[0]!}</Word>
          <Word k={4}>{H.bottom[1]!}</Word>
        </Row>
      </div>
    </HeroBox>
  );
}

/** About: The home of / local [pin pill] sport; the pin runs through the six statuses and rests on Live. */
function AboutDemo() {
  const H = UI.about.hero;
  const [run, setRun] = useState(0);
  return (
    <HeroBox size={SMALL} ground={<CourtsGround />} plain>
      <div className={hero.headline} style={{ marginTop: 0 }}>
        <Row>
          <Word k={0}>{H.top[0]!}</Word>
          <Word k={1} bold>{H.top[1]!}</Word>
          <Word k={2}>{H.top[2]!}</Word>
        </Row>
        <Row>
          <Word k={3}>{H.bottom[0]!}</Word>
          <Slot k={4} hidden onIn={() => setRun(1)}>
            <span onPointerEnter={(e) => { if (e.pointerType !== "touch") setRun((n) => n + 1); }}><PinPill run={run} /></span>
          </Slot>
          <Word k={5}>{H.bottom[1]!}</Word>
        </Row>
      </div>
    </HeroBox>
  );
}

/** Replays a demo's entrance: a new key mounts it afresh. */
function Replay({ label, children }: { label: string; children: ReactNode }) {
  const [run, setRun] = useState(0);
  return (
    <div className={s.col}>
      <div key={run} style={{ width: "100%" }}>{children}</div>
      <button type="button" className="t-label" style={pill} onClick={() => setRun((n) => n + 1)}>{label}</button>
    </div>
  );
}

function ChoiceDemo() {
  const [v, setV] = useState<"me" | "team">("me");
  const items = site.players.team.items;
  return <Choice label={en.book.bookingFor} options={[{ value: "me", label: items[0]! }, { value: "team", label: items[1]! }]} value={v} onChange={setV} />;
}

const ROLLS = [614400, 1258100, 0, 1287500];

function OdometerDemo() {
  const [at, setAt] = useState(0);
  return (
    <div className={s.col}>
      <Odometer value={naira(ROLLS[at % ROLLS.length]!)} className={pages.figureValue} />
      <button type="button" className="t-label" style={pill} onClick={() => setAt((n) => n + 1)}>Roll to the next sum</button>
    </div>
  );
}

export function WebsitePagesKit() {
  const P = site.players;
  return (
    <Section id="website-pages" title="Website pages" note="Players, Arena owners, Tournaments and About at /players/, /owners/, /tournaments/ and /about/ (23 Dec 2026, direction §21): janeb's hero with ARENA's own controls in the headline, and the parts the four pages share. Each effect is cloned from the named reference, on plain grounds, in tokens.">
      <div className={s.specs}>
        <Spec label="Hero headline · janeb's two lines in Sora 400 and 800 around a real switch and the slot pill; the words rise one by one, the controls grow in, the note slides in and its arrow draws; flip the switch and the floodlights light" wide>
          <Replay label="Replay the entrance"><PlayersDemo /></Replay>
        </Spec>
        <Spec label="Owners · the naira chip drops when the switch goes on, and the arena's dot lights on its Arch" wide>
          <Replay label="Replay"><OwnersDemo /></Replay>
        </Spec>
        <Spec label="Tournaments · the format switch: the words trade weight, the chosen shape behind steps up a tone" wide>
          <TournamentsDemo />
        </Spec>
        <Spec label="About · the pin pill runs through the six statuses and rests on Live; point at it to run it again" wide>
          <AboutDemo />
        </Spec>
        <Spec label="Choice · one pill, a Chalk thumb that slides to the pick, arrow keys, 44 px targets">
          <ChoiceDemo />
        </Spec>
        <Spec label="Odometer · each digit a strip that rolls the short way to its place (okayish, milastone)">
          <OdometerDemo />
        </Spec>
        <Spec label="Refund dial · pick the arena's rule and the exact refund rolls in naira (arena-theta-plum)" wide>
          <div style={{ width: "100%", maxWidth: "calc(var(--space-20) * 7)" }}><RefundDial who="player" /></div>
        </Spec>
        <Spec label="Escrow line · paid online, held by ARENA, game played, paid to the bank; it fills step by step as it comes into view" wide>
          <div style={{ width: "100%" }}><EscrowLine /></div>
        </Spec>
        <Spec label="Bracket · names wrap to two lines at most, scores stay right in tabular numerals; the live semi-final carries its status, your pair steps up a tone" wide>
          <div style={{ width: "100%" }}><Bracket /></div>
        </Spec>
        <Spec label="Standings · the league table, the top five">
          <div style={{ width: "100%" }}><Standings /></div>
        </Spec>
        <Spec label="Results card · the share card, leaning to the pointer">
          <div style={{ width: "100%" }}><ResultsCard /></div>
        </Spec>
        <Spec label="Type rows · a Chalk band rises behind the row under the pointer (rotating-face, cursr)" wide>
          <div style={{ width: "100%" }}><TypeRows items={site.tournaments.start.items ?? []} /></div>
        </Spec>
        <Spec label="Awards · janeb's list: hairline rows, the name, then how it is earned" wide>
          <div style={{ width: "100%" }}><Awards /></div>
        </Spec>
        <Spec label="Side note · the turned hand-written note, its arrow drawing in (janeb)">
          <SideNote>{UI.stackNote}</SideNote>
        </Spec>
        <Spec label="Pill link · a raised pill that fills Chalk under the pointer, its label rolling (joyful-studies)">
          <PillLink href="#website-pages">{P.tournaments.buttons?.[0]?.label ?? UI.how}</PillLink>
        </Spec>
        <Spec label="Real screens · each phone and browser plays its flow from the prototype (LiveScreen: hold, tap, push); the laptop lies back and stands up as it scrolls in (loop-launch, getpixl)" wide>
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "var(--space-8)", width: "100%" }}>
            <div style={{ width: "calc(var(--space-20) * 3)" }}><Phone name="pl-explore" alt={shows(P.find)} sizes="240px" /></div>
            <div style={{ flex: "1 1 calc(var(--space-20) * 6)", minWidth: 0 }}><LayFlat><Browser name="ow-web-bookings" alt={shows(site.owners.calendar)} /></LayFlat></div>
          </div>
        </Spec>
        <Spec label="Stacking cards · how it works, one card per step; the card underneath steps back as the next covers it (janeb)" wide>
          <div style={{ width: "100%" }}>
            <Stack id="ks-pages-how" anchor="ks-pages-stack" title={UI.how} note={UI.stackNote} cards={[
              { key: "find", sec: P.find, media: <Phone name="pl-explore" alt={shows(P.find)} /> },
              { key: "book", sec: P.book, media: <Phone name="pl-times" alt={shows(P.book)} /> },
            ]} />
          </div>
        </Spec>
        <Spec label="The rules we play by · core values on the Night panel: names rise letter by letter (bungee, milastone), the row under the pointer stays lit (sherbet, nightfold)" wide>
          <div style={{ width: "100%" }}><Values /></div>
        </Spec>
        <Spec label="Contact pill · the address, a Copy button that says Copied (janeb)" wide>
          <div style={{ width: "100%" }}><ContactPill /></div>
        </Spec>
        <Spec label="Closing · the photo in the Pin, the headline, the page's one Signal button with the dot" wide>
          <div style={{ width: "100%" }}><Closing id="ks-pages-closing" sec={site.about.cta} /></div>
        </Spec>
      </div>
    </Section>
  );
}
