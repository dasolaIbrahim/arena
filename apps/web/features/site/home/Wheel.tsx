"use client";
// "The whole game in one app", cloned from okayish's wheel of good bits (measured live, 23 Dec 2026): a tall scroll room
// with a pinned stage. Ten cards, set round the phone at 36° steps, turn with the scroll (okayish: about 0.05° a pixel,
// some 170° over its room); the phone climbs into the middle; then the cards close in on it, shrink and fade behind it,
// and the app's own screen slides up inside the phone, playing the check-in flow (LiveScreen). Our cards are the app's own pieces (status badges, the ticket,
// the price and the refund, the team, the payout, the check-in, the sport pin) and stay upright while they travel, so
// each one can be read. Scroll-linked both ways, transform and opacity only, rAF only while the room is on screen.
// Reduced motion: no room; the phone stands still and the pieces sit in a tidy grid under it.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { PinMark, StatusSymbol, type Status } from "@arena/brand";
import type { IconName } from "@arena/icons";
import { naira } from "@arena/format";
import { priceBreakdown, refundPreview } from "@arena/mocks";
import { Icon, TeamAvatar, cx } from "@arena/ui-web";
import { LiveScreen } from "../LiveScreen";
import { useReduceMotion } from "../motion";
import type { Shot } from "./shots";
import { tie } from "./tie";
import h from "./home.module.css";

// The two sums are the prototype's own rules (packages/mocks), as in "See what you pay".
const price = priceBreakdown(1250000, { online: true });
const refund = refundPreview({ totalKobo: price.total.amount, paid: true, preset: "moderate", hoursBefore: 6, cancelledBy: "player" });

type Lead = { status: Status } | { icon: IconName } | { figure: string } | { team: string } | { pin: true };
/** What leads each card, in the order of `site.home.orbit.cards`. */
const LEADS: readonly Lead[] = [
  { status: "live" },
  { status: "available" },
  { status: "booked" },
  { figure: naira(price.slot.amount) },
  { team: "Your team" },
  { icon: "card" },
  { icon: "location" },
  { figure: naira(refund.youGetBack.amount) },
  { status: "full" },
  { pin: true },
];

function LeadMark({ lead }: { lead: Lead }): ReactNode {
  if ("status" in lead) return <StatusSymbol status={lead.status} size={24} pulse={lead.status === "live"} />;
  if ("icon" in lead) return <span className={h.pieceIcon}><Icon name={lead.icon} size={20} /></span>;
  if ("team" in lead) return <TeamAvatar name={lead.team} sport="football5" size={32} />;
  if ("pin" in lead) return <PinMark sport="football5" dot="live" size={32} />;
  return null;
}

/** One piece of the app, as it travels round the phone. */
export function OrbitCard({ title, line, index, className, style }: { title: string; line: string; index: number; className?: string; style?: CSSProperties }) {
  const lead = LEADS[index % LEADS.length]!;
  if ("figure" in lead) {
    return (
      <li className={cx(h.orbitCard, h.orbitFigureCard, className)} style={style}>
        <span className={h.orbitTitle}>{tie(title)}</span>
        <span className={h.orbitFigure}>{lead.figure}</span>
        <span className={h.orbitLine}>{tie(line)}</span>
      </li>
    );
  }
  return (
    <li className={cx(h.orbitCard, className)} style={style}>
      <span className={h.orbitLead}><LeadMark lead={lead} /></span>
      <span className={h.orbitTitle}>{tie(title)}</span>
      <span className={h.orbitLine}>{tie(line)}</span>
    </li>
  );
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (t: number) => t * t * (3 - 2 * t);
const RAD = Math.PI / 180;

export function Wheel({ title, line, cards, screen }: {
  title: ReactNode; line: string; cards: readonly { title: string; line: string }[]; screen: Shot;
}) {
  const reduce = useReduceMotion();
  const room = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const phone = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rm = room.current, st = stage.current, ul = list.current, ph = phone.current, img = app.current;
    if (!rm || !st || !ul || !ph || !img || reduce) return;
    const items = Array.from(ul.children) as HTMLElement[];
    let w = 0, vh = 0, rx = 0, ry = 0;
    let sizes: { w: number; h: number }[] = [];
    const measure = () => {
      w = st.clientWidth;
      vh = st.clientHeight;
      const narrow = w < 768;
      rx = narrow ? w * 0.5 : Math.min(w * 0.42, 600);
      ry = vh * (narrow ? 0.36 : 0.4);
      sizes = items.map((n) => ({ w: n.offsetWidth, h: n.offsetHeight }));
    };
    let raf = 0, on = false;
    const frame = () => {
      raf = 0;
      const r = rm.getBoundingClientRect();
      const travel = Math.max(1, r.height - vh);
      const p = clamp(-r.top / travel);
      const rise = smooth(clamp(p / 0.4));
      const turn = -90 + 120 * clamp(p / 0.85);
      const close = smooth(clamp((p - 0.55) / 0.3));
      const slide = smooth(clamp((p - 0.8) / 0.18));
      // The phone climbs from just under the window's foot to its middle.
      const lift = vh * 0.55 * (1 - rise);
      const cy = vh / 2 + lift;
      ph.style.transform = `translate3d(-50%, calc(-50% + ${lift.toFixed(1)}px), 0)`;
      img.style.transform = `translate3d(0, ${((1 - slide) * 100).toFixed(2)}%, 0)`;
      const k = 1 - 0.9 * close;
      for (let i = 0; i < items.length; i++) {
        const a = (turn + i * 36) * RAD;
        const s = sizes[i]!;
        const x = w / 2 + rx * k * Math.cos(a) - s.w / 2;
        const y = cy + ry * k * Math.sin(a) - s.h / 2;
        const t = items[i]!;
        t.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${(1 - 0.6 * close).toFixed(3)})`;
        t.style.opacity = (1 - close).toFixed(3);
      }
      if (on) raf = requestAnimationFrame(frame);
    };
    measure();
    frame();
    ul.setAttribute("data-ready", "");
    const io = new IntersectionObserver(([e]) => {
      on = !!e?.isIntersecting;
      if (on && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(rm);
    const onResize = () => { measure(); if (!raf) raf = requestAnimationFrame(frame); };
    window.addEventListener("resize", onResize);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      // Hand the pieces back to the stylesheet (reduced motion lays them out in a still grid).
      for (const el of [ph, img, ...items]) { el.style.transform = ""; el.style.opacity = ""; el.style.zIndex = ""; }
      ul.removeAttribute("data-ready");
    };
  }, [reduce]);

  return (
    <section className={h.orbit} aria-labelledby="orbit-title">
      <div className={cx(h.wrap, h.centreHead)}>
        {title}
        <p className={h.lede}>{tie(line)}</p>
      </div>
      <div ref={room} className={h.orbitRoom} data-still={reduce || undefined}>
        <div ref={stage} className={h.orbitStage}>
          <div ref={phone} className={h.orbitPhone}>
            <div className={h.phone}>
              <div className={h.screen}>
                <div className={h.orbitSplash} aria-hidden="true"><PinMark size={64} status="live" pulse /></div>
                <div ref={app} className={h.orbitApp}>
                  <LiveScreen {...screen} sizes="(min-width: 64rem) 260px, 46vw" />
                </div>
              </div>
            </div>
          </div>
          <ul ref={list} className={h.orbitCards}>
            {cards.map((c, i) => <OrbitCard key={c.title} title={c.title} line={c.line} index={i} />)}
          </ul>
        </div>
      </div>
    </section>
  );
}
