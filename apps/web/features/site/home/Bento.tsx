"use client";
// Five cards in two rows (sherbet's features, measured 23 Dec 2026: one wide card and one narrow above three; each card
// rises about 56 px as it comes in, and the piece inside lands a beat later: its widget turning upright, its lock
// growing from half size, its faces sliding in from the left). Ours: the status pins dropping onto the courts from
// above, the eight sport pins, the check-in disc, the team crests, the invite's ₦1,000. The photo stands alone in its
// frame; the words sit beside it, never on it. Reduced motion: everything in place.
import type { CSSProperties, ReactNode } from "react";
import { MapPin, PinMark, type Status, type Sport } from "@arena/brand";
import { Icon, StatusBadge, TeamAvatar, cx } from "@arena/ui-web";
import { pictureSrc, pictureSrcSet, useReveal } from "../motion";
import { Rolling } from "./Rolling";
import { tie } from "./tie";
import h from "./home.module.css";

type Copy = { headline: string; line: string };
const STATUSES: readonly Status[] = ["live", "available", "booked", "full", "ask", "closed"];
/** Where each pin's tip stands on the courts-from-above photo (as in StatusBoard). */
const PINS: readonly { status: Status; sport: Sport; x: number; y: number }[] = [
  { status: "live", sport: "basketball", x: 0.69, y: 0.5 },
  { status: "available", sport: "tennis", x: 0.21, y: 0.3 },
  { status: "booked", sport: "tennis", x: 0.34, y: 0.3 },
  { status: "full", sport: "tennis", x: 0.21, y: 0.62 },
  { status: "ask", sport: "tennis", x: 0.34, y: 0.62 },
];
const SPORT_PINS: readonly Sport[] = ["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"];
const TEAMS = ["Your team", "Friday five", "Office league"] as const;

/** A bento card: it rises as it comes in, and marks itself shown so its piece can land a beat later. */
export function BentoCard({ title, line, wide, tone, index = 0, children, className }: {
  title: string; line: string; wide?: boolean; tone?: "night"; index?: number; children?: ReactNode; className?: string;
}) {
  const [ref, state] = useReveal<HTMLElement>();
  return (
    <article ref={ref} className={cx(h.bentoCard, wide && h.bentoWide, className)} data-tone={tone} data-reveal={state} style={{ "--i": index } as CSSProperties}>
      <div className={h.bentoText}>
        <h2 className={h.bentoTitle}>{tie(title)}</h2>
        <p className={h.bentoLine}>{tie(line)}</p>
      </div>
      {children}
    </article>
  );
}

export function Bento({ live, sports, sportNames, checkIn, team, invite, inviteFigure }: {
  live: Copy & { cards?: readonly { title: string }[] }; sports: Copy; sportNames: readonly string[];
  checkIn: Copy; team: Copy; invite: Copy; inviteFigure: string;
}) {
  return (
    <section className={h.bento}>
      <div className={cx(h.wrap, h.bentoGrid)}>
        <BentoCard title={live.headline} line={live.line} wide index={0}>
          <ul className={h.bentoBadges} aria-label={live.headline}>
            {STATUSES.map((s, i) => <li key={s}><StatusBadge status={s} pulse={s === "live"}>{live.cards?.[i]?.title}</StatusBadge></li>)}
          </ul>
          <div className={cx(h.board, h.bentoBoard)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; srcset is ours */}
            <img src={pictureSrc("courts-above", 1280)} srcSet={pictureSrcSet("courts-above")} sizes="(min-width: 64rem) 480px, 92vw" width={1920} height={1631} alt="" loading="lazy" decoding="async" />
            {PINS.map((p, i) => (
              <span key={p.status} className={cx(h.boardPin, h.bentoPin)} style={{ "--x": `${p.x * 100}%`, "--y": `${p.y * 100}%`, "--p": i } as CSSProperties} aria-hidden="true">
                <span className={h.boardPinIn}><MapPin sport={p.sport} status={p.status} pulse={p.status === "live"} size={40} /></span>
              </span>
            ))}
          </div>
        </BentoCard>

        <BentoCard title={sports.headline} line={sports.line} index={1}>
          <ul className={h.bentoSports} aria-label={sports.headline}>
            {SPORT_PINS.map((s, i) => (
              <li key={s} style={{ "--p": i } as CSSProperties}>
                <PinMark sport={s} dot="mono" size={40} color="currentColor" />
                <span className="sr-only">{sportNames[i]}</span>
              </li>
            ))}
          </ul>
          <p className={h.bentoNote}>{sportNames.join(" · ")}</p>
        </BentoCard>

        <BentoCard title={checkIn.headline} line={checkIn.line} index={0} tone="night">
          <div className={h.bentoHold} aria-hidden="true">
            <span className={h.bentoHoldDisc}><Icon name="check" size={32} /></span>
          </div>
        </BentoCard>

        <BentoCard title={team.headline} line={team.line} index={1}>
          <div className={h.bentoTeams} aria-hidden="true">
            {TEAMS.map((t, i) => <span key={t} style={{ "--p": i } as CSSProperties}><TeamAvatar name={t} sport="football5" size={64} /></span>)}
          </div>
        </BentoCard>

        <BentoCard title={invite.headline} line={invite.line} index={2}>
          <p className={h.bentoFigure}><Rolling value={inviteFigure} /></p>
        </BentoCard>
      </div>
    </section>
  );
}
