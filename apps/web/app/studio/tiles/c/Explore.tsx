import { MapPin, MARK_BOX, STATUS_LABEL } from "@arena/brand";
import { km } from "@arena/format";
import { PhoneFrame } from "../PhoneFrame";
import type { TileData } from "../data";
import { StatusPill } from "../../_shared/StatusPill";
import { Icon } from "./icons";
import { Photo, TABS, TabBar } from "./chrome";
import s from "./tile.module.css";

/** The data's 390 × 520 map sits under the search chrome; its origin is this far down the phone. */
const MAP_TOP = 160;
const TIP_X = (24 - MARK_BOX.x) / MARK_BOX.w;

const SPORTS = ["All", "5-a-side", "Basketball", "Padel"];

/** Night streets after poster 02: soft curves in a lighter green at two weights. No tiles, no labels. */
function Streets() {
  return (
    <svg className={s.streets} viewBox="0 0 390 844" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="var(--palette-green-700)" strokeLinecap="round">
        <g strokeWidth={6}>
          <path d="M-20 300C120 280 260 330 420 290" />
          <path d="M132-20C112 200 162 500 122 880" />
          <path d="M-20 560C100 540 240 600 420 560" />
        </g>
        <g strokeWidth={3} opacity={0.7}>
          <path d="M262-20C252 250 302 600 272 880" />
          <path d="M-20 178C140 168 250 198 420 158" />
          <path d="M40-20C60 300 20 600 50 880" />
          <path d="M-20 700C160 690 300 730 420 700" />
          <path d="M342-20C332 300 362 500 352 880" />
          <path d="M-20 430C120 420 260 450 420 420" />
        </g>
      </g>
    </svg>
  );
}

/** Explore: the Night map, three pins by sport and status, glass search and chips, the glass peek card, the dock with the lens on Explore. */
export function Explore({ data }: { data: TileData }) {
  const a = data.arena;
  return (
    <PhoneFrame ground="var(--color-surface-map)">
      <Streets />
      {data.nearby.map((n) => {
        const size = n.status === "live" ? 48 : 36;
        const w = (size * MARK_BOX.w) / MARK_BOX.h;
        return (
          <MapPin
            key={n.name}
            sport={n.sport}
            status={n.status}
            size={size}
            pulse={n.status === "live"}
            title={`${n.name} · ${n.venue} · ${STATUS_LABEL[n.status]}`}
            className={s.pin}
            style={{ left: n.x - w * TIP_X, top: n.y + MAP_TOP - size }}
          />
        );
      })}

      <div className={s.mapTop}>
        <div className={`${s.glass} ${s.search}`} role="search">
          <Icon name="search" size={20} />
          <span className="t-body">Find a pitch near you</span>
        </div>
        <div className={s.chips}>
          {SPORTS.map((x, i) => (
            <span key={x} className={`t-label ${s.chip} ${i === 0 ? s.chipOn : s.glass}`}>{x}</span>
          ))}
        </div>
      </div>

      <article className={`${s.glass} ${s.peek}`} aria-label={`${a.name} · ${a.venue}`}>
        <Photo src={a.photo} alt="" className={s.thumb} />
        <div className={s.peekText}>
          <StatusPill status={a.status} size="s" pulse style={{ justifySelf: "start" }}>
            {STATUS_LABEL[a.status]} · {a.playing} playing
          </StatusPill>
          <h3 className="t-body-strong">{a.name} · {a.venue}</h3>
          <p className={`t-caption tnum ${s.muted}`}>{a.area} · {km(a.distanceKm)}</p>
        </div>
      </article>

      <TabBar tabs={TABS} active={1} />
    </PhoneFrame>
  );
}
