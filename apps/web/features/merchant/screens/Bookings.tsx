"use client";
// W07 Bookings calendar: day or week, the owner's arenas as columns, source chips with their block patterns, a side
// drawer with the owner's booking detail and its actions (they're here · mark as paid · release · cancel · call),
// "New offline booking". ← → change the day, T is today. A block that arrives fades in.
import { useEffect, useMemo, useState } from "react";
import type { BookingSource } from "@arena/api";
import { en } from "@arena/copy";
import { day, hour, weekday } from "@arena/format";
import { showcase, weekOf } from "@arena/mocks";
import { ArenaLanes, Button, Chip, EmptyState, IconButton, Input, LaneSwatch, SegmentedControl, SideDrawer, Skeleton, Switch, cx } from "@arena/ui-web";
import { SOURCES, TODAY, addOfflineBooking, useDay, useOwner, useOwnerAction, useWeek, type OfflineBookingInput } from "../data";
import { firstHour, toLaneBookings } from "../lanes";
import { Form, PageHead, Panel, QueryState, Select, pairClass } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import { BookingDrawer } from "./BookingDrawer";
import sh from "../shared.module.css";
import s from "./bookings.module.css";

const W = en.merchantWeb;
const noon = (ymd: string) => Date.parse(`${ymd}T12:00:00+01:00`);
const addDays = (ymd: string, n: number) => new Date(noon(ymd) + n * 864e5).toISOString().slice(0, 10);
const dateLabel = (ymd: string) => day(showcase.at(ymd, "12:00"));
const HOURS = Array.from({ length: 17 }, (_, i) => 6 + i);

export function Bookings() {
  const now = useMerchantNow();
  const ui = useMerchantUi();
  const owner = useOwner();
  const [view, setView] = useState<"day" | "week">("day");
  const [date, setDate] = useState(TODAY);
  const [sources, setSources] = useState<ReadonlySet<BookingSource>>(new Set(SOURCES));
  const [adding, setAdding] = useState(false);
  const monday = weekOf(date)[0]!;
  const dayQ = useDay(date);
  const weekQ = useWeek(monday);
  const q = view === "day" ? dayQ : weekQ;

  // The open booking lives in the shell's context so the palette can hand one over; leaving the page closes it.
  const selected = ui.openBookingId;
  const setSelected = ui.setOpenBookingId;
  useEffect(() => () => setSelected(null), [setSelected]);

  const step = (n: number) => setDate((d) => addDays(d, view === "day" ? n : n * 7));
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (selected || adding || (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName))) return;
      if (e.key === "ArrowLeft") step(-1);
      else if (e.key === "ArrowRight") step(1);
      else if (e.key.toLowerCase() === "t") setDate(TODAY);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, adding, view]);

  const arenasAll = owner.data?.arenas ?? [];
  const arenas = ui.arenaId ? arenasAll.filter((a) => a.id === ui.arenaId) : arenasAll;
  const toggleSource = (src: BookingSource) => setSources((cur) => { const n = new Set(cur); if (n.has(src)) n.delete(src); else n.add(src); return n.size ? n : new Set(SOURCES); });

  const add = useOwnerAction(addOfflineBooking, (b) => { ui.showToast(W.bookings.offline.added(b.player.name)); setAdding(false); setDate(b.start.slice(0, 10)); setSelected(b.id); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  const lanes = useMemo(() => {
    const d = q.data;
    if (!d) return { items: [], hidden: 0, columns: [] as Array<{ id: string; name: string }> };
    const visible = d.bookings.filter((b) => (!ui.arenaId || b.arena.id === ui.arenaId));
    const kept = visible.filter((b) => sources.has(b.source));
    const blocks = d.blocks.filter((k) => !ui.arenaId || k.arenaId === ui.arenaId);
    if (view === "day") return { items: toLaneBookings(kept, blocks, now), hidden: visible.length - kept.length, columns: arenas.map((a) => ({ id: a.id, name: a.name })) };
    const days = weekOf(monday);
    const items = toLaneBookings(kept, [], now, (b) => new Date(Date.parse(b.start) + 36e5).toISOString().slice(0, 10), (b) => `${b.player.name} · ${b.arena.name}`);
    return { items, hidden: visible.length - kept.length, columns: days.map((dd) => ({ id: dd, name: dateLabel(dd) })) };
  }, [q.data, ui.arenaId, sources, view, now, arenas, monday]);

  const title = view === "day" ? `${weekday(showcase.at(date, "12:00"))} · ${dateLabel(date)}` : W.bookings.weekOf(dateLabel(monday), dateLabel(addDays(monday, 6)));
  const from = firstHour(lanes.items, 6, 14);
  const isToday = view === "day" ? date === TODAY : weekOf(date).includes(TODAY);

  return (
    <QueryState
      q={owner}
      skeleton={<BookingsSkeleton />}
      isEmpty={(o) => o.arenas.length === 0}
      empty={<div className={s.page}><PageHead title={W.bookings.title} /><Panel><EmptyState title={W.arenas.emptyTitle} body={W.arenas.emptyBody} /></Panel></div>}
    >
      {() => (
        <div className={s.page}>
          <PageHead title={W.bookings.title} line={title}>
            <Button variant="go" size="m" icon="plus" onClick={() => setAdding(true)}>{W.bookings.newOffline}</Button>
          </PageHead>

          <div className={s.toolbar}>
            <div className={s.toolLeft}>
              <SegmentedControl label={W.bookings.view.day} value={view} onChange={setView} options={[{ value: "day", label: W.bookings.view.day }, { value: "week", label: W.bookings.view.week }]} />
              <div className={s.dateNav}>
                <IconButton icon="back" label={view === "day" ? W.common.prevDay : W.common.prevWeek} tone="base" onClick={() => step(-1)} />
                <Button variant={isToday ? "secondary" : "ghost"} size="m" onClick={() => setDate(TODAY)} aria-pressed={isToday}>{W.common.today}</Button>
                <IconButton icon="chevron" label={view === "day" ? W.common.nextDay : W.common.nextWeek} tone="base" onClick={() => step(1)} />
              </div>
            </div>
            <div className={s.chips} role="group" aria-label={W.bookings.sources}>
              {SOURCES.map((src) => (
                <Chip key={src} selected={sources.has(src)} onClick={() => toggleSource(src)}>
                  <span className={s.chipInner}><LaneSwatch source={src} />{en.source[src]}</span>
                </Chip>
              ))}
            </div>
          </div>

          {!q.data ? (
            <Skeleton height={560} radius="var(--radius-lg)" />
          ) : (
            <div className={s.lanesWrap}>
              <ArenaLanes
                arenas={lanes.columns}
                from={from}
                till={23}
                bookings={lanes.items}
                now={isToday ? new Date(now).toISOString() : undefined}
                onSelect={(b) => setSelected(b.id)}
                selectedId={selected}
                label={view === "day" ? W.bookings.lanesLabel : W.bookings.weekLabel}
              />
              <div className={s.lanesFoot}>
                <span className={cx("t-caption", sh.secondary)}>
                  {lanes.items.filter((b) => b.source !== "blocked").length === 0 ? (view === "day" ? W.bookings.noneToday : W.bookings.noneWeek) : W.bookings.count(lanes.items.filter((b) => b.source !== "blocked").length)}
                  {lanes.hidden > 0 ? ` · ${W.bookings.hidden(lanes.hidden)}` : ""}
                </span>
                <span className={cx("t-caption", sh.secondary)}>{W.bookings.keys}</span>
              </div>
            </div>
          )}

          <BookingDrawer id={selected} now={now} onClose={() => setSelected(null)} />

          <SideDrawer open={adding} onClose={() => setAdding(false)} title={W.bookings.offline.title} closeLabel={W.common.close}>
            {adding && <OfflineForm arenas={arenasAll} defaultArena={ui.arenaId ?? arenasAll[0]?.id ?? ""} date={view === "day" ? date : TODAY} pending={add.isPending} onSave={(i) => add.mutate([i])} />}
          </SideDrawer>
        </div>
      )}
    </QueryState>
  );
}

function OfflineForm({ arenas, defaultArena, date, pending, onSave }: { arenas: ReadonlyArray<{ id: string; name: string }>; defaultArena: string; date: string; pending: boolean; onSave: (i: OfflineBookingInput) => void }) {
  const [f, setF] = useState({ name: "", phone: "", arenaId: defaultArena, date, hhmm: "18:00", hours: 1, paid: false });
  const [touched, setTouched] = useState(false);
  const errName = touched && f.name.trim().length < 2 ? W.arenaForm.errors.name.replace("arena", "player") : undefined;
  const errPhone = touched && f.phone.replace(/\D/g, "").length < 10 ? W.arenaForm.errors.phone : undefined;
  const valid = f.name.trim().length >= 2 && f.phone.replace(/\D/g, "").length >= 10 && !!f.arenaId && /^\d{4}-\d{2}-\d{2}$/.test(f.date);
  return (
    <Form onSubmit={() => { setTouched(true); if (valid) onSave({ arenaId: f.arenaId, date: f.date, hhmm: f.hhmm, hours: f.hours, name: f.name, phone: f.phone, paid: f.paid }); }}>
      <Input label={W.bookings.offline.who} value={f.name} autoFocus error={errName} onChange={(e) => setF({ ...f, name: e.target.value })} />
      <Input label={W.bookings.offline.phone} prefix="+234" inputMode="tel" value={f.phone} error={errPhone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
      <Select label={W.bookings.offline.arena} value={f.arenaId} onChange={(v) => setF({ ...f, arenaId: v })} options={arenas.map((a) => ({ value: a.id, label: a.name }))} />
      <Input label={W.bookings.offline.date} type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
      <div className={pairClass}>
        <Select label={W.bookings.offline.from} value={f.hhmm} onChange={(v) => setF({ ...f, hhmm: v })} options={HOURS.map((h) => ({ value: `${String(h).padStart(2, "0")}:00`, label: hour(`${h}:00`) }))} />
        <Select label={W.bookings.offline.hours} value={String(f.hours)} onChange={(v) => setF({ ...f, hours: Number(v) })} options={[1, 2, 3].map((n) => ({ value: String(n), label: String(n) }))} />
      </div>
      <label className={s.switchRow}>
        <span className="t-body">{W.bookings.offline.paid}</span>
        <Switch checked={f.paid} label={W.bookings.offline.paid} onChange={(v) => setF({ ...f, paid: v })} />
      </label>
      <div className={s.formActions}>
        <Button variant="go" size="m" type="submit" loading={pending}>{W.bookings.offline.save}</Button>
      </div>
    </Form>
  );
}

function BookingsSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={240} height={20} /></div>
      <Skeleton width={520} height={44} radius="var(--radius-pill)" />
      <Skeleton height={560} radius="var(--radius-lg)" />
    </div>
  );
}
