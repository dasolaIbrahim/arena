"use client";
// A08 People: search players and owners by name, phone, email or id; a profile with standing, figures and history by
// kind; an owner's arenas with their listing state, suspended or restored from here. Suspend and Lift suspension carry a
// reason and a stamp. With no search the list is the people whose standing needs an eye first.
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { day, naira, phone } from "@arena/format";
import type { HistoryKind, ListingState, OwnedArena, Person } from "@arena/mocks";
import { Avatar, Button, Chip, EmptyState, Input, Skeleton, cx } from "@arena/ui-web";
import { liftSuspension, restoreArena, suspendArena, suspendPerson, useAdminAction, usePeople } from "../data";
import { useQueueKeys } from "../keys";
import { ActivityLine, Figures, Mark, PageHead, Panel, QueryState, ReasonDialog, SectionHead, useAdminNow, useFail, whenAt, type MarkTone } from "../shared";
import { useAdminUi, usePendingCase } from "../ui";
import sh from "../shared.module.css";
import s from "./people.module.css";

const A = en.admin.people;
type HFilter = "all" | Extract<HistoryKind, "booking" | "strike" | "review" | "post" | "payment">;
const HFILTERS: HFilter[] = ["all", "booking", "strike", "review", "post", "payment"];
const LISTING: Record<ListingState, { icon: IconName; tone: MarkTone }> = { live: { icon: "check", tone: "ok" }, hidden: { icon: "eye", tone: "quiet" }, suspended: { icon: "close", tone: "bad" } };
type Dialog = { kind: "suspend" } | { kind: "arena"; arena: OwnedArena } | null;

export function People() {
  const ui = useAdminUi();
  const now = useAdminNow();
  const fail = useFail();
  const [query, setQuery] = useState("");
  const q = usePeople(query);
  const [hf, setHf] = useState<HFilter>("all");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [pendingId, clearPending] = usePendingCase("person");
  const paneRef = useRef<HTMLDivElement>(null);

  const list = useMemo(() => q.data ?? [], [q.data]);
  const ids = useMemo(() => list.map((p) => p.id), [list]);
  const keys = useQueueKeys(ids, { onOpen: (id) => { keys.setActive(id); paneRef.current?.focus(); } });
  useEffect(() => {
    if (!pendingId) return;
    setQuery("");
    keys.setActive(pendingId);
    clearPending();
  }, [pendingId]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = list.find((p) => p.id === keys.active) ?? list[0] ?? null;

  const suspend = useAdminAction(suspendPerson, (p) => { ui.showToast(A.suspended(p.name)); setDialog(null); }, fail);
  const lift = useAdminAction(liftSuspension, (p) => ui.showToast(A.lifted(p.name)), fail);
  const arenaOf = (p: Person, id: string) => p.arenas?.find((a) => a.id === id)?.name ?? "";
  const suspendA = useAdminAction(suspendArena, (p, _pid, arenaId) => { ui.showToast(A.arenaSuspended(arenaOf(p, arenaId))); setDialog(null); }, fail);
  const restoreA = useAdminAction(restoreArena, (p, _pid, arenaId) => ui.showToast(A.arenaRestored(arenaOf(p, arenaId))), fail);

  return (
    <div className={s.page}>
      <PageHead title={A.title} line={A.line} />
      <div className={s.columns}>
        <div className={s.left}>
          <Input label={A.search} type="search" placeholder={A.searchPlaceholder} value={query} onChange={(e) => setQuery(e.target.value)} autoComplete="off" />
          <QueryState q={q} skeleton={<ListSkeleton />}>
            {(people) => (
              <Panel pad={false} className={s.list} label={A.title}>
                <p className={cx("t-caption", sh.secondary, s.listHead)}>{query ? A.results(people.length) : A.watch}</p>
                {people.length === 0 ? (
                  <div className={s.emptyWrap}><EmptyState title={query ? A.noMatch : A.emptyTitle} body={query ? undefined : A.emptyBody} art="court" /></div>
                ) : (
                  <ul className={s.rows}>
                    {people.map((p) => {
                      const on = active?.id === p.id;
                      return (
                        <li key={p.id}>
                          <div {...keys.rowProps(p.id)} role="button" aria-label={A.open(p.name)} aria-pressed={on} className={cx(s.row, on && s.rowActive)} onClick={() => keys.setActive(p.id)}>
                            <Avatar name={p.name} size={40} />
                            <span className={s.rowText}>
                              <span className="t-body-strong">{p.name}</span>
                              <span className={cx("t-caption", sh.secondary)}>{A.kind[p.kind]} · {p.area}</span>
                            </span>
                            <Standing p={p} />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>
            )}
          </QueryState>
        </div>
        {active ? (
          <Profile p={active} paneRef={paneRef} now={now} hf={hf} onFilter={setHf} pending={suspend.isPending || lift.isPending || suspendA.isPending || restoreA.isPending}
            onSuspend={() => setDialog({ kind: "suspend" })} onLift={() => lift.mutate([active.id])}
            onSuspendArena={(a) => setDialog({ kind: "arena", arena: a })} onRestoreArena={(a) => restoreA.mutate([active.id, a.id])} />
        ) : q.data ? (
          <Panel className={s.pane}><EmptyState title={A.pick} body={A.pickLine} art="court" /></Panel>
        ) : null}
      </div>
      {active && (
        <>
          <ReasonDialog open={dialog?.kind === "suspend"} title={A.suspendTitle(active.name)} line={A.suspendLine[active.kind]} reasons={A.suspendReasons} confirm={A.actions.suspend} tone="danger" pending={suspend.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => suspend.mutate([active.id, reason, note])} />
          <ReasonDialog open={dialog?.kind === "arena"} title={A.suspendArenaTitle(dialog?.kind === "arena" ? `${dialog.arena.name} at ${dialog.arena.venue}` : "")} line={A.suspendArenaLine} reasons={A.arenaReasons} confirm={A.actions.suspendArena} tone="danger" pending={suspendA.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => { if (dialog?.kind === "arena") suspendA.mutate([active.id, dialog.arena.id, reason, note]); }} />
        </>
      )}
    </div>
  );
}

function ListSkeleton() {
  return <div className={s.listSkeleton} aria-busy="true">{Array.from({ length: 5 }, (_, i) => <Skeleton key={i} height={64} radius="var(--radius-md)" />)}</div>;
}

/** A person's standing as a symbol and a word. */
function Standing({ p, strong }: { p: Person; strong?: boolean }) {
  if (p.standing.suspended) return <Mark icon="close" tone="bad" strong={strong}>{A.standing.suspended}</Mark>;
  if (p.standing.strikesIn30Days > 0) return <Mark icon="alert" tone="warn" strong={strong}>{A.standing.strikes(p.standing.strikesIn30Days)}</Mark>;
  return <Mark icon="check" tone="ok" strong={strong}>{A.standing.clear}</Mark>;
}

function Profile({ p, paneRef, now, hf, onFilter, pending, onSuspend, onLift, onSuspendArena, onRestoreArena }: {
  p: Person; paneRef: RefObject<HTMLDivElement | null>; now: number; hf: HFilter; onFilter: (f: HFilter) => void; pending: boolean;
  onSuspend: () => void; onLift: () => void; onSuspendArena: (a: OwnedArena) => void; onRestoreArena: (a: OwnedArena) => void;
}) {
  const history = p.history.filter((h) => hf === "all" || h.kind === hf);
  return (
    <div ref={paneRef} tabIndex={-1} className={s.pane} aria-label={p.name}>
      <Panel>
        <header className={s.profileHead}>
          <Avatar name={p.name} size={56} />
          <div className={s.profileText}>
            <h2 className={cx("t-title-m", sh.title)}>{p.name}</h2>
            <span className={cx("t-body", sh.secondary)}>{A.kind[p.kind]}{p.verified ? ` · ${A.verified}` : ""} · {A.joined(day(p.joined))}</span>
            <span className={cx("t-caption", sh.secondary)}>{phone(p.phone)}{p.email ? ` · ${p.email}` : ""}</span>
          </div>
          {p.standing.suspended ? (
            <Button variant="secondary" size="m" loading={pending} onClick={onLift}>{A.actions.unsuspend}</Button>
          ) : (
            <Button variant="danger" size="m" onClick={onSuspend}>{A.actions.suspend}</Button>
          )}
        </header>
        <div className={s.standing}>
          <Standing p={p} strong />
          {p.standing.prepayRequiredUntil && <span className={cx("t-caption", sh.secondary)}>{A.standing.prepay(day(p.standing.prepayRequiredUntil))}</span>}
          {p.standing.suspended && <ActivityLine what="suspended" decision={p.standing.suspended} subject={p.standing.suspended.reason} />}
        </div>
        <Figures items={[
          { value: String(p.figures.bookings), label: A.figures.bookings },
          { value: String(p.figures.noShows), label: A.figures.noShows },
          { value: String(p.figures.reviews), label: A.figures.reviews },
          { value: String(p.figures.posts), label: A.figures.posts },
          { value: naira(p.figures.paid.amount), label: A.figures.paid },
        ]} />
      </Panel>

      {p.arenas && (
        <Panel pad={false}>
          <div className={s.panelHead}><SectionHead title={A.arenas} as="h3" /></div>
          <ul className={s.arenas}>
            {p.arenas.map((a) => (
              <li key={a.id} className={s.arenaRow}>
                <span className={s.arenaText}>
                  <span className="t-body-strong">{a.name}</span>
                  <span className={cx("t-caption", sh.secondary)}>{a.venue} · {a.area}</span>
                </span>
                <span className={s.arenaState}>
                  <Mark icon={LISTING[a.listing].icon} tone={LISTING[a.listing].tone}>{A.listing[a.listing]}</Mark>
                  {a.decision && <ActivityLine what="suspended" decision={a.decision} subject={a.decision.reason} />}
                </span>
                {a.listing === "suspended" ? (
                  <Button variant="ghost" size="s" className={sh.tap} loading={pending} onClick={() => onRestoreArena(a)}>{A.actions.restoreArena}</Button>
                ) : (
                  <Button variant="ghost" size="s" className={sh.tap} onClick={() => onSuspendArena(a)}>{A.actions.suspendArena}</Button>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      )}

      <Panel>
        <SectionHead title={A.history} as="h3" />
        <div className={s.chips} role="group" aria-label={A.history}>
          {HFILTERS.map((f) => <Chip key={f} selected={hf === f} onClick={() => onFilter(f)}>{A.filters[f]}</Chip>)}
        </div>
        {history.length === 0 ? (
          <p className={cx("t-body", sh.secondary, sh.line)}>{A.historyEmpty}</p>
        ) : (
          <ul className={s.history}>
            {history.map((h) => (
              <li key={h.id} className={s.historyRow}>
                <span className={cx("t-caption tnum", sh.secondary)}>{whenAt(h.at, now)}</span>
                <span className="t-body">{h.line}</span>
                {h.amount && <span className="t-body tnum">{naira(h.amount.amount)}</span>}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
