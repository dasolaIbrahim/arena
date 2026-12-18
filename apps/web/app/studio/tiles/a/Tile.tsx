import type { CSSProperties, ReactNode } from "react";
import { AppIcon, Logo, MapPin, STATUS_LABEL, StatusSymbol, type Status } from "@arena/brand";
import { dateShort, km, naira, time, timeRange } from "@arena/format";
import { StatusPill } from "../../_shared/StatusPill";
import { PhoneFrame } from "../PhoneFrame";
import type { Slot, TileData } from "../data";
import { BackIcon, SearchIcon, SportGlyph, StarIcon, TabIcon, type Tab } from "./icons";
import s from "./tile.module.css";

/**
 * Tile A · Faithful Floodlight. The brand book's own product frames, sharpened: Night maps and panels on a Black base,
 * Chalk cards, Signal only where something is live or needs a tap. Chalk lines with a grammar (dashed = not yet,
 * solid = settled, lit = now). Photo above, solid sheet below. One light on.
 */
export function TileA({ data }: { data: TileData }) {
  return (
    <div className={s.root}>
      <HomeScreen data={data} />
      <BookScreen data={data} />
      <MapPanel data={data} />
      <Ticket data={data} />
      <Badges />
      <TypeSpecimen data={data} />
      <ColourShare />
      <MotionPanel data={data} />
    </div>
  );
}

const BADGES: Status[] = ["live", "available", "booked", "full", "ask"];
const TABS: Tab[] = ["Home", "Explore", "Bookings", "Live", "Profile"];
/** The data's pins sit on a 390 × 520 map; the glass search and chips take the top of the panel, so the map starts lower. */
const MAP_OFFSET_Y = 56;

function holdClock(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/* ---------- Phone 1 · Home: the lockup, the headline, the card, the dock ---------- */

function HomeScreen({ data }: { data: TileData }) {
  const a = data.arena;
  const next = data.nearby.find((n) => n.status === "available");
  return (
    <PhoneFrame>
      <div className={s.screen}>
        <header className={s.header}>
          <Logo size={28} />
        </header>
        <h1 className={`t-display-l ${s.headline} ${s.homeHeadline} ${s.inset}`}>Game on in {a.area}</h1>
        <p className={`t-body ${s.support} ${s.homeSupport} ${s.inset}`}>Find a 5-a-side near you and join in one tap</p>

        <article className={s.card}>
          <div className={s.cardPhoto}>
            <img src={a.photo} alt={a.photoAlt} width={a.photoSize[0]} height={a.photoSize[1]} />
            <div className={s.cardPill}>
              <StatusPill status={a.status} size="s" pulse>
                {STATUS_LABEL[a.status]} · {a.playing} playing
              </StatusPill>
            </div>
          </div>
          <div className={s.cardSheet}>
            <h2 className="t-title-m">
              {a.name} · {a.venue}
            </h2>
            <p className={`t-caption ${s.cardMeta}`}>
              <SportGlyph size={20} />
              <span>
                {a.area} · {km(a.distanceKm)} ·
              </span>
              <StarIcon size={14} />
              <span className="tnum">
                {a.rating} ({a.ratingCount})
              </span>
            </p>
            <div className={s.cardPrice}>
              <span className="t-body-strong tnum">
                <span className={`t-caption ${s.priceFrom}`}>from </span>
                {naira(a.priceFromKobo)}
                <span className={`t-caption ${s.priceFrom}`}>/hr</span>
              </span>
              <span className={`t-caption ${s.todayLabel}`}>Tonight</span>
            </div>
            <TodayStrip slots={data.slots} />
          </div>
        </article>

        {/* The list goes on under the dock: the next arena near you, seen through the glass. */}
        {next && (
          <article className={`${s.card} ${s.cardNext}`} aria-label={`${next.name} · ${next.venue}, ${STATUS_LABEL[next.status]}`}>
            <div className={s.cardPhoto}>
              <img src="/tiles/hoops-night.jpg" alt="" width={1600} height={1067} />
              <div className={s.cardPill}>
                <StatusPill status={next.status} size="s">
                  {STATUS_LABEL[next.status]}
                </StatusPill>
              </div>
            </div>
          </article>
        )}

        <Dock active="Home" />
        <HomeIndicator />
      </div>
    </PhoneFrame>
  );
}

/** Hour cells for tonight, in the chalk-line grammar: past fades, taken is solid, free is dashed, live is lit. */
function TodayStrip({ slots }: { slots: readonly Slot[] }) {
  return (
    <ol className={s.today} aria-label="Tonight, 4 pm to 11 pm">
      {slots.map((slot) => (
        <li key={slot.start} className={`t-label tnum ${s.hour}`} data-state={slot.state}>
          {Number(slot.start.slice(0, 2)) - 12}
          <span className={s.srOnly}> {slot.state === "live" ? "live now" : slot.state}</span>
        </li>
      ))}
    </ol>
  );
}

/** The floating glass tab bar: five icons, a chalk lens behind the active one. */
function Dock({ active, slide = false }: { active: Tab; slide?: boolean }) {
  const index = TABS.indexOf(active);
  return (
    <nav className={`${s.glass} ${s.dock}`} aria-label="Tabs">
      <span className={`${s.lens} ${slide ? s.lensSlide : ""}`} style={{ "--tab": index } as CSSProperties} aria-hidden="true" />
      {TABS.map((tab, i) => (
        <span key={tab} className={s.tab} data-active={i === index || undefined} data-slide={slide && (i === 0 || i === 1) ? tab : undefined} aria-label={tab} role="img">
          <TabIcon tab={tab} size={24} />
          {slide && (i === 0 || i === 1) && (
            <span className={s.tabOn} aria-hidden="true">
              <TabIcon tab={tab} size={24} />
            </span>
          )}
        </span>
      ))}
    </nav>
  );
}

function HomeIndicator() {
  return <span className={s.homeIndicator} aria-hidden="true" />;
}

/* ---------- Phone 2 · Book: photo above, the sheet below, the glass checkout bar ---------- */

function BookScreen({ data }: { data: TileData }) {
  const a = data.arena;
  const b = data.booking;
  return (
    <PhoneFrame>
      <div className={s.screen}>
        <div className={s.hero}>
          <img src="/tiles/pitch-aerial.jpg" alt="Legends Court from above, floodlit, a game on" width={1600} height={990} />
          <span className={s.scrim} aria-hidden="true" />
          <span className={s.back} aria-label="Back" role="img">
            <BackIcon size={24} />
          </span>
          <div className={s.heroText}>
            <StatusPill status={a.status} size="s" pulse>
              {STATUS_LABEL[a.status]} · {a.playing} playing
            </StatusPill>
            <h1 className="t-title-l">
              {a.name} · {a.venue}
            </h1>
            <p className={`t-caption ${s.heroMeta}`}>
              {a.area} · {km(a.distanceKm)} · open till {time(a.openTill)}
            </p>
          </div>
        </div>

        <div className={s.sheet}>
          <DateStrip dates={data.dates} selected={b.date} />
          <SlotLane slots={data.slots} selected={data.selected} />
          <dl className={s.rows}>
            <div className={s.row}>
              <dt className="t-body">
                {timeRange(b.start, b.end)} · 1 hour
              </dt>
              <dd className="t-body tnum">{naira(b.slotKobo)}</dd>
            </div>
            <div className={s.row}>
              <dt className="t-body">Booking fee</dt>
              <dd className="t-body tnum">{naira(b.feeKobo)}</dd>
            </div>
          </dl>
        </div>

        <div className={`${s.glass} ${s.checkout}`}>
          <div className={s.hold}>
            <span className={`t-caption ${s.holdLabel}`}>Held for you</span>
            <span className={s.holdClock}>
              <span className="t-score-m">{holdClock(b.holdSeconds)}</span>
              <span className={`t-caption ${s.holdLabel}`}>left</span>
            </span>
            <span className={s.holdLine} aria-hidden="true">
              <span style={{ transform: `scaleX(${b.holdSeconds / 600})` }} />
            </span>
          </div>
          <button type="button" className={`t-button tnum ${s.pay}`}>
            Pay {naira(b.totalKobo)}
          </button>
        </div>
        <HomeIndicator />
      </div>
    </PhoneFrame>
  );
}

function DateStrip({ dates, selected }: { dates: readonly Date[]; selected: Date }) {
  return (
    <ol className={s.dates} aria-label="Pick a day">
      {dates.map((d) => {
        const on = d.getDate() === selected.getDate();
        return (
          <li key={d.toISOString()} className={s.date} data-on={on || undefined} aria-current={on ? "date" : undefined}>
            <span className="t-score-m">{d.getDate()}</span>
            <span className="t-caption">{dateShort(d).slice(0, 3)}</span>
          </li>
        );
      })}
    </ol>
  );
}

/** One lane, 4 pm to 11 pm. The selection (7 pm + 8 pm) is one chalk pill. */
function SlotLane({ slots, selected, mini = false }: { slots: readonly Slot[]; selected: { start: string; end: string }; mini?: boolean }) {
  const startIndex = slots.findIndex((x) => x.start === selected.start);
  const endIndex = slots.findIndex((x) => x.start === selected.end);
  const items: ReactNode[] = [];
  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i];
    if (!slot) continue;
    if (i === startIndex) {
      items.push(
        <li key="selected" className={s.selected} data-mini={mini || undefined} aria-label={`Selected, ${timeRange(selected.start, selected.end)}`}>
          <span className={s.selectedFill} aria-hidden="true" />
          <span className={`t-label tnum ${s.chipLabel}`}>{time(selected.start)}</span>
          <span className={`t-label tnum ${s.chipLabel}`}>{time(selected.end)}</span>
        </li>,
      );
      if (endIndex > i) i = endIndex;
      continue;
    }
    items.push(
      <li key={slot.start} className={`t-label tnum ${s.chip}`} data-state={slot.state}>
        {time(slot.start)}
        {slot.state === "live" && <span className={s.chipDot} aria-hidden="true" />}
        <span className={s.srOnly}>, {slot.state === "live" ? "live now" : slot.state}</span>
      </li>,
    );
  }
  return (
    <ol className={s.lane} data-mini={mini || undefined} aria-label="Pick a time">
      {items}
    </ol>
  );
}

/* ---------- Map panel · Night ground, chalk streets, three pins, glass chrome ---------- */

function MapPanel({ data }: { data: TileData }) {
  const live = data.nearby.find((n) => n.status === "live");
  return (
    <section className={s.map} aria-label="Explore">
      <svg className={s.streets} viewBox="0 0 390 520" aria-hidden="true">
        <g fill="none" stroke="var(--palette-green-700)" strokeLinecap="round">
          <g strokeWidth={6}>
            <path d="M-10 120C80 100 160 150 250 130S360 110 410 140" />
            <path d="M60-10C50 120 90 240 70 360S100 480 80 540" />
            <path d="M-10 330C90 320 180 360 280 340S380 300 410 320" />
            <path d="M300-10C290 100 330 200 310 300S290 450 320 540" />
          </g>
          <g strokeWidth={2.5}>
            <path d="M-10 220C100 230 200 200 300 230S380 250 410 240" />
            <path d="M170-10C160 120 190 240 170 360S150 480 180 540" />
            <path d="M-10 440C100 420 200 460 300 440S380 420 410 430" />
            <path d="M230-10C220 80 240 160 220 250" />
            <path d="M-10 40C60 60 120 30 200 50S330 70 410 50" />
          </g>
        </g>
      </svg>

      <div className={`${s.glass} ${s.search}`}>
        <SearchIcon size={20} />
        <span className="t-body">Find a court near you</span>
      </div>
      <ul className={s.sports} aria-label="Sport">
        {["All", "Football", "Basketball", "Padel", "Tennis"].map((x, i) => (
          <li key={x} className={`t-label ${i === 0 ? s.sportOn : `${s.glass} ${s.sport}`}`} aria-current={i === 0 || undefined}>
            {x}
          </li>
        ))}
      </ul>

      {data.nearby.map((n) => {
        const size = n.status === "live" ? 56 : 36;
        const w = (size * 38.75) / 45.25;
        return (
          <div key={n.name} className={s.pin} style={{ left: n.x - w / 2, top: MAP_OFFSET_Y + n.y - size, width: w, height: size }}>
            <MapPin sport={n.sport} status={n.status} size={size} pulse={n.status === "live"} title={`${n.venue}, ${STATUS_LABEL[n.status]}`} />
          </div>
        );
      })}
      {live && (
        <div className={s.mapPill} style={{ left: live.x, top: MAP_OFFSET_Y + live.y + 8 }}>
          <StatusPill status="live" size="s">
            Live now · {live.venue}
          </StatusPill>
        </div>
      )}

      <Dock active="Home" slide />
    </section>
  );
}

/* ---------- Ticket · a Chalk card in poster 10's table grammar, kick-off in scoreboard caps ---------- */

function Ticket({ data }: { data: TileData }) {
  const a = data.arena;
  const b = data.booking;
  return (
    <article className={s.ticket} aria-label="Your ticket">
      <div className={s.ticketTop}>
        <p className={`t-display-l ${s.ticketTime}`}>{timeRange(b.start, b.end)}</p>
        <dl className={s.ticketRows}>
          <div className={s.ticketRow}>
            <dt className="t-label">Where</dt>
            <dd className="t-body-strong">
              {a.name} · {a.venue}
            </dd>
          </div>
          <div className={s.ticketRow}>
            <dt className="t-label">Date</dt>
            <dd className="t-body-strong">{dateShort(b.date)}</dd>
          </div>
          <div className={s.ticketRow}>
            <dt className="t-label">Players</dt>
            <dd className="t-body-strong tnum">{b.players}</dd>
          </div>
          <div className={s.ticketRow}>
            <dt className="t-label">Code</dt>
            <dd className="t-body-strong tnum">{b.code}</dd>
          </div>
        </dl>
      </div>
      <div className={s.perforation} aria-hidden="true" />
      <div className={s.ticketStub}>
        <StatusPill status="booked" tone="surface" size="s">
          Booked · {time(b.start)}
        </StatusPill>
        <span className={`t-caption ${s.stubNote}`}>Check-in opens {time(b.checkInOpens)}</span>
      </div>
    </article>
  );
}

/* ---------- Badge row (poster 11) and the app icon in the footer lockup ---------- */

function Badges() {
  return (
    <section className={s.badges} aria-label="Status badges and the app icon">
      <ul className={s.badgeRow}>
        {BADGES.map((st) => (
          <li key={st} className={s.badge}>
            <StatusSymbol status={st} size={40} pulse={st === "live"} />
            <span className={`t-caption ${s.muted}`}>{STATUS_LABEL[st]}</span>
          </li>
        ))}
      </ul>
      <div className={s.footerLockup}>
        <AppIcon size={64} radius={14} outline />
        <div>
          <div className="t-body-strong">ARENA</div>
          <div className={`t-caption ${s.muted}`}>Find, book and play near you</div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Type · the owner's pairing, then the ladder ---------- */

function TypeSpecimen({ data }: { data: TileData }) {
  const a = data.arena;
  return (
    <section className={s.type} aria-label="Type">
      <h2 className={`t-display-l ${s.headline}`}>{data.headline}</h2>
      <p className={`t-body ${s.support}`}>{data.support}</p>
      <div className={s.ladder}>
        <p className="t-title-l">
          {a.name} · {a.venue}
        </p>
        <p className="t-label">Kick-off</p>
        <p className={`t-caption ${s.muted}`}>
          {a.area} · {km(a.distanceKm)} · open till {time(a.openTill)}
        </p>
        <p className={`t-score-l ${s.score}`}>
          7–5 ₦3,000
          <br />
          1.2 KM 7 PM
        </p>
      </div>
    </section>
  );
}

/* ---------- Colour · the share of a frame, then the roles ---------- */

const SHARE: { name: string; role: string; share: number | null; token: string }[] = [
  { name: "Black", role: "The base", share: 55, token: "--palette-black" },
  { name: "Night", role: "Maps and panels", share: 20, token: "--palette-night" },
  { name: "Chalk", role: "Cards and type", share: 12, token: "--palette-chalk" },
  { name: "Pitch", role: "Courts, available, booked", share: 6, token: "--palette-pitch" },
  { name: "Mint", role: "Light theme panels", share: 4, token: "--palette-mint" },
  { name: "Signal", role: "The dot, Live, the one button", share: 3, token: "--palette-signal" },
  { name: "Stone", role: "Secondary text and lines", share: null, token: "--palette-stone" },
];

function ColourShare() {
  return (
    <section className={s.colour} aria-label="Colour">
      <div className={s.shareBar} aria-hidden="true">
        {SHARE.filter((c) => c.share).map((c) => (
          <span key={c.name} style={{ flex: c.share ?? 0, background: `var(${c.token})` }} />
        ))}
      </div>
      <dl className={s.shareRows}>
        {SHARE.map((c) => (
          <div key={c.name} className={s.shareRow}>
            <span className={s.swatchDot} style={{ background: `var(${c.token})` }} aria-hidden="true" />
            <dt className="t-body">{c.name}</dt>
            <dd className={`t-caption ${s.muted}`}>{c.role}</dd>
            <dd className={`t-label tnum ${s.muted} ${s.shareNum}`}>{c.share ?? ""}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Motion · slot select and the price roll, one loop every 3 s ---------- */

function MotionPanel({ data }: { data: TileData }) {
  const price = naira(data.booking.slotKobo);
  return (
    <section className={s.motion} aria-label="Motion: picking 7 pm to 8 pm">
      <SlotLane slots={data.slots} selected={data.selected} mini />
      <div className={s.rollRow}>
        <span className={`t-caption ${s.muted}`}>1 hour</span>
        <span className={`t-score-m ${s.roll}`} aria-live="polite">
          <span className={s.rollOld}>{naira(0)}</span>
          <span className={s.rollNew}>
            {Array.from(price).map((ch, i, all) => (
              <span key={i} style={{ "--i": all.length - 1 - i } as CSSProperties}>
                {ch}
              </span>
            ))}
          </span>
        </span>
      </div>
    </section>
  );
}
