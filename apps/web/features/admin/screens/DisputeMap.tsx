"use client";
// The case's map, drawn the way the app draws maps (docs/15 §5): a Black ground, streets in line.default, the venue as its
// pin, the phone's points as Signal dots numbered in order, a 200 m ring for the check-in radius. No tiles: an SVG from
// the points' offsets to the venue, so the same drawing serves the console and the kitchen sink.
import { MapPin, type Sport } from "@arena/brand";
import { en } from "@arena/copy";
import { Icon, cx } from "@arena/ui-web";
import s from "./disputemap.module.css";

export interface MapPoint { at: string; distanceM: number; location: { lat: number; lng: number } }
const W = 360;
const H = 240;
const RING_M = 200;
const L = en.admin.disputes.legend;

export function DisputeMap({ venue, points, sport = "football5", className }: { venue: { name: string; location: { lat: number; lng: number } }; points: readonly MapPoint[]; sport?: Sport; className?: string }) {
  const cx0 = W / 2;
  const cy0 = H / 2 + 10;
  const far = Math.max(RING_M * 1.3, ...points.map((p) => p.distanceM * 1.2));
  const k = (H / 2 - 24) / far; // px per metre
  const cosLat = Math.cos((venue.location.lat * Math.PI) / 180);
  const xy = (p: MapPoint) => ({ x: cx0 + (p.location.lng - venue.location.lng) * 111_320 * cosLat * k, y: cy0 - (p.location.lat - venue.location.lat) * 110_540 * k });
  return (
    <figure className={cx(s.map, className)}>
      <div className={s.stage}>
        <svg viewBox={`0 0 ${W} ${H}`} className={s.svg} role="img" aria-label={en.admin.disputes.mapLabel(venue.name)}>
          <rect width={W} height={H} className={s.ground} />
          <g className={s.streets}>
            <path d={`M0 ${cy0 - 74} L${W} ${cy0 - 96}`} />
            <path d={`M0 ${cy0 + 52} L${W} ${cy0 + 34}`} />
            <path d={`M${cx0 - 104} 0 L${cx0 - 78} ${H}`} />
            <path d={`M${cx0 + 118} 0 L${cx0 + 92} ${H}`} />
            <path d={`M${cx0 - 28} ${cy0 - 92} L${cx0 - 2} ${H}`} />
          </g>
          <circle cx={cx0} cy={cy0} r={RING_M * k} className={s.ring} />
          {points.map((p, i) => {
            const { x, y } = xy(p);
            return (
              <g key={p.at}>
                <line x1={cx0} y1={cy0} x2={x} y2={y} className={s.tether} />
                <circle cx={x} cy={y} r={10} className={s.dot} />
                <text x={x} y={y} className={s.dotLabel} textAnchor="middle" dominantBaseline="central">{i + 1}</text>
              </g>
            );
          })}
        </svg>
        <div className={s.pin} style={{ left: `${(cx0 / W) * 100}%`, top: `${(cy0 / H) * 100}%` }} aria-hidden="true">
          <MapPin sport={sport} size={32} />
        </div>
      </div>
      <figcaption className={cx("t-caption", s.legend)}>
        <span className={s.legendItem}><Icon name="location" size={16} />{L.venue}</span>
        <span className={s.legendItem}><span className={s.legendDot} />{L.point}</span>
        <span className={s.legendItem}><span className={s.legendRing} />{L.ring}</span>
      </figcaption>
    </figure>
  );
}
