"use client";
// W02 Arena list: a table or cards; photo, name, area, status as symbol + label, verification, Show in search, fill rate.
// Bulk hide or show. Empty: "Add your first arena". Arenas published from this browser come first, Active at once
// (owner, 22 Dec 2026, 13:33: nothing waits for review), from ../data-arenas.ts's local list until the API returns them.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { en } from "@arena/copy";
import { Button, DataTable, EmptyState, Icon, SegmentedControl, Skeleton, StatusBadge, Switch, cx, type Column } from "@arena/ui-web";
import { setListed, undoAction, useOwnerAction, useOwnerArenas, type ArenaListingStatus, type OwnerArena } from "../data";
import { isLocalArena, localArenaRow, setLocalListed, useLocalArenas } from "../data-arenas";
import { photoAttrs } from "@arena/ui-web/src/photo";
import { PageHead, Panel, QueryState } from "../shared";
import { useMerchantUi } from "../ui";
import sh from "../shared.module.css";
import s from "./arenas.module.css";

const W = en.merchantWeb;
const STATUS: Record<ArenaListingStatus, "available" | "closed"> = { active: "available", suspended: "closed" };
/** Where an arena opens: its page, or the form's edit mode for one published from this browser (no static page yet). */
const editHref = (id: string) => (isLocalArena(id) ? `/m/arenas/new?edit=${id}` : `/m/arenas/${id}`);

export function Arenas() {
  const router = useRouter();
  const ui = useMerchantUi();
  const q = useOwnerArenas();
  const local = useLocalArenas();
  const [view, setView] = useState<"table" | "cards">("table");
  const all = [...local.map(localArenaRow), ...(q.data ?? [])];
  const said = (ids: string[], listed: boolean) => {
    const one = ids.length === 1 ? all.find((a) => a.id === ids[0]) : undefined;
    return one ? (listed ? W.arenas.shownOne(one.name) : W.arenas.hiddenOne(one.name)) : listed ? W.arenas.bulkShown(ids.length) : W.arenas.bulkHidden(ids.length);
  };
  const toggleFixtures = useOwnerAction(setListed);
  // One toast for the whole change, whichever store each arena lives in; Undo puts both back.
  const toggle = (ids: string[], listed: boolean) => {
    const mine = ids.filter(isLocalArena);
    const rest = ids.filter((id) => !isLocalArena(id));
    if (mine.length) setLocalListed(mine, listed);
    if (rest.length) toggleFixtures.mutate([rest, listed]);
    ui.showToast(said(ids, listed), {
      undo: () => { if (mine.length) setLocalListed(mine, !listed); if (rest.length) undoAction(setListed, rest, !listed)(); },
    });
  };
  const add = () => router.push("/m/arenas/new");
  const rows = all.filter((a) => !ui.arenaId || a.id === ui.arenaId);

  return (
    <QueryState
      q={q}
      skeleton={<ArenasSkeleton />}
      isEmpty={(d) => d.length === 0 && local.length === 0}
      empty={
        <div className={s.page}>
          <PageHead title={W.arenas.title} />
          <Panel><EmptyState title={W.arenas.emptyTitle} body={W.arenas.emptyBody} action={W.arenas.add} actionVariant="go" onAction={add} /></Panel>
        </div>
      }
    >
      {() => (
        <div className={s.page}>
          <PageHead title={W.arenas.title} line={W.arenas.count(rows.length)}>
            <SegmentedControl label={W.arenas.view.table} value={view} onChange={setView} options={[{ value: "table", label: W.arenas.view.table }, { value: "cards", label: W.arenas.view.cards }]} />
            <Button variant="go" size="m" icon="plus" onClick={add}>{W.arenas.add}</Button>
          </PageHead>
          {view === "table" ? (
            <ArenaTable rows={rows} onToggle={toggle} onOpen={(a) => router.push(editHref(a.id))} />
          ) : (
            <ul className={s.cards}>
              {rows.map((a) => <ArenaCardRow key={a.id} a={a} onToggle={(listed) => toggle([a.id], listed)} onOpen={() => router.push(editHref(a.id))} />)}
            </ul>
          )}
        </div>
      )}
    </QueryState>
  );
}

function Thumb({ a }: { a: OwnerArena }) {
  return a.photo ? <img className={s.thumb} {...photoAttrs(a.photo.url, "44px")} alt="" width={44} height={44} loading="lazy" /> : <span className={cx(s.thumb, s.thumbEmpty)} aria-hidden="true"><Icon name="pitch" size={20} /></span>;
}

function Fill({ value }: { value: number }) {
  return (
    <span className={s.fill}>
      <span className={s.fillBar} aria-hidden="true"><span className={s.fillOn} style={{ transform: `scaleX(${Math.max(0, Math.min(1, value))})` }} /></span>
      <span className="t-body tnum">{W.arenas.fillPct(Math.round(value * 100))}</span>
    </span>
  );
}

function ArenaTable({ rows, onToggle, onOpen }: { rows: OwnerArena[]; onToggle: (ids: string[], listed: boolean) => void; onOpen: (a: OwnerArena) => void }) {
  const cols: Column<OwnerArena>[] = [
    {
      key: "arena", label: W.arenas.cols.arena, sort: (a, b) => a.name.localeCompare(b.name),
      render: (a) => (
        <span className={s.nameCell}>
          <Thumb a={a} />
          <span className={s.nameText}>
            <span className="t-body-strong">{a.name}</span>
            <span className={cx("t-caption", sh.secondary)}>{[a.area, a.indoor ? W.arenaEdit.indoor : W.arenaEdit.outdoor].filter(Boolean).join(" · ")}</span>
          </span>
        </span>
      ),
    },
    { key: "status", label: W.arenas.cols.status, render: (a) => <StatusBadge status={STATUS[a.listingStatus]} pulse={false}>{W.arenas.status[a.listingStatus]}</StatusBadge> },
    {
      key: "verified", label: W.arenas.cols.verified,
      render: (a) => <span className={cx(s.inline, !a.verified && sh.secondary)}><Icon name={a.verified ? "verified" : "clock"} size={16} />{a.verified ? W.arenas.verifiedYes : W.arenas.verifiedNo}</span>,
    },
    {
      key: "search", label: W.arenas.cols.search, width: "140px",
      render: (a) => (
        <span className={s.inline}>
          <Switch checked={a.listed} label={W.arenas.inSearch(a.name)} onChange={(v) => onToggle([a.id], v)} />
          <span className={cx("t-caption", sh.secondary)}>{a.listed ? W.arenas.shown : W.arenas.hidden}</span>
        </span>
      ),
    },
    { key: "fill", label: `${W.arenas.cols.fill} ${W.arenas.fillWeek}`, render: (a) => <Fill value={a.fillRate} />, sort: (a, b) => a.fillRate - b.fillRate, width: "168px" },
  ];
  return (
    <DataTable
      label={W.arenas.title}
      columns={cols}
      rows={rows}
      getId={(a) => a.id}
      getName={(a) => a.name}
      selectable
      onOpen={onOpen}
      actions={(a) => <Button variant="ghost" size="s" onClick={() => onOpen(a)}>{W.common.edit}</Button>}
      bulk={(picked, clear) => (
        <>
          <Button variant="ghost" size="s" onClick={() => { onToggle([...picked], false); clear(); }}>{W.arenas.hide}</Button>
          <Button variant="secondary" size="s" onClick={() => { onToggle([...picked], true); clear(); }}>{W.arenas.show}</Button>
        </>
      )}
    />
  );
}

function ArenaCardRow({ a, onToggle, onOpen }: { a: OwnerArena; onToggle: (listed: boolean) => void; onOpen: () => void }) {
  return (
    <li className={s.card}>
      <button type="button" className={s.cardPhotoButton} onClick={onOpen} aria-label={`${W.common.edit} ${a.name}`}>
        {a.photo ? <img className={s.cardPhoto} {...photoAttrs(a.photo.url, "(min-width: 1024px) 33vw, 100vw")} width={960} height={720} alt={a.photo.alt} loading="lazy" decoding="async" /> : <span className={cx(s.cardPhoto, s.thumbEmpty)}><Icon name="pitch" size={32} /></span>}
      </button>
      <div className={s.cardBody}>
        <div className={s.cardTitle}>
          <span className="t-title-m">{a.name}</span>
          <StatusBadge status={STATUS[a.listingStatus]} pulse={false}>{W.arenas.status[a.listingStatus]}</StatusBadge>
        </div>
        <span className={cx("t-body", sh.secondary)}>{a.area} · {a.indoor ? W.arenaEdit.indoor : W.arenaEdit.outdoor} · {a.verified ? W.arenas.verifiedYes : W.arenas.verifiedNo}</span>
        <div className={s.cardFoot}>
          <Fill value={a.fillRate} />
          <span className={s.inline}>
            <span className={cx("t-caption", sh.secondary)}>{a.listed ? W.arenas.shown : W.arenas.hidden}</span>
            <Switch checked={a.listed} label={W.arenas.inSearch(a.name)} onChange={onToggle} />
          </span>
        </div>
      </div>
    </li>
  );
}

function ArenasSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={100} height={20} /></div>
      <Skeleton height={64 * 4} radius="var(--radius-lg)" />
    </div>
  );
}
