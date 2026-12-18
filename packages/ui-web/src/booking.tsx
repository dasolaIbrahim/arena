"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Booking, CancellationPreset, PaymentMode, PriceBreakdown as Price, Slot } from "@arena/api";
import type { Status } from "@arena/brand";
import { en } from "@arena/copy";
import { arenaName, clock, countdown, day, hour, lagosHHMM, naira, when } from "@arena/format";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { Button } from "./Button";
import { SegmentedControl } from "./controls";
import { buzz, useNow } from "./now";
import { StatusBadge } from "./feedback";
import s from "./booking.module.css";

const noon = (ymd: string) => `${ymd}T11:00:00.000Z`; // midday in Lagos, safe from day edges

/** 14 days, weekday over date, a dot where there's something free. Today says "Today". */
export function DateStrip({ days, value, onChange, today }: { days: ReadonlyArray<{ date: string; available: boolean }>; value: string; onChange: (d: string) => void; today: string }) {
  return (
    <div className={s.days} role="listbox" aria-label={en.book.pickDay}>
      {days.map((d) => {
        const [wd = "", num = ""] = day(noon(d.date)).split(" ");
        const on = d.date === value;
        return (
          <button key={d.date} type="button" role="option" aria-selected={on} className={cx(s.day, on && s.dayOn)} onClick={() => onChange(d.date)}>
            <span className={cx("t-caption", s.dayName)}>{d.date === today ? en.book.today : wd}</span>
            <span className="t-title-m">{num}</span>
            <span className={cx(s.avail, d.available && s.availOn)} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

export type SlotChipState = Slot["state"] | "selected";

/** "7 pm" and its state: free · selected · taken (striped, not bookable) · held by you · live · past. */
export function SlotChip({ slot, state, inRange, onPress, onTaken }: { slot: Slot; state?: SlotChipState; inRange?: boolean; onPress?: () => void; onTaken?: () => void }) {
  const st = state ?? slot.state;
  const label = hour(lagosHHMM(slot.start));
  const off = st === "past";
  return (
    <button
      type="button"
      className={cx("t-label", s.chip, s[`chip_${st}`], inRange && s.chipRange)}
      disabled={off}
      aria-disabled={st === "taken" || undefined}
      aria-pressed={st === "selected" || inRange || undefined}
      aria-label={`${label}, ${st === "taken" ? en.book.booked : st === "live" ? en.status.live() : st === "held_by_me" ? en.hold.held : st === "past" ? "" : en.status.available}`}
      onClick={() => (st === "taken" || st === "live" ? onTaken?.() : onPress?.())}
    >
      {st === "live" && <span className={s.liveDot} aria-hidden="true" />}
      {st === "held_by_me" && <Icon name="clock" size={16} />}
      {label}
    </button>
  );
}

/**
 * One arena's day: the date strip, the duration, one lane of hours with a "now" line. A selected slot longer than an
 * hour extends the pill over the hours it covers. Tap a taken hour and it says "Booked".
 */
export function SlotPicker({ days, date, today, onDate, duration, onDuration, slots, selected, onSelect, now }: {
  days: ReadonlyArray<{ date: string; available: boolean }>; date: string; today: string; onDate: (d: string) => void;
  duration: number; onDuration: (m: number) => void; slots: ReadonlyArray<Slot>; selected?: Slot; onSelect: (s: Slot) => void; now?: Date;
}) {
  const [tip, setTip] = useState<string | null>(null);
  useEffect(() => {
    if (!tip) return;
    const t = setTimeout(() => setTip(null), 1600);
    return () => clearTimeout(t);
  }, [tip]);
  const lane = useRef<HTMLDivElement>(null);
  const clockNow = useNow();
  const nowD = now ?? clockNow;
  const nowIndex = nowD && date === today ? slots.findIndex((x) => Date.parse(x.start) > nowD.getTime()) : -1;
  useEffect(() => {
    const el = lane.current;
    if (!el) return;
    const i = Math.max(nowIndex, selected ? slots.findIndex((x) => x.start === selected.start) - 1 : -1, 0);
    const chip = el.querySelectorAll<HTMLElement>("[data-slot]")[i];
    el.scrollTo({ left: chip ? chip.offsetLeft - 24 : 0 });
    // Only when the day or the length changes, not on every pick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, duration, nowIndex >= 0]);
  const covered = (x: Slot) => !!selected && Date.parse(x.start) >= Date.parse(selected.start) && Date.parse(x.start) < Date.parse(selected.end);
  return (
    <div className={s.picker}>
      <DateStrip days={days} value={date} onChange={onDate} today={today} />
      <SegmentedControl
        label={en.book.duration}
        value={String(duration)}
        onChange={(v) => onDuration(Number(v))}
        options={[60, 90, 120].map((m) => ({ value: String(m), label: en.book.durations[m] ?? `${m}` }))}
      />
      <div className={s.lane} ref={lane}>
        <div className={s.laneRow} role="listbox" aria-label={en.book.pickTime}>
          {slots.map((x, i) => {
            const isSel = selected?.start === x.start;
            return (
              <span key={x.start} className={s.slotCell} data-slot>
                {i === nowIndex && <span className={s.now} aria-label={en.book.now} />}
                <SlotChip
                  slot={x}
                  state={isSel ? "selected" : undefined}
                  inRange={!isSel && covered(x)}
                  onPress={() => onSelect(x)}
                  onTaken={() => setTip(x.start)}
                />
                {tip === x.start && <span className={cx("t-caption", s.tip)} role="status">{en.book.booked}</span>}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** The same rows everywhere: checkout, cancel, the owner's view. */
export function PriceBreakdown({ price, policy, paymentMode }: { price: Price; policy?: CancellationPreset; paymentMode?: PaymentMode }) {
  return (
    <div className={s.breakdown}>
      <dl className={s.lines}>
        <div className={s.line}><dt className="t-body">{en.book.slot}</dt><dd className="t-body">{naira(price.slot.amount)}</dd></div>
        <div className={s.line}><dt className="t-body">{en.book.serviceFee}</dt><dd className="t-body">{naira(price.serviceFee.amount)}</dd></div>
        {price.discount && <div className={s.line}><dt className="t-body">Discount</dt><dd className="t-body">-{naira(price.discount.amount)}</dd></div>}
        <div className={cx(s.line, s.totalLine)}><dt className="t-body-strong">{en.book.total}</dt><dd className="t-score-m">{naira(price.total.amount)}</dd></div>
      </dl>
      {(policy || paymentMode) && (
        <p className={cx("t-caption", s.secondary)}>
          {[policy && en.policy[policy], paymentMode && (paymentMode === "prepay" ? en.policy.prepay : en.policy.payAtVenue)].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
  );
}

/** "Held for you · 9:41" and a chalk line that drains. Under a minute it turns amber and buzzes once; at 0 it calls onExpire. */
export function HoldTimer({ expiresAt, totalMs = 10 * 60_000, onExpire }: { expiresAt: string; totalMs?: number; onExpire?: () => void }) {
  const end = Date.parse(expiresAt);
  const [left, setLeft] = useState<number | null>(null);
  const warned = useRef(false);
  useEffect(() => {
    const id = setInterval(() => {
      const l = end - Date.now();
      setLeft(l);
      if (l <= 60_000 && !warned.current) {
        warned.current = true;
        buzz(20);
      }
      if (l <= 0) { clearInterval(id); onExpire?.(); }
    }, 250);
    return () => clearInterval(id);
  }, [end, onExpire]);
  const low = left !== null && left <= 60_000;
  const frac = left === null ? 1 : Math.max(0, Math.min(1, left / totalMs));
  return (
    <div className={cx(s.hold, low && s.holdLow)} role="timer" aria-live={low ? "assertive" : "off"}>
      <div className={s.holdRow}>
        <span className="t-label">{low && left > 0 ? en.hold.lastMinute : en.hold.held}</span>
        <span className="t-score-m">{left === null ? "" : countdown(left)}</span>
      </div>
      <span className={s.holdTrack}><span className={s.holdLine} style={{ transform: `scaleX(${frac})` }} /></span>
    </div>
  );
}

export type TicketState = "upcoming" | "checkin" | "live" | "completed" | "cancelled" | "no_show";

export function ticketState(b: Booking, now: number): TicketState {
  if (b.status === "cancelled") return "cancelled";
  if (b.status === "no_show" || b.status === "disputed") return "no_show";
  if (b.status === "completed") return "completed";
  if (b.status === "live" || b.checkIn.checkedInAt) return Date.parse(b.end) < now ? "completed" : "live";
  if (now >= Date.parse(b.checkIn.opensAt) && now <= Date.parse(b.checkIn.closesAt)) return "checkin";
  return "upcoming";
}

const TICKET_STATUS: Record<TicketState, Status | null> = { upcoming: "booked", checkin: "available", live: "live", completed: null, cancelled: "closed", no_show: "closed" };

/**
 * The matchday ticket on Night (brand book: Night is a player ground too). Arena, date, the time in scoreboard numerals,
 * players, code, a perforated stub and a status strip. Check-in open lights the strip and offers the one action.
 */
export function MatchdayTicket({ booking: b, state, onCheckIn, onDispute, now }: { booking: Booking; state?: TicketState; onCheckIn?: () => void; onDispute?: () => void; now?: number }) {
  const clockNow = useNow();
  const t = now ?? clockNow?.getTime();
  const st = state ?? (t !== undefined ? ticketState(b, t) : "upcoming");
  const rel = (iso: string) => (t !== undefined ? when(iso, new Date(t)) : day(iso));
  const status = TICKET_STATUS[st];
  const label = st === "checkin" ? en.ticket.checkInOpen : st === "upcoming" ? en.bookingStatus.confirmed : en.bookingStatus[st === "live" ? "live" : st === "completed" ? "completed" : st === "cancelled" ? "cancelled" : "no_show"];
  return (
    <article className={cx(s.ticket, s[`ticket_${st}`])} aria-label={`${arenaName(b.arena)}, ${rel(b.start)} ${clock(b.start)}`}>
      <header className={s.ticketHead}>
        <div className={s.ticketName}>
          <h3 className="t-title-m">{b.arena.name}</h3>
          {b.arena.venueName && <span className={cx("t-body", s.onPanelMuted)}>{b.arena.venueName}</span>}
        </div>
        {status ? <StatusBadge status={status} pulse={st === "live"}>{label}</StatusBadge> : <span className={cx("t-label", s.onPanelMuted)}><Icon name="check" size={16} />{label}</span>}
      </header>
      <div className={s.ticketTime}>
        <span className="t-score-l">{clock(b.start)}</span>
        <span className={cx("t-body", s.onPanelMuted)}>{en.ticket.to(clock(b.end))}</span>
      </div>
      <dl className={s.ticketRows}>
        <div><dt className={cx("t-caption", s.onPanelMuted)}>{en.ticket.date}</dt><dd className="t-body">{t !== undefined ? `${rel(b.start)} · ${day(b.start)}` : day(b.start)}</dd></div>
        <div><dt className={cx("t-caption", s.onPanelMuted)}>{en.ticket.players}</dt><dd className="t-body">{b.players}</dd></div>
        <div><dt className={cx("t-caption", s.onPanelMuted)}>{en.ticket.payment}</dt><dd className="t-body">{b.paid ? `${en.ticket.paid} · ${naira(b.price.total.amount)}` : `${en.ticket.payAtVenue} · ${naira(b.price.total.amount)}`}</dd></div>
      </dl>
      <div className={s.perf} aria-hidden="true"><span className={s.notch} /><span className={cx(s.notch, s.notchR)} /></div>
      <footer className={s.ticketFoot}>
        <div className={s.codeBlock}>
          <span className={cx("t-caption", s.onPanelMuted)}>{en.ticket.code}</span>
          <span className={cx("t-score-m", s.code)}>{b.code}</span>
        </div>
        {st === "checkin" && onCheckIn && <Button variant="go" size="m" icon="scan" onClick={onCheckIn}>{en.ticket.checkIn}</Button>}
        {st === "no_show" && onDispute && <Button variant="secondary" size="m" onClick={onDispute}>{en.ticket.dispute}</Button>}
      </footer>
    </article>
  );
}

const BOOKING_STATUS: Partial<Record<Booking["status"], Status>> = { confirmed: "booked", live: "live", held: "ask", cancelled: "closed", no_show: "closed", disputed: "ask" };

/** The list row: a date tile, the arena, the time, the status. */
export function BookingCard({ booking: b, onOpen }: { booking: Booking; onOpen?: () => void }) {
  const [wd = "", num = ""] = day(b.start).split(" ");
  const status = BOOKING_STATUS[b.status];
  const now = useNow();
  return (
    <button type="button" className={s.bcard} onClick={onOpen} style={{} as CSSProperties}>
      <span className={s.dateTile}>
        <span className={cx("t-caption", s.secondary)}>{wd}</span>
        <span className="t-title-m">{num}</span>
      </span>
      <span className={s.bText}>
        <span className="t-body-strong">{arenaName(b.arena)}</span>
        <span className={cx("t-caption", s.secondary)}>{now ? when(b.start, now) : day(b.start)} · {clock(b.start)} to {clock(b.end)}</span>
      </span>
      {status ? <StatusBadge status={status} size="dot">{en.bookingStatus[b.status]}</StatusBadge> : <Icon name="check" size={16} className={s.secondary} />}
    </button>
  );
}
