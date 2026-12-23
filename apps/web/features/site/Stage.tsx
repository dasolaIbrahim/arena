"use client";
// The walkthrough's stage on the web (docs/06b, PW3 hero): the same night map, seven pins and the moments of
// Find · Book · Play · Share, drawn with inline SVG and `motion`. One `progress` value (0 → 4) drives every layer, as on
// the phone; here the page's scroll moves it instead of a swipe. Only transform, opacity and the streets'
// stroke-dashoffset animate. Decorative for assistive tech: the copy beside it carries the story.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import { MARK_BOX, MapPin, StatusSymbol } from "@arena/brand";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, day, hour, km, metres, naira } from "@arena/format";
import { motion as tokens } from "@arena/tokens";
import { Avatar, Icon, StatusBadge, cx } from "@arena/ui-web";
import { hold, interp, mix, seg } from "./anim";
import { Roll } from "./Roll";
import { DEMO, HERE, HERO, PINS, RADAR, STREETS, WALK, type StagePin, type Street as StreetDef } from "./scenes";
import st from "./stage.module.css";

type P = MotionValue<number>;

/** The part of the phone's map the stage shows (design units): full width, from just above the top pins to below the ticket. */
export const VIEW = { y0: 60, w: 390, h: 500 } as const;

/** The pin's tip and head centre as fractions of the mark box (48-unit grid: tip (24, 46.5), head centre (24, 17.5)). */
const TIP_FX = (24 - MARK_BOX.x) / MARK_BOX.w;
const HEAD_FY = (17.5 - MARK_BOX.y) / MARK_BOX.h;

/** The stage's measured box and the scale from design units to pixels, with the world centred in it. */
type Geo = { s: number; w: number; h: number; ox: number; oy: number };
const gx = (g: Geo, x: number) => g.ox + x * g.s;
const gy = (g: Geo, y: number) => g.oy + (y - VIEW.y0) * g.s;

function pinBox(g: Geo, pin: StagePin) {
  const height = pin.size * g.s;
  const width = (height * MARK_BOX.w) / MARK_BOX.h;
  return { left: gx(g, pin.x) - width * TIP_FX, top: gy(g, pin.y) - height, width, height };
}

export function Stage({ p, className }: { p: P; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [g, setG] = useState<Geo | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      const s = Math.min(w / VIEW.w, h / VIEW.h);
      setG((prev) => (prev && prev.w === w && prev.h === h ? prev : { s, w, h, ox: (w - VIEW.w * s) / 2, oy: (h - VIEW.h * s) / 2 }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className={cx(st.stage, className)} aria-hidden="true">
      {/* Keyed on the size: every layer computes its geometry once, and again only when the stage is resized. */}
      {g && (
        <div key={`${g.w}x${g.h}`} className={st.layer}>
          <Camera p={p} g={g}>
            <World p={p} g={g} />
            <Radar p={p} g={g} />
            <YouDot p={p} g={g} />
            <Hero p={p} g={g} />
          </Camera>
          <PeekCard p={p} g={g} />
          <BookCard p={p} g={g} />
          <Ticket p={p} g={g} />
          <Distance p={p} g={g} />
          <ResultCard p={p} g={g} />
        </div>
      )}
    </div>
  );
}

/** A slow drift through Find, a zoom on the hero for the radar, and back out for Share and Welcome. Scales about the hero. */
function Camera({ p, g, children }: { p: P; g: Geo; children: ReactNode }) {
  const scale = useTransform(p, (v) => 1 + 0.15 * (seg(v, 1.9, 2.2) - seg(v, 2.85, 3.15)));
  const x = useTransform(p, (v) => -6 * g.s * seg(v, 0, 1) * (1 - seg(v, 3.7, 4)));
  const y = useTransform(p, (v) => -4 * g.s * seg(v, 0, 1) * (1 - seg(v, 3.7, 4)));
  return (
    <motion.div className={st.layer} style={{ x, y, scale, transformOrigin: `${gx(g, HERO.x)}px ${gy(g, HERO.y)}px` }}>
      {children}
    </motion.div>
  );
}

/** Streets, the six other pins and "you are here": the part of the world that dims when a card is up. */
function World({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, [0.85, 1.1, 1.9, 2.15, 2.85, 3.1, 3.7, 4], [1, 0.22, 0.22, 0.45, 0.45, 0.22, 0.22, 1]);
  const ring = useTransform(p, (v) => 0.4 * (hold(v, 0.3, 0.45, 0.88, 1.05) + seg(v, 3.7, 4)));
  return (
    <motion.div className={st.layer} style={{ opacity }}>
      <svg className={st.map} viewBox={`${-g.ox / g.s} ${VIEW.y0 - g.oy / g.s} ${g.w / g.s} ${g.h / g.s}`} focusable="false">
        {STREETS.map((s) => <Street key={s.d} street={s} p={p} />)}
        <motion.circle cx={HERE.x} cy={HERE.y} r={HERE.r} className={st.hereRing} style={{ opacity: ring }} />
      </svg>
      {PINS.map((pin, i) => <Pin key={pin.id} pin={pin} i={i} p={p} g={g} />)}
      <Spot p={p} g={g} x={HERE.x} y={HERE.y} opacity={(v) => hold(v, 0.25, 0.4, 0.88, 1.05) + seg(v, 3.7, 4)} />
    </motion.div>
  );
}

function Street({ street, p }: { street: StreetDef; p: P }) {
  const offset = useTransform(p, (v) => street.length * (1 - seg(v, street.from, street.to)));
  return (
    <motion.path d={street.d} className={street.thick ? st.streetWide : st.street} strokeDasharray={street.length} style={{ strokeDashoffset: offset }} />
  );
}

/** Pins drop in (−10 → 0, 40 ms apart on the phone's clock) once the streets are drawn. */
function Pin({ pin, i, p, g }: { pin: StagePin; i: number; p: P; g: Geo }) {
  const b = pinBox(g, pin);
  const opacity = useTransform(p, (v) => seg(v, 0.3 + i * 0.04, 0.5 + i * 0.04));
  const y = useTransform(p, (v) => (1 - seg(v, 0.3 + i * 0.04, 0.5 + i * 0.04)) * -10 * g.s);
  return (
    <motion.div className={st.abs} style={{ left: b.left, top: b.top, opacity, y }}>
      <MapPin sport={pin.sport} status={pin.status} pulse={pin.status === "live"} size={b.height} />
    </motion.div>
  );
}

/** A "you" dot: chalk centre in a quiet ring. */
function Spot({ p, g, x, y, opacity }: { p: P; g: Geo; x: number; y: number; opacity: (v: number) => number }) {
  const o = useTransform(p, opacity);
  return (
    <motion.span className={st.you} style={{ left: gx(g, x), top: gy(g, y), opacity: o, "--d": `${22 * g.s}px` } as never}>
      <i />
    </motion.span>
  );
}

/** Play: you walk in along a street, into the ring. */
function YouDot({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => hold(v, 2.0, 2.12, 2.85, 3.0));
  const x = useTransform(p, (v) => gx(g, interp(seg(v, 2.1, 2.5), WALK.ts, WALK.xs)));
  const y = useTransform(p, (v) => gy(g, interp(seg(v, 2.1, 2.5), WALK.ts, WALK.ys)));
  return (
    <motion.span className={st.you} style={{ left: 0, top: 0, x, y, opacity, "--d": `${22 * g.s}px` } as never}>
      <i />
    </motion.span>
  );
}

/** The check-in radar round the hero: a dashed chalk ring that closes in, then turns solid Signal once you are inside. */
function Radar({ p, g }: { p: P; g: Geo }) {
  const R = 130;
  const scale = useTransform(p, (v) => mix(seg(v, 2.1, 2.5), 1, RADAR.r1 / RADAR.r0));
  const dashed = useTransform(p, (v) => 0.55 * hold(v, 1.92, 2.12, 2.5, 2.62));
  const solid = useTransform(p, (v) => hold(v, 2.5, 2.62, 2.88, 3.05));
  const size = 2 * R * g.s;
  return (
    <svg className={st.abs} style={{ left: gx(g, HERO.x) - size / 2, top: gy(g, HERO.y) - size / 2 }} width={size} height={size} viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} focusable="false">
      <motion.circle r={RADAR.r0} className={st.radarDashed} style={{ scale, opacity: dashed }} />
      <motion.circle r={RADAR.r1} className={st.radarLive} style={{ opacity: solid }} />
    </svg>
  );
}

/**
 * The protagonist, Pitch A at Legends Court. Live through Find (it grows a little when its card peeks), opens into the
 * booking card, comes back Booked at the centre of the radar, and goes Live with one floodlight ring at check-in.
 */
function Hero({ p, g }: { p: P; g: Geo }) {
  const b = pinBox(g, HERO);
  // On the phone the splash hands the pin over; on the web it drops in first, with the streets.
  const opacity = useTransform(p, (v) => seg(v, 0.2, 0.4) * (1 - seg(v, 0.85, 1.05) + seg(v, 1.95, 2.15)) * (1 - 0.8 * hold(v, 3.0, 3.15, 3.72, 3.95)));
  const scale = useTransform(p, (v) => mix(seg(v, 1.9, 1.95), 1 + 0.15 * seg(v, 0.55, 0.68) + 0.45 * seg(v, 0.85, 1.05), 1));
  const live1 = useTransform(p, (v) => 1 - seg(v, 1.5, 1.6));
  const booked = useTransform(p, (v) => seg(v, 1.5, 1.6) * (1 - seg(v, 2.75, 2.85)));
  const live3 = useTransform(p, (v) => seg(v, 2.75, 2.85));
  const ringOpacity = useTransform(p, (v) => tokens.pulse.ringOpacityFrom * (1 - seg(v, 2.78, 3.1)) * seg(v, 2.77, 2.78));
  const ringScale = useTransform(p, (v) => mix(seg(v, 2.78, 3.1), 1, tokens.pulse.ringScaleTo));
  const d = b.height * 0.8;
  const layer: CSSProperties = { position: "absolute", inset: 0 };
  return (
    <div className={st.abs} style={{ left: b.left, top: b.top, width: b.width, height: b.height }}>
      <motion.div className={st.heroPin} style={{ opacity, scale }}>
        <motion.div style={{ ...layer, opacity: live1 }}><MapPin sport={HERO.sport} status="live" pulse size={b.height} /></motion.div>
        <motion.div style={{ ...layer, opacity: booked }}><MapPin sport={HERO.sport} status="booked" size={b.height} /></motion.div>
        <motion.div style={{ ...layer, opacity: live3 }}><MapPin sport={HERO.sport} status="live" pulse size={b.height} /></motion.div>
      </motion.div>
      <motion.span className={st.heroRing} style={{ left: b.width * TIP_FX - d / 2, top: b.height * HEAD_FY - d / 2, width: d, height: d, opacity: ringOpacity, scale: ringScale }} />
    </div>
  );
}

/** End of Find: the hero's peek card, as on the Explore map. */
function PeekCard({ p, g }: { p: P; g: Geo }) {
  // Never narrower than on the phone, so the arena's name stays on one line on small screens.
  const w = Math.max(268, 268 * g.s);
  const opacity = useTransform(p, (v) => hold(v, 0.58, 0.72, 0.86, 0.98));
  const y = useTransform(p, (v) => (1 - seg(v, 0.58, 0.72)) * 12 * g.s);
  const scale = useTransform(p, (v) => 1 + 0.12 * seg(v, 0.86, 1.0));
  return (
    <motion.div className={cx(st.card, st.peek)} style={{ left: gx(g, HERO.x) - w / 2, top: gy(g, HERO.y + 14), width: w, opacity, y, scale }}>
      <StatusBadge status="live" pulse>{en.status.live(DEMO.arena.liveCount)}</StatusBadge>
      <span className={st.pair}>
        <span className={cx("t-body-strong", st.clip)}>{arenaName(DEMO.arena)}</span>
        <span className={cx("t-caption", st.muted)}>{DEMO.arena.area} · {km(DEMO.arena.distanceKm ?? 0)}</span>
      </span>
    </motion.div>
  );
}

const inset = (g: Geo): CSSProperties => ({ left: 24 * g.s, right: 24 * g.s });

/** Book: one arena's lane. 7 pm is picked, the price rolls to its honest number, the refund line follows. */
function BookCard({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => hold(v, 0.88, 1.08, 1.85, 2.05));
  const y = useTransform(p, (v) => -16 * g.s * seg(v, 1.85, 2.08));
  const scale = useTransform(p, (v) => mix(seg(v, 0.86, 1.15), 0.55, 1) * (1 - 0.06 * seg(v, 1.85, 2.08)));
  const fill = useTransform(p, (v) => seg(v, 1.2, 1.32));
  const fillScale = useTransform(p, (v) => mix(seg(v, 1.2, 1.32), 0.85, 1));
  const policy = useTransform(p, (v) => seg(v, 1.46, 1.6));
  const policyY = useTransform(p, (v) => (1 - seg(v, 1.46, 1.6)) * 6);
  const priceIn = useTransform(p, (v) => seg(v, 1.22, 1.32));
  const roll = useTransform(p, (v) => seg(v, 1.28, 1.5));
  const { arena, booking } = DEMO;
  return (
    <motion.div className={st.card} style={{ ...inset(g), top: gy(g, 124), opacity, y, scale }}>
      <span className={st.pair}>
        <span className="t-title-m">{arenaName(arena)}</span>
        <span className={cx("t-caption", st.muted)}>{day(booking.start)} · {arena.area}</span>
      </span>
      <span className={st.lane}>
        {DEMO.lane.map((h) => (
          <span key={h.hhmm} className={st.hour}>
            {h.picked && <motion.span className={st.hourPicked} style={{ opacity: fill, scale: fillScale }} />}
            {h.status && <StatusSymbol status={h.status} size={12} />}
            <span className={cx("t-label", h.status === "full" && st.muted)}>{hour(h.hhmm)}</span>
          </span>
        ))}
      </span>
      <span className={st.total}>
        <span className={st.rule} />
        <span className={st.priceRow}>
          <span className={cx("t-body", st.muted)}>{clockRange(booking.start, booking.end)}</span>
          <motion.span style={{ opacity: priceIn }}>
            <Roll to={arena.priceWeekday.amount} step={5000} format={naira} t={roll} className="t-score-m" />
          </motion.span>
        </span>
        <motion.span className={cx("t-caption", st.muted)} style={{ opacity: policy, y: policyY }}>
          {en.policyName[arena.cancellationPreset]} · {en.policy[arena.cancellationPreset]}
        </motion.span>
      </span>
    </motion.div>
  );
}

const RING_R = 13;
const RING = 2 * Math.PI * RING_R;

/** Play: the slot is now a ticket. A hold ring fills, the strip and the line turn live, the arena lights up above. */
function Ticket({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => hold(v, 1.95, 2.18, 2.9, 3.08));
  const y = useTransform(p, (v) => (1 - seg(v, 1.95, 2.2)) * 32 * g.s + seg(v, 2.9, 3.1) * 16 * g.s);
  const scale = useTransform(p, (v) => 1 - 0.04 * seg(v, 2.9, 3.1));
  const live = useTransform(p, (v) => seg(v, 2.75, 2.85));
  const before = useTransform(live, (v) => 1 - v);
  const ring = useTransform(p, (v) => RING * (1 - seg(v, 2.55, 2.75)));
  const { start, end } = DEMO.booking;
  return (
    <motion.div className={cx(st.card, st.ticket)} style={{ ...inset(g), top: gy(g, 338), opacity, y, scale }}>
      <span className={st.strip}><motion.span className={st.stripLive} style={{ opacity: live }} /></span>
      <span className={st.ticketBody}>
        <span className={st.pair}>
          <span className={st.ticketHead}>
            <span className={st.when}>
              <span className="t-score-l">{clock(start)}</span>
              <span className={cx("t-body", st.muted)}>{en.ticket.to(clock(end))}</span>
            </span>
            <span className={cx("t-caption", st.muted)}>{day(start)}</span>
          </span>
          <span className="t-body-strong">{arenaName(DEMO.arena)}</span>
        </span>
        <span className={st.rule} />
        <span className={st.checkIn}>
          <svg width={32} height={32} viewBox="0 0 32 32" className={st.holdRing} focusable="false">
            <circle cx={16} cy={16} r={RING_R} className={st.holdTrack} />
            <motion.circle cx={16} cy={16} r={RING_R} className={st.holdFill} strokeDasharray={RING} style={{ strokeDashoffset: ring }} />
          </svg>
          <span className={st.swap}>
            <motion.span className="t-body-strong" style={{ opacity: before }}>{en.checkIn.hold}</motion.span>
            <motion.span className={cx("t-body-strong", st.liveLine)} style={{ opacity: live }}>
              <StatusSymbol status="live" size={16} pulse />
              {en.checkIn.live(DEMO.arena.name)}
            </motion.span>
          </span>
        </span>
      </span>
    </motion.div>
  );
}

/** The distance in scoreboard numerals, above the hero, ticking down as you walk in. */
function Distance({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => hold(v, 2.02, 2.15, 2.85, 3.0));
  const t = useTransform(p, (v) => seg(v, 2.1, 2.5));
  return (
    <motion.div className={st.distance} style={{ top: gy(g, HERO.y - 88), opacity }}>
      <Roll from={DEMO.walkFromM} to={DEMO.walkToM} step={10} format={metres} t={t} className="t-score-m" />
    </motion.div>
  );
}

/** Share: the result card lands, then the team's faces join it. */
function ResultCard({ p, g }: { p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => hold(v, 3.0, 3.22, 3.7, 3.92));
  const y = useTransform(p, (v) => (1 - seg(v, 3.0, 3.25)) * 40 * g.s - 24 * g.s * seg(v, 3.7, 3.95));
  const scale = useTransform(p, (v) => mix(seg(v, 3.0, 3.25), 0.96, 1) * (1 - 0.06 * seg(v, 3.7, 3.95)));
  const caption = useTransform(p, (v) => seg(v, 3.42, 3.56));
  const { start } = DEMO.booking;
  return (
    <motion.div className={st.card} style={{ ...inset(g), top: gy(g, 150), opacity, y, scale }}>
      <span className={st.result}>
        {/* The result's photo (DEMO.result.photo), cut small for the web. */}
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images */}
        <img className={st.resultPhoto} src="/site/night-trophy-thumb.jpg" alt="" width={72} height={72} />
        <span className={st.pair}>
          <span className="t-score-m">{DEMO.result.score}</span>
          <span className="t-body-strong">{DEMO.result.line}</span>
          <span className={cx("t-caption", st.muted)}>{day(start)} · {clock(start)}</span>
        </span>
      </span>
      <span className={st.faces}>
        <span className={st.faceRow}>
          {DEMO.players.map((pl, i) => <Face key={pl.name} name={pl.name} src={pl.src} i={i} p={p} g={g} />)}
        </span>
        <motion.span className={cx("t-caption", st.muted, st.shared)} style={{ opacity: caption }}>
          <Icon name="share" size={16} />
          {en.walkthrough.sharedWith(DEMO.team.name)}
        </motion.span>
      </span>
    </motion.div>
  );
}

function Face({ name, src, i, p, g }: { name: string; src?: string; i: number; p: P; g: Geo }) {
  const opacity = useTransform(p, (v) => seg(v, 3.22 + i * 0.05, 3.36 + i * 0.05));
  const x = useTransform(p, (v) => (1 - seg(v, 3.22 + i * 0.05, 3.36 + i * 0.05)) * 20 * g.s);
  return (
    <motion.span className={st.face} style={{ opacity, x }}>
      <Avatar name={name} src={src} size={32} />
    </motion.span>
  );
}
