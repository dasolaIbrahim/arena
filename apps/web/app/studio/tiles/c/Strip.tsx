import { AppIcon, STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { dateShort, km, time } from "@arena/format";
import type { TileData } from "../data";
import s from "./tile.module.css";

/** Five of the six: Closed is red, and red appears nowhere in the sample (the brief). */
const STATUSES: Status[] = ["live", "available", "booked", "full", "ask"];

/** The matchday ticket after poster 10: the kick-off as the one number, a two-row bill with hairlines, a perforation, the check-in strip. */
export function Ticket({ data }: { data: TileData }) {
  const a = data.arena;
  const b = data.booking;
  return (
    <article className={`${s.panel} ${s.night} ${s.ticket}`} aria-label="Matchday ticket">
      <div className={s.ticketTop}>
        <span className={`t-label tnum ${s.muted}`}>{dateShort(b.date)}</span>
        <span className={`t-label tnum ${s.muted}`}>{b.code}</span>
      </div>
      <div className={s.ticketHead}>
        <p className={s.ticketTime}>
          <span className="t-score-m">{time(b.start).toUpperCase()}</span>
          <span className={`t-body ${s.muted}`}>to {time(b.end)}</span>
        </p>
        <h3 className="t-title-m">{a.name} · {a.venue}</h3>
      </div>
      <dl className={s.rows}>
        <div className={s.row}>
          <dt className={`t-body ${s.muted}`}>Where</dt>
          <dd className="t-body tnum">{a.area} · {km(a.distanceKm)}</dd>
        </div>
        <div className={s.row}>
          <dt className={`t-body ${s.muted}`}>Players</dt>
          <dd className="t-body tnum">{b.players}</dd>
        </div>
      </dl>
      <div className={s.perf} aria-hidden="true">
        <span className={s.notch} />
        <span className={`${s.notch} ${s.notchR}`} />
      </div>
      <div className={s.ticketFoot}>
        <StatusSymbol status="booked" size={20} />
        <span className="t-body tnum">Check-in opens {time(b.checkInOpens)}</span>
      </div>
    </article>
  );
}

/** The six badges in a row with Stone labels (poster 11), and the app icon with the footer line the posters use. */
export function Badges() {
  return (
    <section className={s.panel} aria-label="Status badges and app icon">
      <div className={s.badges}>
        {STATUSES.map((st) => (
          <div key={st} className={s.badge}>
            <StatusSymbol status={st} size={32} pulse={st === "live"} />
            <span className={`t-caption ${s.stone}`}>{STATUS_LABEL[st]}</span>
          </div>
        ))}
      </div>
      <div className={s.footer}>
        <AppIcon size={56} radius={12} outline />
        <div>
          <div className="t-body-strong">ARENA</div>
          <div className={`t-caption ${s.stone}`}>Find, book and play near you</div>
        </div>
      </div>
    </section>
  );
}

/** The owner's pairing, then the ladder: title, label, caption and the scoreboard line with tabular numerals. */
export function Type({ data }: { data: TileData }) {
  const a = data.arena;
  return (
    <section className={`${s.panel} ${s.type}`} aria-label="Type">
      <h3 className="t-display-l" style={{ textWrap: "balance" }}>{data.headline}</h3>
      <p className={`t-body ${s.stone} ${s.support}`}>{data.support}</p>
      <div className={s.ladder}>
        <div className="t-title-l">{a.name} · {a.venue}</div>
        <div className="t-label tnum">{dateShort(data.booking.date)} · {time(data.booking.start)} to {time(data.booking.end)}</div>
        <div className={`t-caption tnum ${s.stone}`}>{a.area} · {km(a.distanceKm)} · open till {time(a.openTill)}</div>
        <div className="t-score-l">7–5 ₦3,000</div>
        <div className="t-score-l">1.2 KM 7 PM</div>
      </div>
    </section>
  );
}

const SHARES: { name: string; token: string; share: number; use: string }[] = [
  { name: "Black", token: "var(--palette-black)", share: 55, use: "The ground" },
  { name: "Night", token: "var(--palette-night)", share: 20, use: "The map · the ticket" },
  { name: "Chalk", token: "var(--palette-chalk)", share: 12, use: "Type · the pin · what you picked" },
  { name: "Pitch", token: "var(--palette-pitch)", share: 6, use: "Free hours · available · booked" },
  { name: "Mint", token: "var(--palette-mint)", share: 4, use: "The light theme only" },
  { name: "Signal", token: "var(--palette-signal)", share: 3, use: "The dot · Live · Pay" },
];

/** Colour as it is used here: the share of a frame as one line of colour, named once underneath. No swatches, no legend. */
export function Colour() {
  return (
    <section className={`${s.panel} ${s.colour}`} aria-label="Colour">
      <div className={s.share} aria-hidden="true">
        {SHARES.map((c) => (
          <span key={c.name} style={{ flex: c.share, background: c.token }} />
        ))}
      </div>
      <p className={`t-caption tnum ${s.stone}`}>{SHARES.map((c) => `${c.name} ${c.share}`).join(" · ")}</p>
    </section>
  );
}
