"use client";
// The four pages' heroes, janeb's hero cloned in ARENA's words, type and controls (owner, 23 Dec 2026, 09:34: "the
// pages for each user groups, their hero sections should look like this"; direction §21). janeb's parts, in order: the
// profile pill (a player from the app, or an arena), the small turned note with its arrow drawing in, a two-line
// headline that mixes Sora 400 with Sora 800 around one live control (the switch at type size, then a pill), one quiet
// line, and a few very faint, very large shapes from ARENA's world behind. The words rise from their masks one by one,
// the controls grow in from half size, the note slides in, the arrow draws, the line rises. The switch is real: Space or
// Enter flips it, and flipping it lights the floodlights (janeb's pinwheels spin). Reduced motion: all shown, all still.
import { useEffect, useId, useRef, useState, type AnimationEvent, type CSSProperties, type ReactNode } from "react";
import { PinMark, STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { site } from "@arena/copy";
import { ARENAS, ME } from "@arena/mocks";
import { motion as tokens } from "@arena/tokens";
import { cx } from "@arena/ui-web";
import { LabelRoll, pictureSrc, useReduceMotion } from "../motion";
import s from "./hero.module.css";

const UI = site.pagesUi;

/* ───────────────────────────── The frame ───────────────────────────── */

/** The hero's frame, in one clear order (coordinator, 23 Dec 2026, 10:37: "the headline as the focal point, one
 *  supporting line, one primary action, with everything else quieter"): the quiet pill, the headline (visual; the h1
 *  says it for screen readers), the line, the page's Signal button. The ground sits far behind, clear of the words. */
export function HeroFrame({ id, said, line, action, person, ground, tight, children }: {
  id: string; said: string; line: string; action?: { label: string; to: string }; person?: ReactNode; ground: ReactNode; tight?: boolean; children: ReactNode;
}) {
  return (
    <section className={cx(s.hero, tight && s.tight)} aria-labelledby={id}>
      {ground}
      <div className={s.stage}>
        <h1 id={id} className="sr-only">{said}</h1>
        {person}
        <div className={cx(s.headline, !person && s.headlinePlain)}>{children}</div>
        <p className={s.line}>{line}</p>
        {action && (
          <a className={s.go} href={action.to} data-main-cta="">
            <LabelRoll>{action.label}</LabelRoll>
          </a>
        )}
      </div>
    </section>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className={s.row}>{children}</div>;
}

/** One word of the headline, rising out of its mask at step `k`. Sora 400, or 800 when `bold`. */
export function Word({ k, bold, children }: { k: number; bold?: boolean; children: string }) {
  return (
    <span className={cx(s.word, bold && s.bold)} aria-hidden="true">
      <span style={{ "--k": k } as CSSProperties}>{children}</span>
    </span>
  );
}

/** A word that trades weight with its pair: both weights are stacked, so the line never moves. It hugs the control
 *  (`toward` is the side the control is on). */
export function SwapWord({ k, on, toward, children }: { k: number; on: boolean; toward: "start" | "end"; children: string }) {
  return (
    <span className={s.word} aria-hidden="true">
      <span style={{ "--k": k, justifyItems: toward } as CSSProperties} className={s.swap} data-on={on ? "" : undefined}>
        <span className={s.swapLight}>{children}</span>
        <span className={s.swapBold}>{children}</span>
      </span>
    </span>
  );
}

/** A control's place in the line. It grows in at step `k`; `onIn` fires once it has (after the page is uncovered). */
export function Slot({ k, hidden, note, onIn, children }: { k: number; hidden?: boolean; note?: ReactNode; onIn?: () => void; children: ReactNode }) {
  const done = useRef(false);
  const ended = (e: AnimationEvent<HTMLSpanElement>) => {
    if (e.target !== e.currentTarget || done.current) return;
    done.current = true;
    onIn?.();
  };
  return (
    <span className={s.slot} style={{ "--k": k } as CSSProperties} aria-hidden={hidden || undefined} onAnimationEnd={ended}>
      {children}
      {note}
    </span>
  );
}

/** The note and its hand-drawn arrow, sitting up and to the left of the control it points at. The words wrap to the
 *  room left of the control, so on a phone they never run off the edge. */
export function Note({ children }: { children: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const slot = el?.parentElement;
    if (!el || !slot) return;
    const fit = () => {
      const r = slot.getBoundingClientRect();
      const gutter = parseFloat(getComputedStyle(el).getPropertyValue("--gutter")) || 24;
      el.style.setProperty("--note-room", `${Math.max(0, Math.round(r.left + r.width / 2 - gutter))}px`);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(document.documentElement);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={ref} className={s.note} aria-hidden="true">
      <span className={s.noteText}>{children}</span>
      <svg className={s.arrow} viewBox="0 0 80 64" focusable="false">
        <path pathLength={1} d="M3 15 C 18 3, 42 1, 55 13 C 66 23, 66 40, 59 57" />
        <path pathLength={1} d="M50 49 L 59 58 L 66 47" />
      </svg>
    </span>
  );
}

/* ───────────────────────────── The pill at the top ───────────────────────────── */

/** janeb's profile pill: a face in a circle (a person) or an Arch (a place), a name, a role, and the dot on the rim. */
export function PersonPill({ name, role, photo, place, live, position = "50% 50%", zoom = 1 }: {
  name: string; role: ReactNode; photo: string; place?: boolean; live: boolean; position?: string; zoom?: number;
}) {
  return (
    <div className={s.person}>
      <span className={cx(s.face, place && s.faceArch)}>
        <span className={s.faceClip}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a static export; a small file, shown at 48 px */}
          <img className={s.faceImg} src={photo} alt="" width={48} height={48} loading="eager" decoding="async"
            style={{ objectPosition: position, "--zoom": zoom } as CSSProperties} />
        </span>
        <span className={s.dot} data-on={live ? "" : undefined} />
      </span>
      <span className={s.personText}>
        <span className={s.personName}>{name}</span>
        <span className={s.personRole}>{role}</span>
      </span>
    </div>
  );
}

/* ───────────────────────────── The controls ───────────────────────────── */

/** ARENA's Switch at type size: a real switch (role, state, Space and Enter), 44 px at least to hit. */
export function BigSwitch({ checked, onChange, label, format }: { checked: boolean; onChange: (v: boolean) => void; label: string; format?: boolean }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className={cx(s.switch, format && s.switchFormat)} onClick={() => onChange(!checked)}>
      <span className={s.track} aria-hidden="true">
        <svg className={s.stripes} focusable="false">
          <defs>
            <pattern id={`hatch${id}`} width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
              <rect width="4" height="10" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#hatch${id})`} />
        </svg>
        <span className={s.knob}><span className={s.knobDot} /></span>
      </span>
    </button>
  );
}

export type SlotState = "free" | "booked" | "live";
export type SlotWords = { time: string; booked: string; live: string };
const SLOT_ORDER: readonly SlotState[] = ["free", "booked", "live"];

/** The slot pill: a slot that is free (its time), then booked, then live; each face is a status symbol and its word. */
export function SlotPill({ state, words }: { state: SlotState; words: SlotWords }) {
  // The face that just left keeps moving up and out; worked out while rendering, so both move in the same frame.
  const [pair, setPair] = useState<{ cur: SlotState; was: SlotState | null }>({ cur: state, was: null });
  if (pair.cur !== state) setPair({ cur: state, was: pair.cur });
  const was = pair.was;
  const face: Record<SlotState, { cls?: string; status: Status; text: string }> = {
    free: { cls: s.slotFree, status: "available", text: words.time },
    booked: { cls: s.slotBooked, status: "booked", text: words.booked },
    live: { cls: s.slotLive, status: "live", text: words.live },
  };
  return (
    <span className={s.pill}>
      {SLOT_ORDER.map((k) => (
        <span key={k} className={cx(s.pillFace, face[k].cls)} data-on={k === state ? "" : undefined} data-was={k === was && k !== state ? "" : undefined}>
          <StatusSymbol status={face[k].status} className={s.pillSym} />
          {face[k].text}
        </span>
      ))}
    </span>
  );
}

/** The naira chip: the sign drops in each time `drops` goes up (a payout landing); 0 keeps it waiting above. */
export function NairaChip({ drops, sign = "₦" }: { drops: number; sign?: string }) {
  return (
    <span className={s.naira}>
      {drops > 1 && <span key={drops - 1} className={s.nairaSign} data-was="">{sign}</span>}
      <span key={drops} className={s.nairaSign} data-on={drops > 0 ? "" : undefined}>{sign}</span>
    </span>
  );
}

const STATUS_RUN: readonly Status[] = ["closed", "ask", "full", "booked", "available", "live"];

/** The pin pill: the Live Pin and its status word, running once through all six and resting on Live. Dark, in one tone
 *  (owner, 23 Dec 2026: "all the icons should all be in dark mode"): the raised surface with the Chalk pin. */
export function PinPill({ run }: { run: number }) {
  const reduce = useReduceMotion();
  const [at, setAt] = useState(STATUS_RUN.length - 1);
  useEffect(() => {
    if (!run || reduce) return;
    let i = 0;
    setAt(0);
    const t = window.setInterval(() => {
      i += 1;
      setAt(i);
      if (i >= STATUS_RUN.length - 1) window.clearInterval(t);
    }, tokens.duration.enter);
    return () => window.clearInterval(t);
  }, [run, reduce]);
  const status = STATUS_RUN[at] ?? "live";
  return (
    <span className={cx(s.pill, s.pin)}>
      <PinMark status={status} className={s.pinMark} />
      <span className={s.pinWords}>
        {STATUS_RUN.map((st) => (
          <span key={st} className={s.pinWord} data-on={st === status ? "" : undefined}>{STATUS_LABEL[st]}</span>
        ))}
      </span>
    </span>
  );
}

/* ───────────────────────────── The grounds ───────────────────────────── */

/** Six lamps in a 3 × 2 head, then a pole that runs off the bottom of the hero. */
function Mast({ className, from }: { className?: string; from: number }) {
  const lamps = [0, 1, 2, 3, 4, 5];
  return (
    <svg className={cx(s.shape, className)} viewBox="0 0 120 640" focusable="false">
      <rect x="4" y="4" width="112" height="76" rx="8" />
      {lamps.map((n) => {
        const x = 14 + (n % 3) * 32;
        const y = 14 + Math.floor(n / 3) * 30;
        return (
          <g key={n}>
            <rect x={x} y={y} width="28" height="26" rx="4" />
            <rect className={s.lamp} x={x} y={y} width="28" height="26" rx="4" style={{ "--n": from + n } as CSSProperties} />
          </g>
        );
      })}
      <path d="M52 80 L 56 640 M68 80 L 64 640" />
      <path d="M54 140 L 66 200 M66 140 L 54 200 M55 260 L 65 320 M65 260 L 55 320" />
    </svg>
  );
}

export function FloodlightGround({ on }: { on: boolean }) {
  return (
    <div className={s.ground} data-on={on ? "" : undefined} aria-hidden="true">
      <Mast className={s.mastLeft} from={0} />
      <Mast className={s.mastRight} from={6} />
    </div>
  );
}

/** Tournaments: a knockout bracket and a league table, very faint; the chosen format steps up a tone. */
export function FormatGround({ knockout }: { knockout: boolean }) {
  const rows = [0, 1, 2, 3, 4, 5];
  return (
    <div className={s.ground} data-format={knockout ? "knockout" : "league"} aria-hidden="true">
      <svg className={cx(s.shape, s.formatShape, s.bracketShape)} viewBox="0 0 260 220" focusable="false">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <rect key={i} x="2" y={4 + i * 27} width="70" height="18" rx="9" />)}
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M72 ${13 + i * 54} H 88 V ${40 + i * 54} H 72 M88 ${26 + i * 54} H 104`} />)}
        {[0, 1, 2, 3].map((i) => <rect key={i} x="104" y={17 + i * 54} width="62" height="18" rx="9" />)}
        {[0, 1].map((i) => <path key={i} d={`M166 ${26 + i * 108} H 182 V ${80 + i * 108} H 166 M182 ${53 + i * 108} H 198`} />)}
        {[0, 1].map((i) => <rect key={i} x="198" y={44 + i * 108} width="56" height="18" rx="9" />)}
      </svg>
      <svg className={cx(s.shape, s.formatShape, s.tableShape)} viewBox="0 0 260 220" focusable="false">
        <rect x="2" y="2" width="256" height="216" rx="14" />
        {rows.map((i) => <path key={i} d={`M2 ${38 + i * 30} H 258`} />)}
        <path d="M40 2 V 218 M196 2 V 218 M226 2 V 218" />
      </svg>
    </div>
  );
}

/** About: three courts from above (5-a-side, a basketball half, a tennis court), very faint and still. */
export function CourtsGround() {
  return (
    <div className={s.ground} aria-hidden="true">
      <svg className={cx(s.shape, s.courtA)} viewBox="0 0 300 200" focusable="false">
        <rect x="2" y="2" width="296" height="196" rx="6" />
        <path d="M150 2 V 198 M2 60 H 40 V 140 H 2 M298 60 H 260 V 140 H 298" />
        <circle cx="150" cy="100" r="30" />
      </svg>
      <svg className={cx(s.shape, s.courtB)} viewBox="0 0 200 190" focusable="false">
        <rect x="2" y="2" width="196" height="186" rx="6" />
        <path d="M70 2 V 80 H 130 V 2 M20 2 V 50 C 30 150, 170 150, 180 50 V 2" />
        <circle cx="100" cy="80" r="24" />
      </svg>
      <svg className={cx(s.shape, s.courtC)} viewBox="0 0 160 300" focusable="false">
        <rect x="2" y="2" width="156" height="296" rx="4" />
        <path d="M20 2 V 298 M140 2 V 298 M2 150 H 158 M20 80 H 140 M20 220 H 140 M80 80 V 220" />
      </svg>
    </div>
  );
}

/* ───────────────────────────── The four heroes ───────────────────────────── */

const LEGENDS = ARENAS[0]!;

/** `[landed, onIn]`: pass `onIn` to a Slot; `landed` turns true one beat after that control has grown in (never while
 *  the page is still covered), or at once with reduced motion. */
export function useBeat(reduce: boolean) {
  const [landed, setLanded] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => { if (reduce) setLanded(true); }, [reduce]);
  const onIn = () => { timer.current = window.setTimeout(() => setLanded(true), tokens.duration.reveal); };
  return [landed, onIn] as const;
}

export function PlayersHero() {
  const P = site.players;
  const H = UI.players.hero;
  const reduce = useReduceMotion();
  const [on, setOn] = useState(false);
  const [landed, onIn] = useBeat(reduce);
  const slot: SlotState = on ? "live" : landed ? "booked" : "free";
  return (
    <HeroFrame
      id="players-title"
      said={P.hero.headline}
      line={P.hero.line}
      action={P.hero.buttons[0]}
      ground={<FloodlightGround on={on} />}
      person={<PersonPill name={ME.name} role={H.role(ME.area ?? "Lagos")} photo={pictureSrc("ball-head", 480)} position="58% 16%" zoom={1.9} live />}
    >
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
    </HeroFrame>
  );
}

export function OwnersHero() {
  const O = site.owners;
  const H = UI.owners.hero;
  const reduce = useReduceMotion();
  const [on, setOn] = useState(false);
  const [drops, setDrops] = useState(0);
  useEffect(() => { if (reduce) setDrops(1); }, [reduce]);
  const flip = (v: boolean) => {
    setOn(v);
    if (v) setDrops((n) => n + 1);
  };
  return (
    <HeroFrame
      id="owners-title"
      said={O.hero.headline}
      line={O.hero.line}
      action={O.hero.buttons[0]}
      ground={<FloodlightGround on={on} />}
      person={
        <PersonPill
          name={LEGENDS.venueName ?? LEGENDS.name}
          role={site.inline([LEGENDS.name, LEGENDS.area])}
          photo={pictureSrc("court-floodlight", 640)}
          position="50% 40%"
          place
          live={on}
        />
      }
    >
      <Row>
        <Word k={0}>{H.top[0]!}</Word>
        <Slot k={1} note={<Note>{H.note}</Note>}><BigSwitch checked={on} onChange={flip} label={H.switchLabel} /></Slot>
        <Word k={2}>{H.top[1]!}</Word>
      </Row>
      <Row>
        <Word k={3} bold>{H.bottom[0]!}</Word>
        <Slot k={4} hidden onIn={() => setDrops((n) => (n === 0 ? 1 : n))}><NairaChip drops={drops} /></Slot>
        <Word k={5}>{H.bottom[1]!}</Word>
      </Row>
    </HeroFrame>
  );
}

export function TournamentsHero() {
  const T = site.tournaments;
  const H = UI.tournaments.hero;
  const [knockout, setKnockout] = useState(false);
  return (
    <HeroFrame id="tournaments-title" said={T.hero.headline} line={T.hero.line} action={T.hero.buttons[0]} ground={<FormatGround knockout={knockout} />} tight>
      <Row>
        <SwapWord k={0} on={!knockout} toward="end">{H.top[0]!}</SwapWord>
        <Slot k={1} note={<Note>{H.note}</Note>}><BigSwitch checked={knockout} onChange={setKnockout} label={H.switchLabel} format /></Slot>
        <SwapWord k={2} on={knockout} toward="start">{H.top[1]!}</SwapWord>
      </Row>
      <Row>
        <Word k={3} bold>{H.bottom[0]!}</Word>
        <Word k={4}>{H.bottom[1]!}</Word>
      </Row>
    </HeroFrame>
  );
}

export function AboutHero() {
  const A = site.about;
  const H = UI.about.hero;
  const [run, setRun] = useState(0);
  return (
    <HeroFrame id="about-title" said={A.hero.headline} line={A.hero.line} action={A.hero.buttons[0]} ground={<CourtsGround />}>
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
    </HeroFrame>
  );
}
