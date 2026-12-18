import { StatusSymbol } from "@arena/brand";
import { dateShort, hour, km, naira, time, timeRange } from "@arena/format";
import type { CSSProperties, ReactNode } from "react";
import { PhoneFrame } from "../PhoneFrame";
import type { Slot, TileData } from "../data";
import { Photo } from "./chrome";
import { Icon } from "./icons";
import s from "./tile.module.css";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** 581 s → "9:41". */
function mmss(total: number): string {
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

const CHIP: Record<Slot["state"], string | undefined> = { past: s.chipPast, live: s.chipLive, taken: s.chipTaken, free: s.chipFree };

/** One hour. Status is symbol + label: the live hour carries the Live badge, a taken hour the Full badge; a past hour is dimmed. */
export function SlotChip({ slot, selected }: { slot: Slot; selected?: boolean }) {
  return (
    <span className={`t-label tnum ${s.chip} ${selected ? "" : CHIP[slot.state]}`}>
      {!selected && slot.state === "live" && <StatusSymbol status="live" size={12} />}
      {!selected && slot.state === "taken" && <StatusSymbol status="full" size={12} />}
      {hour(slot.start)}
    </span>
  );
}

/** The lane: 4 pm to 11 pm, scrolled to now. The chosen hours sit in one quiet selected pill (owner: the white fills were too loud). */
export function Lane({ slots, selected, style }: { slots: readonly Slot[]; selected: { start: string; end: string }; style?: CSSProperties }) {
  const out: ReactNode[] = [];
  let range: ReactNode[] = [];
  const flush = () => {
    if (range.length) {
      out.push(<span key={`r${out.length}`} className={s.range}>{range}</span>);
      range = [];
    }
  };
  for (const sl of slots) {
    const inRange = sl.start >= selected.start && sl.start <= selected.end;
    if (inRange) range.push(<SlotChip key={sl.start} slot={sl} selected />);
    else {
      flush();
      out.push(<SlotChip key={sl.start} slot={sl} />);
    }
  }
  flush();
  return (
    <div className={s.lane} aria-label="Pick a time">
      <div className={s.laneRow} style={style}>{out}</div>
    </div>
  );
}

/** Book: pick a day and an hour; the glass bar holds the slot for ten minutes and takes the payment. The one scoreboard number is the hold. */
export function Book({ data }: { data: TileData }) {
  const a = data.arena;
  const b = data.booking;
  return (
    <PhoneFrame>
      <div className={`${s.screen} ${s.bookScreen}`}>
        <header className={s.bookHead}>
          <span className={s.back} aria-label="Back">
            <Icon name="back" />
          </span>
        </header>

        <div className={s.bookTitle}>
          <h1 className="t-title-l">{a.name} · {a.venue}</h1>
          <p className={`t-caption tnum ${s.stone}`}>{a.area} · {km(a.distanceKm)} · open till {time(a.openTill)}</p>
        </div>

        <div className={s.picker}>
          <div className={s.days} role="listbox" aria-label="Day">
            {data.dates.map((d, i) => {
              const on = d.getTime() === b.date.getTime();
              return (
                <span key={d.getTime()} className={`${s.day} ${on ? s.dayOn : ""}`} role="option" aria-selected={on}>
                  <span className="t-title-m tnum">{d.getDate()}</span>
                  <span className={`t-caption ${on ? s.dayMuted : s.stone}`}>{DAYS[d.getDay()]}</span>
                </span>
              );
            })}
          </div>
          <Lane slots={data.slots} selected={data.selected} />
        </div>

        {/* The pitch you're paying for, between picker and total: content where the band was empty. */}
        <Photo src={a.photo} alt={a.photoAlt} className={`${s.photo} ${s.bookPhoto}`} />

        <div className={s.total}>
          <p className="t-score-m">{naira(b.totalKobo)}</p>
          <div className={s.summary}>
            <p className="t-body tnum">{dateShort(b.date)} · {timeRange(b.start, b.end)}</p>
            <p className={`t-caption tnum ${s.stone}`}>{naira(b.slotKobo)} · {naira(b.feeKobo)} booking fee</p>
          </div>
        </div>
      </div>

      <div className={`${s.glass} ${s.checkout}`}>
        <div className={s.holdRow}>
          <span className={`t-label ${s.stone}`}>Held for you</span>
          <span className="t-score-m">{mmss(b.holdSeconds)}</span>
        </div>
        <div className={s.holdTrack} aria-hidden="true">
          <span className={s.holdLine} style={{ transform: `scaleX(${b.holdSeconds / 600})` }} />
        </div>
        <button type="button" className={`t-button tnum ${s.pay}`}>Pay {naira(b.totalKobo)}</button>
      </div>
    </PhoneFrame>
  );
}
