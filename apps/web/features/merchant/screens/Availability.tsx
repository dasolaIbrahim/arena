"use client";
// W05 Availability scheduler: a week grid per arena. Drag to draw hours, click a block to change it, one-off changes,
// blackout dates, copy the week to the other arenas. Nothing goes live until "Publish changes".
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { en } from "@arena/copy";
import { day, hour, time } from "@arena/format";
import { showcase, type ArenaAvailability, type HoursOverride, type WeeklyHours } from "@arena/mocks";
import { Button, EmptyState, Glass, Icon, Input, SegmentedControl, SideDrawer, Skeleton, WeekGrid, cx, type GridBlock, type GridKind } from "@arena/ui-web";
import { TODAY, publishAvailability, useAvailability, useOwner, useOwnerAction } from "../data";
import { Form, Menu, PageHead, Panel, QueryState, SectionHead, Select, pairClass } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./availability.module.css";

const W = en.merchantWeb;
const DAYS = [1, 2, 3, 4, 5, 6, 0].map((d) => ({ day: d, label: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]! }));
const DAY_NAME = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const FROM = 6;
const TILL = 23;
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const label = (m: number) => (m >= 1440 ? time("00:00") : hour(hhmm(m)));
const HOURS_FROM = Array.from({ length: TILL - FROM }, (_, i) => (FROM + i) * 60);
const HOURS_TILL = Array.from({ length: TILL - FROM }, (_, i) => (FROM + i + 1) * 60);
const same = (a: ArenaAvailability, b: ArenaAvailability) => JSON.stringify(a) === JSON.stringify(b);
const dateLabel = (ymd: string) => day(showcase.at(ymd, "12:00"));
let seq = 0;
const nextId = (p: string) => `${p}_${Date.now().toString(36)}_${++seq}`;

type Editing = { block: WeeklyHours; isNew: boolean } | null;
type EditingOverride = { o: HoursOverride; isNew: boolean } | null;

export function Availability() {
  const ui = useMerchantUi();
  const router = useRouter();
  const owner = useOwner();
  const q = useAvailability();
  const arenas = owner.data?.arenas ?? [];
  const [picked, setPicked] = useState<string | null>(null);
  const arenaId = picked ?? ui.arenaId ?? arenas[0]?.id ?? null;
  const arena = arenas.find((a) => a.id === arenaId) ?? arenas[0];

  // The published week is the base; edits live in `local` until Publish, so Discard is a single reset.
  const base = useMemo(() => Object.fromEntries((q.data ?? []).map((a) => [a.arenaId, a])), [q.data]);
  const [local, setLocal] = useState<Record<string, ArenaAvailability> | null>(null);
  const drafts = local ?? base;
  const current = arenaId ? drafts[arenaId] : undefined;
  const changed = Object.values(drafts).filter((d) => base[d.arenaId] && !same(d, base[d.arenaId]!));
  const update = (id: string, fn: (a: ArenaAvailability) => ArenaAvailability) => setLocal((l) => { const d = l ?? base; const was = d[id]; return was ? { ...d, [id]: fn(was) } : d; });

  const [editing, setEditing] = useState<Editing>(null);
  const [editingOverride, setEditingOverride] = useState<EditingOverride>(null);
  const [addingDate, setAddingDate] = useState(false);

  const publish = useOwnerAction(publishAvailability, () => { ui.showToast(W.availability.published); setLocal(null); }, () => ui.showToast(W.states.errorTitle, { tone: "error" }));

  const overlapsOf = (b: WeeklyHours, list: WeeklyHours[]) => list.filter((o) => o.id !== b.id && o.day === b.day && o.kind === b.kind && o.start < b.end && o.end > b.start);
  const blocks: GridBlock[] = (current?.weekly ?? []).map((h) => ({ id: h.id, day: h.day, start: h.start, end: h.end, kind: h.kind, label: h.label, overlaps: overlapsOf(h, current?.weekly ?? []).length > 0 }));

  const onCreate = (d: number, start: number, end: number) => {
    if (!current) return;
    const insideOpen = current.weekly.some((h) => h.kind === "open" && h.day === d && h.start <= start && h.end >= end);
    setEditing({ block: { id: nextId("wh"), day: d, start, end, kind: insideOpen ? "blocked" : "open" }, isNew: true });
  };
  const saveBlock = (b: WeeklyHours) => {
    if (!arenaId) return;
    update(arenaId, (a) => ({ ...a, weekly: editing?.isNew ? [...a.weekly, b] : a.weekly.map((h) => (h.id === b.id ? b : h)) }));
    setEditing(null);
  };
  const deleteBlock = (id: string) => { if (arenaId) update(arenaId, (a) => ({ ...a, weekly: a.weekly.filter((h) => h.id !== id) })); setEditing(null); };
  const saveOverride = (o: HoursOverride) => {
    if (!arenaId) return;
    update(arenaId, (a) => ({ ...a, overrides: editingOverride?.isNew ? [...a.overrides, o] : a.overrides.map((x) => (x.id === o.id ? o : x)) }));
    setEditingOverride(null);
  };
  const removeOverride = (id: string) => { if (arenaId) update(arenaId, (a) => ({ ...a, overrides: a.overrides.filter((x) => x.id !== id) })); setEditingOverride(null); };
  const addBlackout = (date: string) => {
    if (!arenaId || !date) return;
    update(arenaId, (a) => ({ ...a, blackout: a.blackout.includes(date) ? a.blackout : [...a.blackout, date].sort() }));
    setAddingDate(false);
    ui.showToast(W.availability.blackoutAdded(dateLabel(date)));
  };
  const copyWeekTo = (ids: string[]) => {
    if (!current) return;
    setLocal((l) => { const d = { ...(l ?? base) }; ids.forEach((id) => { const t = d[id]; if (t) d[id] = { ...t, weekly: current.weekly.map((h) => ({ ...h, id: nextId(`${id}_c`) })) }; }); return d; });
    ui.showToast(W.availability.copied(ids.length));
  };
  const others = arenas.filter((a) => a.id !== arenaId);

  return (
    <QueryState
      q={q}
      skeleton={<AvailabilitySkeleton />}
      isEmpty={(d) => d.length === 0}
      empty={<div className={s.page}><PageHead title={W.availability.title} /><Panel><EmptyState title={W.availability.emptyTitle} body={W.availability.emptyBody} action={W.arenas.add} onAction={() => router.push("/m/arenas/new")} /></Panel></div>}
    >
      {() => (
        <div className={s.page}>
          <PageHead title={W.availability.title} line={W.availability.hint}>
            {others.length > 0 && (
              <Menu
                label={W.availability.copyWeek}
                named
                align="end"
                button={() => <span className={cx("t-label", s.menuLabel)}>{W.availability.copyWeek}<Icon name="down" size={16} /></span>}
                items={[
                  ...others.map((a) => ({ id: a.id, label: a.name, icon: "pitch" as const, run: () => copyWeekTo([a.id]) })),
                  { id: "all", label: W.availability.applyAll, icon: "location", run: () => copyWeekTo(others.map((a) => a.id)) },
                ]}
              />
            )}
          </PageHead>

          {arenas.length > 1 && (
            <div className={s.tabs}>
              <SegmentedControl label={W.availability.arena} value={arenaId ?? ""} onChange={setPicked} options={arenas.map((a) => ({ value: a.id, label: a.name }))} />
            </div>
          )}

          {current && arena && (
            <div className={s.columns}>
              <div className={s.gridCol}>
                <WeekGrid
                  days={DAYS}
                  from={FROM}
                  till={TILL}
                  blocks={blocks}
                  selectedId={editing?.block.id ?? null}
                  onCreate={onCreate}
                  onSelect={(b) => { const h = current.weekly.find((x) => x.id === b.id); if (h) setEditing({ block: h, isNew: false }); }}
                  label={W.availability.weekGrid}
                  cellLabel={W.availability.cell}
                  kindLabel={{ open: W.availability.kinds.open, blocked: W.availability.kinds.blocked }}
                />
                <div className={s.legend} aria-label={W.availability.legend}>
                  <span className={s.legendItem}><i className={cx(s.swatch, s.swatchOpen)} />{W.availability.kinds.open}</span>
                  <span className={s.legendItem}><i className={cx(s.swatch, s.swatchBlocked)} />{W.availability.kinds.blocked}</span>
                  <span className={s.legendItem}><i className={cx(s.swatch, s.swatchOverride)} />{W.availability.kinds.override}</span>
                  <span className={cx("t-caption", sh.secondary, s.legendNote)}>{W.availability.bufferNote(arena.bufferMinutes)}</span>
                </div>
              </div>

              <div className={s.sideCol}>
                <Panel>
                  <SectionHead title={W.availability.overrides} as="h3" />
                  {current.overrides.length === 0 ? (
                    <p className={cx("t-body", sh.secondary, s.none)}>{W.availability.noOverrides}</p>
                  ) : (
                    <ul className={s.rows}>
                      {current.overrides.map((o) => (
                        <li key={o.id}>
                          <button type="button" className={s.row} onClick={() => setEditingOverride({ o, isNew: false })}>
                            <span className={s.rowText}>
                              <span className="t-body-strong">{dateLabel(o.date)} · {label(o.start)} to {label(o.end)}</span>
                              <span className={cx("t-caption", sh.secondary)}>{W.availability.overrideKinds[o.kind]}{o.note ? ` · ${o.note}` : ""}</span>
                            </span>
                            <Icon name="chevron" size={20} className={sh.secondary} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className={s.addRow}>
                    <Button variant="ghost" size="m" icon="plus" onClick={() => setEditingOverride({ o: { id: nextId("ov"), date: TODAY, start: 9 * 60, end: 12 * 60, kind: "closed", note: "" }, isNew: true })}>{W.availability.addOverride}</Button>
                  </div>
                </Panel>
                <Panel>
                  <SectionHead title={W.availability.blackout} as="h3" />
                  {current.blackout.length === 0 ? (
                    <p className={cx("t-body", sh.secondary, s.none)}>{W.availability.noBlackout}</p>
                  ) : (
                    <ul className={s.rows}>
                      {current.blackout.map((d) => (
                        <li key={d} className={s.row}>
                          <span className="t-body">{dateLabel(d)}</span>
                          <Button variant="ghost" size="s" aria-label={W.availability.removeDate(dateLabel(d))} onClick={() => update(arena.id, (a) => ({ ...a, blackout: a.blackout.filter((x) => x !== d) }))}>{W.common.remove}</Button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className={s.addRow}>
                    <Button variant="ghost" size="m" icon="plus" onClick={() => setAddingDate((v) => !v)} aria-expanded={addingDate}>{W.availability.addBlackout}</Button>
                  </div>
                  {addingDate && (
                    <div className={cx(s.dateAdd, sh.lift)}>
                      <Input label={W.availability.override.date} type="date" min={TODAY} autoFocus onChange={(e) => addBlackout(e.target.value)} />
                    </div>
                  )}
                </Panel>
              </div>
            </div>
          )}

          {changed.length > 0 && (
            <div className={s.unsavedWrap}>
              <Glass variant="card" className={s.unsaved} role="status">
                <span className={s.unsavedText}>
                  <span className="t-body-strong">{W.availability.unsaved(changed.reduce((n, d) => n + diffCount(d, base[d.arenaId]!), 0))}</span>
                  <span className={cx("t-caption", sh.secondary)}>{W.availability.unsavedNote}</span>
                </span>
                <Button variant="ghost" size="m" onClick={() => { setLocal(null); ui.showToast(W.availability.discarded, { tone: "info" }); }}>{W.availability.discard}</Button>
                <Button variant="go" size="m" loading={publish.isPending} onClick={() => publish.mutate([changed])}>{W.availability.publish}</Button>
              </Glass>
            </div>
          )}

          <BlockEditor editing={editing} weekly={current?.weekly ?? []} onClose={() => setEditing(null)} onSave={saveBlock} onDelete={deleteBlock} />
          <OverrideEditor editing={editingOverride} onClose={() => setEditingOverride(null)} onSave={saveOverride} onDelete={removeOverride} />
        </div>
      )}
    </QueryState>
  );
}

/** How many blocks, one-offs and dates differ between a draft and what's published. */
function diffCount(a: ArenaAvailability, b: ArenaAvailability): number {
  const ids = (xs: Array<{ id: string }>) => new Set(xs.map((x) => x.id));
  const sym = <T extends { id: string }>(x: T[], y: T[]) => {
    const xi = ids(x), yi = ids(y);
    const changed = x.filter((e) => yi.has(e.id) && JSON.stringify(e) !== JSON.stringify(y.find((f) => f.id === e.id))).length;
    return x.filter((e) => !yi.has(e.id)).length + y.filter((e) => !xi.has(e.id)).length + changed;
  };
  const dates = a.blackout.filter((d) => !b.blackout.includes(d)).length + b.blackout.filter((d) => !a.blackout.includes(d)).length;
  return Math.max(1, sym(a.weekly, b.weekly) + sym(a.overrides, b.overrides) + dates);
}

function BlockEditor({ editing, weekly, onClose, onSave, onDelete }: { editing: Editing; weekly: WeeklyHours[]; onClose: () => void; onSave: (b: WeeklyHours) => void; onDelete: (id: string) => void }) {
  return (
    <SideDrawer open={!!editing} onClose={onClose} title={editing?.isNew ? W.availability.block.new : W.availability.block.title} closeLabel={W.common.close}>
      {editing && <BlockForm key={editing.block.id} initial={editing.block} isNew={editing.isNew} weekly={weekly} onSave={onSave} onDelete={onDelete} />}
    </SideDrawer>
  );
}

function BlockForm({ initial, isNew, weekly, onSave, onDelete }: { initial: WeeklyHours; isNew: boolean; weekly: WeeklyHours[]; onSave: (b: WeeklyHours) => void; onDelete: (id: string) => void }) {
  const [b, setB] = useState(initial);
  const overlaps = weekly.filter((o) => o.id !== b.id && o.day === b.day && o.kind === b.kind && o.start < b.end && o.end > b.start);
  const valid = b.end > b.start;
  return (
    <Form onSubmit={() => valid && onSave(b)}>
      <Select label={W.availability.block.day} value={String(b.day)} onChange={(v) => setB({ ...b, day: Number(v) })} options={DAYS.map((d) => ({ value: String(d.day), label: DAY_NAME[d.day]! }))} />
      <div className={pairClass}>
        <Select label={W.availability.block.from} value={String(b.start)} onChange={(v) => setB({ ...b, start: Number(v), end: Math.max(b.end, Number(v) + 60) })} options={HOURS_FROM.map((m) => ({ value: String(m), label: label(m) }))} />
        <Select label={W.availability.block.till} value={String(b.end)} onChange={(v) => setB({ ...b, end: Number(v) })} options={HOURS_TILL.filter((m) => m > b.start).map((m) => ({ value: String(m), label: label(m) }))} />
      </div>
      <div className={sh.field}>
        <span className={cx("t-label", sh.secondary)}>{W.availability.block.kind}</span>
        <SegmentedControl label={W.availability.block.kind} value={b.kind} onChange={(k: GridKind) => setB({ ...b, kind: k })} options={[{ value: "open", label: W.availability.kinds.open }, { value: "blocked", label: W.availability.kinds.blocked }]} />
      </div>
      {b.kind === "blocked" && <Input label={`${W.availability.block.label} (${W.common.optional})`} value={b.label ?? ""} placeholder="Maintenance" onChange={(e) => setB({ ...b, label: e.target.value || undefined })} />}
      <p className={cx("t-caption", sh.secondary, s.repeats)}><Icon name="check" size={16} />{W.availability.repeats}</p>
      {overlaps.map((o) => (
        <p key={o.id} className={cx("t-caption", s.overlap)} role="alert"><Icon name="alert" size={16} />{W.availability.overlaps(`${DAYS.find((d) => d.day === o.day)?.label} ${label(o.start)} to ${label(o.end)}`)}</p>
      ))}
      <div className={s.formActions}>
        {!isNew && <Button variant="ghost" size="m" onClick={() => onDelete(b.id)}>{W.availability.block.delete}</Button>}
        <Button variant="go" size="m" type="submit" disabled={!valid}>{W.availability.block.save}</Button>
      </div>
    </Form>
  );
}

function OverrideEditor({ editing, onClose, onSave, onDelete }: { editing: EditingOverride; onClose: () => void; onSave: (o: HoursOverride) => void; onDelete: (id: string) => void }) {
  return (
    <SideDrawer open={!!editing} onClose={onClose} title={W.availability.override.title} closeLabel={W.common.close}>
      {editing && <OverrideForm key={editing.o.id} initial={editing.o} isNew={editing.isNew} onSave={onSave} onDelete={onDelete} />}
    </SideDrawer>
  );
}

function OverrideForm({ initial, isNew, onSave, onDelete }: { initial: HoursOverride; isNew: boolean; onSave: (o: HoursOverride) => void; onDelete: (id: string) => void }) {
  const [o, setO] = useState(initial);
  const valid = o.end > o.start && /^\d{4}-\d{2}-\d{2}$/.test(o.date);
  return (
    <Form onSubmit={() => valid && onSave(o)}>
      <Input label={W.availability.override.date} type="date" value={o.date} min={TODAY} onChange={(e) => setO({ ...o, date: e.target.value })} />
      <div className={pairClass}>
        <Select label={W.availability.block.from} value={String(o.start)} onChange={(v) => setO({ ...o, start: Number(v), end: Math.max(o.end, Number(v) + 60) })} options={HOURS_FROM.map((m) => ({ value: String(m), label: label(m) }))} />
        <Select label={W.availability.block.till} value={String(o.end)} onChange={(v) => setO({ ...o, end: Number(v) })} options={HOURS_TILL.filter((m) => m > o.start).map((m) => ({ value: String(m), label: label(m) }))} />
      </div>
      <div className={sh.field}>
        <span className={cx("t-label", sh.secondary)}>{W.availability.block.kind}</span>
        <SegmentedControl label={W.availability.block.kind} value={o.kind} onChange={(k: HoursOverride["kind"]) => setO({ ...o, kind: k })} options={[{ value: "closed", label: W.availability.overrideKinds.closed }, { value: "open", label: W.availability.overrideKinds.open }]} />
      </div>
      <Input label={W.availability.override.note} value={o.note} placeholder={W.availability.override.notePlaceholder} onChange={(e) => setO({ ...o, note: e.target.value })} />
      <div className={s.formActions}>
        {!isNew && <Button variant="ghost" size="m" onClick={() => onDelete(o.id)}>{W.availability.override.delete}</Button>}
        <Button variant="go" size="m" type="submit" disabled={!valid}>{W.availability.override.save}</Button>
      </div>
    </Form>
  );
}

function AvailabilitySkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={200} height={30} /><Skeleton width={420} height={20} /></div>
      <Skeleton width={360} height={36} radius="var(--radius-pill)" />
      <div className={s.columns}>
        <Skeleton height={720} radius="var(--radius-lg)" />
        <div className={s.sideCol}><Skeleton height={180} radius="var(--radius-lg)" /><Skeleton height={180} radius="var(--radius-lg)" /></div>
      </div>
    </div>
  );
}
