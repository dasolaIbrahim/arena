import type { CSSProperties, ReactNode } from "react";
import { AppIcon, Logo, MapPin, PinMark, STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { dateShort, naira, time, timeRange } from "@arena/format";
import { PhoneFrame } from "../PhoneFrame";
import { StatusPill } from "../../_shared/StatusPill";
import type { Slot, TileData } from "../data";
import { Glass, Icon, PinPhoto, Streets, type IconName } from "./parts";
import s from "./tile.module.css";

/**
 * Tile B · Editorial, poster-led. The sixteen posters brought into the app: two phones, Black then Night, like the
 * gallery's pairs; the arena cut into the pin; capitals that run wide; the ticket as a poster with a ghost numeral.
 * One matchday moment per screen.
 */
export function TileB({ data }: { data: TileData }) {
  return (
    <div className={s.root}>
      <PhoneFrame>
        <Home data={data} />
      </PhoneFrame>
      <PhoneFrame ground="var(--color-surface-map)">
        <Explore data={data} />
      </PhoneFrame>
      <Ticket data={data} />
      <Badges />
      <TypeSpecimen data={data} />
      <Colour data={data} />
      <Motion data={data} />
    </div>
  );
}

/* ---------- Phone 1 · Home, on Black (posters 01 and 08) ---------- */

const TABS: { name: TileData["tabs"][number]; icon: IconName }[] = [
  { name: "Home", icon: "home" },
  { name: "Explore", icon: "explore" },
  { name: "Bookings", icon: "bookings" },
  { name: "Live", icon: "live" },
  { name: "Profile", icon: "profile" },
];

function Home({ data }: { data: TileData }) {
  return (
    <div className={s.home}>
      <header className={s.homeHead}>
        <Logo size={28} />
      </header>
      <div className={s.hero}>
        <PinPhoto src={data.arena.photo} alt={data.arena.photoAlt} height={420} scrim zoom={1.1} shift={[-0.04, -0.135]} />
      </div>
      <h1 className={`t-display-xl ${s.headline}`}>
        <Headline text={data.headline} lines={[2, 1, 1]} />
      </h1>
      <ArenaCard data={data} />
      <TabBar active={0} className={s.tabbarHome} />
    </div>
  );
}

/** Poster headlines break where the phrase breaks, never on an orphan: "Tap the" / "green" / "dot" at 56, "Tap the" / "green dot" at 40. */
function Headline({ text, lines = [2, 2] }: { text: string; lines?: number[] }) {
  const words = text.split(" ");
  const out: ReactNode[] = [];
  let i = 0;
  lines.forEach((n, k) => {
    const part = words.slice(i, i + n).join(" ");
    i += n;
    if (!part) return;
    out.push(k > 0 ? <br key={`b${k}`} /> : null, part);
  });
  if (i < words.length) out.push(<br key="rest" />, words.slice(i).join(" "));
  return <>{out}</>;
}

function ArenaCard({ data }: { data: TileData }) {
  const a = data.arena;
  return (
    <article className={s.card} aria-label={`${a.name} · ${a.venue}`}>
      <div className={s.cardTop}>
        <StatusPill status={a.status} size="s" pulse style={{ background: "var(--palette-black)", color: "var(--palette-chalk)" }}>
          {STATUS_LABEL[a.status]} · {a.playing} playing
        </StatusPill>
        <span className={`t-caption tnum ${s.rating}`}>
          <Icon name="star" size={14} />
          {a.rating} ({a.ratingCount})
        </span>
      </div>
      <h2 className={`t-title-m ${s.cardName}`}>
        {a.name} · {a.venue}
      </h2>
      <p className={`t-caption ${s.cardMeta}`}>
        <Icon name="court5" size={16} />
        {a.area} · {a.distanceKm} km
      </p>
      <p className={`t-body-strong tnum ${s.cardPrice}`}>from {naira(a.priceFromKobo)}/hr</p>
      <TodayStrip slots={data.slots} />
    </article>
  );
}

function TodayStrip({ slots }: { slots: readonly Slot[] }) {
  const first = slots[0];
  const last = slots[slots.length - 1];
  return (
    <div className={s.today} aria-label="Today">
      <span className={`t-caption tnum ${s.todayEnd}`}>{first ? time(first.start) : ""}</span>
      <div className={s.todayBars}>
        {slots.map((x) => (
          <span key={x.start} className={s.todayBar} data-state={x.state} title={`${time(x.start)} · ${x.state}`} />
        ))}
      </div>
      <span className={`t-caption tnum ${s.todayEnd}`}>{last ? time(last.start) : ""}</span>
    </div>
  );
}

function TabBar({ active, className, lensClass }: { active: number; className?: string; lensClass?: string }) {
  return (
    <Glass className={`${s.tabbar} ${className ?? ""}`}>
      <nav className={s.tabs} aria-label="Tabs">
        <span className={`${s.lens} ${lensClass ?? ""}`} style={{ "--tab": active } as CSSProperties} aria-hidden="true" />
        {TABS.map((t, i) => (
          <a key={t.name} className={`t-label ${s.tab}`} href="#" data-i={i} aria-current={i === active ? "page" : undefined} onClick={(e) => e.preventDefault()}>
            <span className={s.tabIcon}>
              <Icon name={t.icon} className={s.tabIconOff} />
              <Icon name={t.icon} className={s.tabIconOn} />
            </span>
            {t.name}
          </a>
        ))}
      </nav>
    </Glass>
  );
}

/* ---------- Phone 2 · Explore with the booking sheet, on Night (posters 02 and 09) ---------- */

const SPORT_CHIPS = ["5-a-side", "Basketball", "Padel", "Tennis", "Volleyball"];

function Explore({ data }: { data: TileData }) {
  const a = data.arena;
  const live = data.nearby.find((p) => p.status === "live") ?? data.nearby[0];
  if (!live) return null;
  const scale = 0.55;
  const top = 160;
  return (
    <div className={s.explore}>
      <Streets />
      <span className={s.mapShade} aria-hidden="true" />
      {data.nearby.map((p) => {
        const selected = p.status === "live";
        const size = selected ? 64 : 40;
        const w = (size * 38.75) / 45.25;
        return (
          <MapPin
            key={p.venue}
            sport={p.sport}
            status={p.status}
            size={size}
            pulse={selected}
            title={`${p.venue} · ${STATUS_LABEL[p.status]}`}
            className={s.mapPin}
            style={{ left: p.x - 0.4645 * w, top: top + p.y * scale - size }}
          />
        );
      })}
      <StatusPill status="live" size="s" pulse style={{ position: "absolute", left: live.x + 0.5355 * ((64 * 38.75) / 45.25) + 8, top: top + live.y * scale - 64 + 9 }}>
        Live · {live.playing} playing
      </StatusPill>

      <div className={s.controls}>
        <Glass className={`t-body ${s.search}`}>
          <Icon name="search" size={20} />
          Search courts near you
        </Glass>
        <div className={s.chips}>
          {SPORT_CHIPS.map((c, i) => (
            <Glass key={c} className={`t-label ${s.chip}`} style={i === 0 ? { background: "var(--color-surface-inverse)", color: "var(--color-text-inverse)" } : undefined}>
              {c}
            </Glass>
          ))}
        </div>
      </div>

      <section className={s.sheet} aria-label="Book a slot">
        <span className={s.handle} aria-hidden="true" />
        <div className={s.sheetHead}>
          <h2 className={`t-title-m ${s.sheetName}`}>
            {a.name} · {a.venue}
          </h2>
          <p className={`t-caption ${s.sheetMeta}`}>
            {a.area} · {a.distanceKm} km · open till {time(a.openTill)}
          </p>
        </div>
        <DateStrip dates={data.dates} selected={data.booking.date} />
        {/* 4 pm is past and has scrolled off; the lane shows whole chips, 5 pm to 10 pm, 11 pm fading in at the edge. */}
        <SlotLane slots={data.slots.filter((x) => x.state !== "past")} selected={data.selected} />
      </section>

      <Glass className={s.checkout}>
        <div className={s.hold}>
          <p className={s.holdRow}>
            <span className={`t-label ${s.holdLabel}`}>Held for you ·</span>
            <span className={`t-score-m ${s.holdTime}`}>{clock(data.booking.holdSeconds)}</span>
          </p>
          <span className={s.drain} aria-hidden="true">
            <span className={s.drainLine} style={{ transform: `scaleX(${data.booking.holdSeconds / 600})` }} />
          </span>
          <p className={`t-body-strong tnum ${s.total}`}>
            {naira(data.booking.totalKobo)} <span className={s.totalMeta}>· {timeRange(data.booking.start, data.booking.end)}</span>
          </p>
        </div>
        <button type="button" className={`t-button tnum ${s.pay}`}>
          Pay {naira(data.booking.totalKobo)}
        </button>
      </Glass>
    </div>
  );
}

function clock(seconds: number) {
  const m = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function DateStrip({ dates, selected }: { dates: readonly Date[]; selected: Date }) {
  return (
    <div className={s.dates} role="radiogroup" aria-label="Day">
      {dates.map((d) => {
        const on = d.getTime() === selected.getTime();
        return (
          <span key={d.getTime()} className={s.day} data-on={on || undefined} role="radio" aria-checked={on}>
            <span className={`t-score-m ${s.dayNum}`}>{d.getDate()}</span>
            <span className={`t-label ${s.dayName}`}>{dateShort(d).slice(0, 3)}</span>
          </span>
        );
      })}
    </div>
  );
}

function SlotLane({ slots, selected }: { slots: readonly Slot[]; selected: { start: string; end: string } }) {
  const out: ReactNode[] = [];
  for (let i = 0; i < slots.length; i++) {
    const x = slots[i];
    if (!x) continue;
    if (x.start === selected.start) {
      const end = slots[i + 1] ?? x;
      out.push(
        <span key="sel" className={`t-button tnum ${s.slotSel}`} role="radio" aria-checked="true" aria-label={timeRange(selected.start, selected.end)}>
          <span>{time(x.start)}</span>
          <span>{time(end.start)}</span>
        </span>,
      );
      i++;
      continue;
    }
    out.push(
      <span key={x.start} className={`t-button tnum ${s.slot}`} data-state={x.state} role="radio" aria-checked="false">
        {x.state === "live" && <span className={s.slotDot} aria-hidden="true" />}
        {time(x.start)}
      </span>,
    );
  }
  return (
    <div className={s.laneClip}>
      <div className={s.lane} role="radiogroup" aria-label="Time">
        {out}
      </div>
    </div>
  );
}

/* ---------- The ticket as a poster (poster 10, light), with a ghost numeral behind ---------- */

function Ticket({ data }: { data: TileData }) {
  const b = data.booking;
  const a = data.arena;
  const kick = time(b.start);
  return (
    <article className={s.ticket} aria-label="Matchday ticket">
      <span className={`${s.ghost}`} aria-hidden="true">
        {kick.replace(/\D/g, "")}
      </span>
      <header className={s.ticketHead}>
        <PinMark status="booked" size={28} color="var(--palette-black)" title="Booked" />
        <span className={`t-label tnum ${s.code}`}>{b.code}</span>
      </header>
      <h2 className={`t-display-xl ${s.ticketTitle}`}>
        {kick}
        <br />
        to {time(b.end)}
      </h2>
      <dl className={s.table}>
        <Row k="Where" v={`${a.name} · ${a.venue}`} />
        <Row k="Kick-off" v={`${dateShort(b.date)} · ${kick}`} />
        <Row k="Players" v={String(b.players)} />
        <Row k="Paid" v={naira(b.totalKobo)} num />
      </dl>
      <div className={s.perf} aria-hidden="true" />
      <footer className={`t-body ${s.stub}`}>
        <StatusSymbol status="booked" size={20} />
        Booked · check-in opens {time(b.checkInOpens)}
      </footer>
    </article>
  );
}

function Row({ k, v, num }: { k: string; v: string; num?: boolean }) {
  return (
    <div className={s.row}>
      <dt className={`t-label ${s.rowKey}`}>{k}</dt>
      <dd className={`t-body ${num ? "tnum" : ""} ${s.rowVal}`}>{v}</dd>
    </div>
  );
}

/* ---------- The app icon footer and the badge row (poster 11; Closed is left out: red nowhere in the sample) ---------- */

const BADGES: Status[] = ["live", "available", "booked", "full", "ask"];

function Badges() {
  return (
    <section className={s.badges} aria-label="Status badges">
      <div className={s.footerLockup}>
        <AppIcon size={56} radius={12} outline />
        <div>
          <p className="t-body-strong">ARENA</p>
          <p className={`t-caption ${s.muted}`}>Find, book and play near you</p>
        </div>
      </div>
      <ul className={s.badgeRow}>
        {BADGES.map((st) => (
          <li key={st} className={s.badge}>
            <StatusSymbol status={st} size={32} pulse={st === "live"} />
            <span className={`t-caption ${s.muted}`}>{STATUS_LABEL[st]}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Type: the owner's pairing ---------- */

function TypeSpecimen({ data }: { data: TileData }) {
  const a = data.arena;
  return (
    <section className={s.type} aria-label="Type">
      <h2 className={`t-display-l ${s.typeHeadline}`}>
        <Headline text={data.headline} />
      </h2>
      <p className={`t-body ${s.support}`}>{data.support}</p>
      <div className={s.ladder}>
        <p className="t-title-l">
          {a.name} · {a.venue}
        </p>
        <p className="t-label">Kick-off · {dateShort(data.booking.date)}</p>
        <p className={`t-caption ${s.muted}`}>
          {a.area} · {a.distanceKm} km · open till {time(a.openTill)}
        </p>
        <p className="t-score-l">7–5 ₦3,000</p>
        <p className="t-score-l">1.2 KM 7 PM</p>
      </div>
    </section>
  );
}

/* ---------- Colour, the brand book's way (p 17): one small poster where each colour does its job at its share ---------- */

const SHARES = "Black 55 · Night 20 · Chalk 12 · Pitch 6 · Mint 4 · Signal 3";

function Colour({ data }: { data: TileData }) {
  return (
    <section className={s.colour} aria-label="Colour, as applied">
      <div className={s.poster}>
        <div className={s.posterNight} aria-hidden="true">
          <span className={s.posterCourt} />
          <PinMark size={88} color="var(--palette-chalk)" className={s.posterPin} />
          <span className={s.posterDot} />
        </div>
        <h2 className={`t-display-l ${s.posterHeadline}`}>
          It&rsquo;s on in
          <br />
          {data.arena.area}
        </h2>
        <span className={`t-label ${s.posterStub}`}>
          <StatusSymbol status="booked" size={16} />
          Booked
        </span>
      </div>
      <p className={`t-caption tnum ${s.muted}`}>{SHARES}</p>
    </section>
  );
}

/* ---------- Motion: slot select, the price roll, the tab-bar lens. Loops every 3 s on the one easing. ---------- */

function Motion({ data }: { data: TileData }) {
  const price = naira(data.booking.slotKobo);
  const chars = [...price];
  return (
    <section className={s.motion} aria-label="Motion sample">
      <div className={s.mLane} aria-hidden="true">
        <span className={`t-button tnum ${s.slot}`} data-state="taken">6 pm</span>
        <span className={s.mSel}>
          <span className={s.mExtClip}>
            <span className={s.mExt} />
          </span>
          <span className={s.mFill} />
          <span className={`t-button tnum ${s.mLabel}`} data-at="7">
            <span className={s.mOff}>7 pm</span>
            <span className={s.mOn}>7 pm</span>
          </span>
          <span className={`t-button tnum ${s.mLabel}`} data-at="8">
            <span className={s.mOff}>8 pm</span>
            <span className={s.mOn}>8 pm</span>
          </span>
        </span>
        <span className={`t-button tnum ${s.slot}`} data-state="taken">9 pm</span>
        <span className={`t-button tnum ${s.slot}`} data-state="free">10 pm</span>
      </div>
      <p className={`t-score-m ${s.mPrice}`} aria-hidden="true">
        <span className={s.mZero}>₦0</span>
        <span className={s.mRoll}>
          {chars.map((c, i) => (
            <span key={i} className={s.mDigit} style={{ "--i": chars.length - 1 - i } as CSSProperties}>
              {c}
            </span>
          ))}
        </span>
      </p>
      <TabBar active={0} className={s.mTabbar} lensClass={s.mLens} />
    </section>
  );
}
