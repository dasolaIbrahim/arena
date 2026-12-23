"use client";
// "Green means it's on": the brand book's courts from above, in a rounded panel, with the Live Pin's status badges
// dropped on the courts, and beside it the six statuses as a legend, symbol and word. As the legend scrolls up the window
// its words light one by one, Stone to Chalk, and each status's pin drops onto its court as its word lights: the
// scroll-painted words of halvorne, oko and negativesplit, carrying ARENA's own map language. Scrubbed both ways.
// Reduced motion and no JavaScript: everything lit, every pin in place.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MapPin, StatusSymbol, type Status, type Sport } from "@arena/brand";
import { useReduceMotion } from "../motion";
import h from "./home.module.css";

const ORDER: readonly Status[] = ["live", "available", "booked", "full", "ask", "closed"];
/** Where each pin's tip stands on the photo (measured on courts_above: the basketball court, the four tennis courts). */
const PINS: readonly { status: Status; sport: Sport; x: number; y: number }[] = [
  { status: "live", sport: "basketball", x: 0.69, y: 0.5 },
  { status: "available", sport: "tennis", x: 0.21, y: 0.3 },
  { status: "booked", sport: "tennis", x: 0.34, y: 0.3 },
  { status: "full", sport: "tennis", x: 0.21, y: 0.62 },
  { status: "ask", sport: "tennis", x: 0.34, y: 0.62 },
];

export function StatusBoard({ cards, src, srcSet }: { cards: readonly { title: string; line: string }[]; src: string; srcSet: string }) {
  const reduce = useReduceMotion();
  const list = useRef<HTMLUListElement>(null);
  const [lit, setLit] = useState(ORDER.length);

  useEffect(() => {
    const el = list.current;
    if (!el || reduce) { setLit(ORDER.length); return; }
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Nothing lit while the legend's top is in the lower fifth; all lit once its bottom has passed the middle.
      const start = vh * 0.8;
      const end = vh * 0.5 - r.height;
      const p = Math.min(1, Math.max(0, (start - r.top) / (start - end)));
      setLit(Math.round(p * ORDER.length));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, [reduce]);

  return (
    <div className={h.liveGrid}>
      <div className={h.board}>
        {/* eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images; srcset is ours */}
        <img src={src} srcSet={srcSet} sizes="(min-width: 64rem) 680px, 100vw" width={1920} height={1631} alt="" loading="lazy" decoding="async" />
        {PINS.map((p) => (
          <span key={p.status} className={h.boardPin} data-on={ORDER.indexOf(p.status) < lit || undefined}
            style={{ "--x": `${p.x * 100}%`, "--y": `${p.y * 100}%` } as CSSProperties} aria-hidden="true">
            <span className={h.boardPinIn}><MapPin sport={p.sport} status={p.status} pulse={p.status === "live"} size={48} /></span>
          </span>
        ))}
      </div>
      <ul ref={list} className={h.legend}>
        {ORDER.map((status, i) => {
          const card = cards[i];
          if (!card) return null;
          return (
            <li key={status} className={h.legendRow} data-on={i < lit || undefined}>
              <StatusSymbol status={status} size={24} className={h.legendSymbol} />
              <span className={h.legendWord}>{card.title}</span>
              <span className={h.legendLine}>{card.line}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
