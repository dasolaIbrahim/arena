import { Logo, STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { km, naira, timeRange } from "@arena/format";
import { PhoneFrame } from "../PhoneFrame";
import type { TileData } from "../data";
import { StatusPill } from "../../_shared/StatusPill";
import { Icon } from "./icons";
import { Photo, TABS, TabBar } from "./chrome";
import s from "./tile.module.css";

/** Tile-only feed rows. Phase 2 reads these from the mock API (arenas near you, what's on now first). */
const FEED: { name: string; venue: string; area: string; status: Status; note: string; km: number; fromKobo: number; photo: string; alt: string }[] = [
  { name: "Pitch A", venue: "Legends Court", area: "Surulere", status: "live", note: "8 playing", km: 2.1, fromKobo: 1250000, photo: "/tiles/night-run.jpg", alt: "A player running across a floodlit pitch at night" },
  { name: "Court 1", venue: "Yaba Hoops", area: "Yaba", status: "available", note: "free from 6 pm", km: 3.4, fromKobo: 800000, photo: "/tiles/hoops-night.jpg", alt: "A basketball court under one light at night" },
];

/**
 * Home, round 4 (owner, 18 Dec 20:40: "simplicity is the ultimate sophistication"). A calm feed: the lockup, one headline,
 * your next game, then one arena per row at full width, the way a photo feed shows one picture at a time. No outlines: each
 * card is one step up in surface. The one pill on the screen is the live arena's. The feed runs on under the glass dock.
 */
export function Home({ data }: { data: TileData }) {
  const b = data.booking;
  return (
    <PhoneFrame>
      <div className={s.screen}>
        <header className={s.homeHead}>
          <Logo size={28} />
          <a className={s.iconBtn} href="#menu" aria-label="Menu">
            <Icon name="menu" />
          </a>
        </header>

        <h1 className={`t-display-m ${s.homeTitle}`}>Game on near you</h1>

        <a className={s.nextGame} href="#ticket">
          <span className={s.nextText}>
            <span className={`t-caption ${s.stone}`}>Your next game</span>
            <span className="t-body-strong tnum">Tonight · {timeRange(b.start, b.end)} · {data.arena.name}</span>
          </span>
          <Icon name="chevron" size={20} className={s.stone} />
        </a>

        <div className={s.feed}>
          {FEED.map((r, i) => (
            <article key={r.name} className={s.feedCard} aria-label={`${r.name} · ${r.venue}`}>
              <div className={s.feedPhoto}>
                <Photo src={r.photo} alt={r.alt} className={`${s.photo} ${s.feedImg}`} />
                {i === 0 && (
                  <StatusPill status={r.status} size="s" pulse className={s.feedPill}>
                    {STATUS_LABEL[r.status]} · {r.note}
                  </StatusPill>
                )}
              </div>
              <div className={s.feedText}>
                <h2 className="t-title-m">{r.name} · {r.venue}</h2>
                <span className={`t-caption tnum ${s.stone} ${s.feedMeta}`}>
                  {i > 0 && <StatusSymbol status={r.status} size={12} />}
                  {i > 0 && `${STATUS_LABEL[r.status]} · `}
                  {r.area} · {km(r.km)} ·{" "}
                  <span><span className={s.feedPrice}>{naira(r.fromKobo)}</span>/hr</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
      <TabBar tabs={TABS} active={0} />
    </PhoneFrame>
  );
}
