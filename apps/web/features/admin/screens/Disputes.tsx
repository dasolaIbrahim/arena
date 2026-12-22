"use client";
// A06 Strike disputes: the open cases on the left, the case on the right: the player's standing and words, the booking,
// every check-in attempt with its distance and time, a small map in the app's own style, the owner's log, and the
// decision with a note: a removes the strike, r upholds it, e escalates to the lead. Decisions are stamped and undoable.
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { Sport } from "@arena/brand";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { clock, metres, naira } from "@arena/format";
import type { CheckInResult, DisputeCase, OwnerLogEntry } from "@arena/mocks";
import { Button, EmptyState, SegmentedControl, cx } from "@arena/ui-web";
import { decideDispute, escalateDispute, undoAction, undoDispute, useAdminAction, useDisputes } from "../data";
import { useQueueKeys } from "../keys";
import { ActivityLine, Fact, Figures, Kbd, Mark, PageHead, PageSkeleton, Panel, QueryState, ReasonDialog, ago, useAdminNow, useFail, whenAt, type MarkTone } from "../shared";
import { useAdminUi, usePendingCase } from "../ui";
import { DisputeMap } from "./DisputeMap";
import sh from "../shared.module.css";
import s from "./disputes.module.css";

const A = en.admin.disputes;
const RESULT: Record<CheckInResult, { icon: IconName; tone: MarkTone }> = { ok: { icon: "check", tone: "ok" }, too_far: { icon: "location", tone: "warn" }, too_early: { icon: "clock", tone: "warn" }, closed: { icon: "close", tone: "bad" } };
const SPORT: Record<string, Sport> = { v_legends: "football5", v_ilupeju: "football5", v_unity: "basketball", v_lekki: "padel" };
const WINDOW_MIN = 15;
const shift = (iso: string, min: number) => new Date(Date.parse(iso) + min * 60_000).toISOString();
const pct = (x: number) => `${Math.round(x * 100)}%`;
const ownerLine = (e: OwnerLogEntry) => { const k = A.ownerKind[e.kind]; return typeof k === "function" ? k(e.by ?? "") : k; };
type Seg = "open" | "decided";
type DialogKind = "remove" | "uphold" | "escalate" | null;

export function Disputes() {
  const ui = useAdminUi();
  const now = useAdminNow();
  const fail = useFail();
  const q = useDisputes();
  const [seg, setSeg] = useState<Seg>("open");
  const [dialog, setDialog] = useState<DialogKind>(null);
  const [pendingId, clearPending] = usePendingCase("dispute");
  const paneRef = useRef<HTMLDivElement>(null);

  const cases = useMemo(() => q.data ?? [], [q.data]);
  const open = useMemo(() => cases.filter((d) => !d.decision), [cases]);
  const shown = useMemo(() => (seg === "open" ? open : cases.filter((d) => d.decision).sort((a, b) => b.decision!.at.localeCompare(a.decision!.at))), [cases, open, seg]);
  const ids = useMemo(() => shown.map((d) => d.id), [shown]);

  const decide = useAdminAction(decideDispute, (_r, id, outcome) => { ui.showToast(outcome === "removed" ? A.removed(id) : A.upheld(id), { undo: undoAction(undoDispute, id) }); setDialog(null); }, fail);
  const escalate = useAdminAction(escalateDispute, (_r, id) => { ui.showToast(A.escalated(id), { tone: "info" }); setDialog(null); }, fail);

  const keys = useQueueKeys(ids, {
    onOpen: (id) => { keys.setActive(id); paneRef.current?.focus(); },
    onA: () => { if (seg === "open") setDialog("remove"); },
    onR: () => { if (seg === "open") setDialog("uphold"); },
    onE: () => { if (seg === "open") setDialog("escalate"); },
  });
  useEffect(() => {
    if (!pendingId || !q.data) return;
    setSeg(cases.find((d) => d.id === pendingId)?.decision ? "decided" : "open");
    keys.setActive(pendingId, true);
    clearPending();
  }, [pendingId, q.data]); // eslint-disable-line react-hooks/exhaustive-deps
  const active = shown.find((d) => d.id === keys.active) ?? shown[0] ?? null;

  return (
    <QueryState q={q} skeleton={<PageSkeleton rows={2} />}>
      {() => (
        <div className={s.page}>
          <PageHead title={A.title} line={A.line(open.length)}>
            <SegmentedControl label={A.title} value={seg} onChange={setSeg} options={[{ value: "open", label: open.length ? `${A.segments.open} · ${open.length}` : A.segments.open }, { value: "decided", label: A.segments.decided }]} />
          </PageHead>
          <div className={s.columns}>
            <Panel pad={false} className={s.list} label={A.list}>
              {shown.length === 0 ? (
                <div className={s.emptyWrap}><EmptyState title={seg === "open" ? A.emptyTitle : A.decidedEmpty} body={seg === "open" ? A.emptyBody : undefined} art="pin" /></div>
              ) : (
                <ul className={s.rows}>
                  {shown.map((d) => {
                    const on = active?.id === d.id;
                    return (
                      <li key={d.id}>
                        <div {...keys.rowProps(d.id)} role="button" aria-label={A.open(d.id)} aria-pressed={on} className={cx(s.row, on && s.rowActive)} onClick={() => keys.setActive(d.id)}>
                          <span className={s.rowTop}>
                            <span className="t-body-strong">{d.player.name}</span>
                            <span className={cx("t-caption tnum", sh.secondary)}>{d.id}</span>
                          </span>
                          <span className={cx("t-body", sh.secondary)}>{A.caseLine(d.booking.venue.name, d.booking.arenaName, whenAt(d.booking.start, now))}</span>
                          {d.decision ? (
                            <ActivityLine what={d.decision.outcome} decision={d.decision} />
                          ) : (
                            <span className={cx("t-caption", sh.secondary)}>{A.strikeOf(d.strike.count)} · {A.opened(ago(d.openedAt, now))}{d.escalated ? ` · ${en.admin.decision.escalated}` : ""}</span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
            {active && <CaseView d={active} paneRef={paneRef} pending={decide.isPending || escalate.isPending} onRemove={() => setDialog("remove")} onUphold={() => setDialog("uphold")} onEscalate={() => setDialog("escalate")} />}
          </div>
          {active && (
            <>
              <ReasonDialog open={dialog === "remove"} title={A.removeTitle} line={A.removeLine(active.player.name)} reasons={A.removeReasons} confirm={A.actions.remove} tone="go" pending={decide.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => decide.mutate([active.id, "removed", reason, note])} />
              <ReasonDialog open={dialog === "uphold"} title={A.upholdTitle} line={A.upholdLine(active.player.name, active.strike.count)} reasons={A.upholdReasons} confirm={A.actions.uphold} tone="secondary" pending={decide.isPending} onClose={() => setDialog(null)} onConfirm={(reason, note) => decide.mutate([active.id, "upheld", reason, note])} />
              <ReasonDialog open={dialog === "escalate"} title={A.escalateTitle} line={A.escalateLine} confirm={A.actions.escalate} tone="secondary" noteRequired pending={escalate.isPending} onClose={() => setDialog(null)} onConfirm={(_reason, note) => escalate.mutate([active.id, note])} />
            </>
          )}
        </div>
      )}
    </QueryState>
  );
}

function CaseView({ d, paneRef, pending, onRemove, onUphold, onEscalate }: { d: DisputeCase; paneRef: RefObject<HTMLDivElement | null>; pending: boolean; onRemove: () => void; onUphold: () => void; onEscalate: () => void }) {
  const now = useAdminNow();
  const windowOpen = shift(d.booking.start, -WINDOW_MIN);
  const windowClose = shift(d.booking.start, WINDOW_MIN);
  return (
    <div ref={paneRef} tabIndex={-1} className={s.pane} aria-label={d.id}>
      <Panel className={s.case}>
        <header className={s.caseHead}>
          <div className={s.caseTitle}>
            <h2 className={cx("t-title-m", sh.title)}>{d.player.name}</h2>
            <span className={cx("t-caption", sh.secondary)}>{d.id} · {A.strikeOf(d.strike.count)} · {A.opened(ago(d.openedAt, now))}</span>
          </div>
          <Figures className={s.figures} items={[
            { value: String(d.player.gamesPlayed), label: A.standingRows.games },
            { value: pct(d.player.onTimeRate), label: A.standingRows.onTime },
            { value: String(d.player.strikesIn30Days), label: A.standingRows.strikes30 },
            { value: String(d.player.priorDisputes), label: A.standingRows.disputes },
          ]} />
        </header>

        <section className={s.block}>
          <h3 className={s.h3}>{A.statement}</h3>
          <blockquote className={cx("t-body", s.quote)}>{d.statement}</blockquote>
        </section>

        <section className={s.block}>
          <h3 className={s.h3}>{A.booking}</h3>
          <dl className={sh.facts}>
            <Fact label={A.bookingRows.arena}>{d.booking.venue.name} · {d.booking.arenaName}</Fact>
            <Fact label={A.bookingRows.when}>{whenAt(d.booking.start, now)} to {clock(d.booking.end)}</Fact>
            <Fact label={A.bookingRows.payment}>{A.payment[d.booking.paymentMode]} · {naira(d.booking.price.amount)}</Fact>
            <Fact label={A.bookingRows.code}><span className="tnum">{d.booking.code}</span></Fact>
            <Fact label={A.bookingRows.source}>{A.source[d.booking.source]}</Fact>
          </dl>
        </section>

        <div className={s.twoUp}>
          <section className={s.block}>
            <h3 className={s.h3}>{A.checkIns}</h3>
            <p className={cx("t-caption", sh.secondary, sh.line)}>{A.window(clock(windowOpen), clock(windowClose))}</p>
            {d.checkIns.length === 0 ? (
              <p className={cx("t-body", sh.secondary, sh.line)}>{A.noCheckIns}</p>
            ) : (
              <table className={s.table}>
                <thead>
                  <tr>
                    <th aria-hidden="true" className={s.numCol} />
                    <th className="t-caption">{A.attemptCols.time}</th>
                    <th className="t-caption">{A.attemptCols.distance}</th>
                    <th className="t-caption">{A.attemptCols.accuracy}</th>
                    <th className="t-caption">{A.attemptCols.result}</th>
                  </tr>
                </thead>
                <tbody>
                  {d.checkIns.map((c, i) => (
                    <tr key={c.at}>
                      <td><span className={cx("t-caption", s.num)}>{i + 1}</span></td>
                      <td className="t-body tnum">{clock(c.at)}</td>
                      <td className="t-body tnum">{metres(c.distanceM)}</td>
                      <td className={cx("t-body tnum", sh.secondary)}>{A.accuracy(c.accuracyM)}</td>
                      <td><Mark icon={RESULT[c.result].icon} tone={RESULT[c.result].tone}>{A.result[c.result]}</Mark></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section className={s.block}>
            <h3 className={s.h3}>{A.map}</h3>
            <DisputeMap venue={d.booking.venue} points={d.checkIns} sport={SPORT[d.booking.venue.id] ?? "football5"} />
          </section>
        </div>

        <section className={s.block}>
          <h3 className={s.h3}>{A.ownerLog}</h3>
          <ul className={s.log}>
            {d.ownerLog.map((e) => (
              <li key={`${e.at}-${e.kind}`} className={s.logRow}>
                <span className={cx("t-caption tnum", sh.secondary)}>{clock(e.at)}</span>
                <span className={s.logText}>
                  <span className="t-body">{ownerLine(e)}</span>
                  {e.note && <span className={cx("t-caption", sh.secondary)}>{e.note}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {d.decision ? (
          <div className={s.decided}>
            <ActivityLine what={d.decision.outcome} decision={d.decision} />
            {d.decision.reason && <p className={cx("t-body", sh.line)}>{d.decision.reason}{d.decision.note ? ` · ${d.decision.note}` : ""}</p>}
          </div>
        ) : (
          <div className={s.foot}>
            {d.escalated && <ActivityLine what="escalated" decision={d.escalated} />}
            <div className={s.actions}>
              <Button variant="go" size="m" loading={pending} onClick={onRemove} aria-keyshortcuts="a">{A.actions.remove}<Kbd className={sh.confirmKey}>a</Kbd></Button>
              <Button variant="secondary" size="m" onClick={onUphold} aria-keyshortcuts="r">{A.actions.uphold}<Kbd>r</Kbd></Button>
              <Button variant="ghost" size="m" onClick={onEscalate} aria-keyshortcuts="e">{A.actions.escalate}<Kbd>e</Kbd></Button>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
