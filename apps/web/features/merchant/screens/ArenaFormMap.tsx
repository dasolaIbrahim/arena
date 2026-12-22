"use client";
// The map pin picker: a Night map panel drawn in lines (the arena page's small map, no map SDK), the arena's Live Pin
// with its sport, and the 200 m check-in radius around the tip. Drag the pin (it follows the pointer from where it was
// grabbed), click the map to move it there, or focus it and use the arrow keys (10 m, Shift 50 m).
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import type { Sport } from "@arena/api";
import { MARK_BOX, MapPin } from "@arena/brand";
import { en } from "@arena/copy";
import { Button, cx } from "@arena/ui-web";
import { metresBetween, type LatLng } from "../data-arenas";
import s from "./arenaForm.module.css";

const E = en.merchantWeb.arenaEdit;
/** Metres across the panel's width. At ~600 px the 200 m ring is about a fifth of it. */
const SPAN_M = 1100;
const RADIUS_M = 200;
const PIN = 48;
/** The tip sits at x 24 of the 48 grid, at the foot of the mark box. */
const TIP_X = (PIN * (24 - MARK_BOX.x)) / MARK_BOX.h;
const EDGE = 28; // the tip stays this far inside the panel
const M_PER_LAT = 110_540;
const mPerLng = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

/** Night streets after the brand's poster 02 and the player's arena page: soft curves at two weights, no labels. */
function Streets() {
  return (
    <svg className={s.streets} viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="var(--palette-green-700)" strokeLinecap="round">
        <g strokeWidth={10}>
          <path d="M-20 214C140 194 300 240 660 198" />
          <path d="M232-20C218 90 250 220 236 340" />
        </g>
        <g strokeWidth={4} opacity={0.7}>
          <path d="M-20 92C160 84 360 112 660 78" />
          <path d="M478-20C462 120 498 232 482 340" />
          <path d="M66-20C82 110 54 230 72 340" />
          <path d="M-20 288C180 278 380 302 660 272" />
          <path d="M236 150C300 140 380 120 478 150" />
          <path d="M350 -20C356 40 344 70 360 110" />
        </g>
      </g>
    </svg>
  );
}

export function PinPicker({ centre, value, sport, onChange, id }: { centre: LatLng; value: LatLng; sport: Sport; onChange: (v: LatLng) => void; id?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const grab = useRef<{ dx: number; dy: number } | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => { if (e) setSize({ w: e.contentRect.width, h: e.contentRect.height }); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ppm = size.w / SPAN_M;
  const clamp = (x: number, y: number) => ({ x: Math.min(size.w - EDGE, Math.max(EDGE, x)), y: Math.min(size.h - EDGE / 2, Math.max(PIN, y)) });
  const toPx = (p: LatLng) => clamp(size.w / 2 + (p.lng - centre.lng) * mPerLng(centre.lat) * ppm, size.h / 2 - (p.lat - centre.lat) * M_PER_LAT * ppm);
  const toLatLng = (x: number, y: number): LatLng => ({ lat: centre.lat - (y - size.h / 2) / ppm / M_PER_LAT, lng: centre.lng + (x - size.w / 2) / ppm / mPerLng(centre.lat) });
  const at = drag ?? toPx(value);
  const r = RADIUS_M * ppm;
  const moved = Math.round(metresBetween(centre, value) / 5) * 5;

  const down = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0 || !box.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = box.current.getBoundingClientRect();
    grab.current = { dx: e.clientX - rect.left - at.x, dy: e.clientY - rect.top - at.y };
    setDrag(at);
  };
  const move = (e: PointerEvent<HTMLButtonElement>) => {
    if (!grab.current || !box.current) return;
    const rect = box.current.getBoundingClientRect();
    setDrag(clamp(e.clientX - rect.left - grab.current.dx, e.clientY - rect.top - grab.current.dy));
  };
  const up = () => {
    if (!grab.current) return;
    grab.current = null;
    if (drag) onChange(toLatLng(drag.x, drag.y));
    setDrag(null);
  };
  const key = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = (e.shiftKey ? 50 : 10) * ppm;
    const d = { ArrowUp: [0, -step], ArrowDown: [0, step], ArrowLeft: [-step, 0], ArrowRight: [step, 0] }[e.key];
    if (!d) return;
    e.preventDefault();
    const p = clamp(at.x + d[0]!, at.y + d[1]!);
    onChange(toLatLng(p.x, p.y));
  };
  // A click on the map (not the pin) moves the pin there, on the brand easing.
  const place = (e: MouseEvent<HTMLDivElement>) => {
    if (!box.current || (e.target as Element).closest("button")) return;
    const rect = box.current.getBoundingClientRect();
    const p = clamp(e.clientX - rect.left, e.clientY - rect.top);
    onChange(toLatLng(p.x, p.y));
  };

  return (
    <div className={s.mapField}>
      <div ref={box} className={cx(s.map, drag && s.mapDragging)} onClick={place} role="group" aria-label={E.map}>
        <Streets />
        {size.w > 0 && (
          <>
            <span className={s.ring} style={{ width: 2 * r, height: 2 * r, transform: `translate(${at.x - r}px, ${at.y - r}px)` }} aria-hidden="true">
              <span className={cx("t-caption", s.ringLabel)}>{E.radius}</span>
            </span>
            <span className={s.pinShadow} style={{ transform: `translate(${at.x}px, ${at.y}px)` }} aria-hidden="true" />
            <button
              id={id}
              type="button"
              className={s.pin}
              style={{ transform: `translate(${at.x - TIP_X}px, ${at.y - PIN}px)` }}
              aria-label={E.pinLabel}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={up}
              onKeyDown={key}
            >
              <span className={s.pinLift}><MapPin sport={sport} size={PIN} /></span>
            </button>
          </>
        )}
      </div>
      <div className={s.mapFoot}>
        <span className={cx("t-caption", s.secondary)}>{E.pinHint} · {E.radiusNote}</span>
        <span className={s.mapMoved} aria-live="polite">
          {moved >= 5 && (
            <>
              <span className={cx("t-caption", s.secondary, "tnum")}>{E.moved(moved)}</span>
              <Button variant="ghost" size="s" onClick={() => onChange({ ...centre })}>{E.resetPin}</Button>
            </>
          )}
        </span>
      </div>
    </div>
  );
}
