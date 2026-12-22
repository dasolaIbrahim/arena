"use client";
// A05 Moderation: the queue on the left (j/k move, x selects, Enter opens), the case on the right with the flag and its
// score, the preview (high risk stays under a solid cover until clicked), the player's history and the three decisions:
// a approves, r deletes with a reason, e bans the user with a reason. A bulk bar appears once anything is selected.
// Every decision is stamped with who and when, and can be undone from its toast.
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { day } from "@arena/format";
import type { ModItem, ModKind, ModRisk } from "@arena/mocks";
import { Avatar, Button, Chip, EmptyState, Icon, SegmentedControl, cx } from "@arena/ui-web";
import { decideModeration, knownPerson, undoAction, undoModeration, useAdminAction, useModeration } from "../data";
import { useQueueKeys } from "../keys";
import { ActivityLine, Kbd, Mark, PageHead, PageSkeleton, Panel, QueryState, ReasonDialog, ago, score, useAdminNow, useFail, whenAt, type MarkTone } from "../shared";
import { useAdminUi, usePendingCase } from "../ui";
import sh from "../shared.module.css";
import s from "./moderation.module.css";

const A = en.admin.moderation;
const C = en.admin.common;
type Seg = "waiting" | "decided";
type Filter = "all" | "high" | ModKind;
const FILTERS: Filter[] = ["all", "high", "post", "comment", "review", "photo"];
const RISK: Record<ModRisk, { icon: IconName; tone: MarkTone }> = { high: { icon: "alert", tone: "bad" }, medium: { icon: "alert", tone: "warn" }, low: { icon: "info", tone: "quiet" } };
const KIND_ICON: Record<ModKind, IconName> = { post: "gallery", comment: "chat", review: "star", photo: "profile" };
type DialogState = { kind: "delete"; ids: string[] } | { kind: "ban"; item: ModItem } | null;

export function Moderation() {
  const ui = useAdminUi();
  const router = useRouter();
  const now = useAdminNow();
  const fail = useFail();
  const q = useModeration();
  const [seg, setSeg] = useState<Seg>("waiting");
  const [filter, setFilter] = useState<Filter>("all");
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [revealed, setRevealed] = useState<ReadonlySet<string>>(new Set());
  const [dialog, setDialog] = useState<DialogState>(null);
  const [pendingId, clearPending] = usePendingCase("moderation");
  const paneRef = useRef<HTMLDivElement>(null);

  const items = useMemo(() => q.data ?? [], [q.data]);
  const waiting = useMemo(() => items.filter((m) => !m.decision), [items]);
  const shown = useMemo(() => {
    const base = seg === "waiting" ? waiting : items.filter((m) => m.decision).sort((a, b) => b.decision!.at.localeCompare(a.decision!.at));
    return base.filter((m) => filter === "all" || (filter === "high" ? m.risk === "high" : m.kind === filter));
  }, [items, waiting, seg, filter]);
  const ids = useMemo(() => shown.map((m) => m.id), [shown]);
  const byId = (id: string) => items.find((m) => m.id === id);

  const decide = useAdminAction(decideModeration, (done, decidedIds, outcome) => {
    const first = done[0];
    const one = decidedIds[0] ?? "";
    const msg = outcome === "banned" ? A.banned(first?.user.name ?? "") : decidedIds.length > 1 ? (outcome === "approved" ? A.bulkApproved(decidedIds.length) : A.bulkDeleted(decidedIds.length)) : outcome === "approved" ? A.approved(one) : A.deleted(one);
    ui.showToast(msg, { undo: undoAction(undoModeration, decidedIds) });
    setPicked(new Set());
    setDialog(null);
  }, fail);

  const togglePick = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  /** The keys act on the selection when the cursor row is part of it, else on the cursor row alone. */
  const targets = (id: string) => (picked.size > 0 && picked.has(id) ? [...picked] : [id]);

  const keys = useQueueKeys(ids, {
    onOpen: (id) => { keys.setActive(id); paneRef.current?.focus(); },
    onA: (id) => { if (seg === "waiting") decide.mutate([targets(id), "approved"]); },
    onR: (id) => { if (seg === "waiting") setDialog({ kind: "delete", ids: targets(id) }); },
    onE: (id) => { const m = byId(id); if (m && seg === "waiting") setDialog({ kind: "ban", item: m }); },
    onX: (id) => { if (seg === "waiting") togglePick(id); },
    onEscape: () => setPicked(new Set()),
  });
  // The palette asked for a case.
  useEffect(() => {
    if (!pendingId || !q.data) return;
    setSeg(byId(pendingId)?.decision ? "decided" : "waiting");
    setFilter("all");
    keys.setActive(pendingId, true);
    clearPending();
  }, [pendingId, q.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const active = shown.find((m) => m.id === keys.active) ?? shown[0] ?? null;
  const oldest = waiting[waiting.length - 1];
  const setReveal = (id: string, on: boolean) => setRevealed((r) => { const n = new Set(r); if (on) n.add(id); else n.delete(id); return n; });

  return (
    <QueryState q={q} skeleton={<PageSkeleton rows={2} />}>
      {() => (
        <div className={s.page}>
          <PageHead title={A.title} line={waiting.length ? A.line(waiting.length, oldest ? ago(oldest.postedAt, now) : "") : A.lineEmpty}>
            <SegmentedControl label={A.title} value={seg} onChange={(v) => { setSeg(v); setPicked(new Set()); }} options={[{ value: "waiting", label: waiting.length ? `${A.segments.waiting} · ${waiting.length}` : A.segments.waiting }, { value: "decided", label: A.segments.decided }]} />
          </PageHead>
          <div className={s.filters} role="group" aria-label={C.all}>
            {FILTERS.map((f) => <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>{A.filters[f]}</Chip>)}
          </div>
          <div className={s.columns}>
            <Panel pad={false} className={s.list} label={A.title}>
              {picked.size > 0 && seg === "waiting" && (
                <div className={s.bulk} role="status">
                  <span className={cx("t-label", s.bulkCount)}>{C.selected(picked.size)}</span>
                  <Button variant="secondary" size="s" className={sh.tap} loading={decide.isPending} onClick={() => decide.mutate([[...picked], "approved"])}>{A.actions.approve}</Button>
                  <Button variant="danger" size="s" className={sh.tap} onClick={() => setDialog({ kind: "delete", ids: [...picked] })}>{A.actions.delete}</Button>
                  <Button variant="ghost" size="s" className={sh.tap} onClick={() => setPicked(new Set())}>{C.clear}</Button>
                </div>
              )}
              {shown.length === 0 ? (
                <div className={s.emptyWrap}><EmptyState title={seg === "waiting" ? A.emptyTitle : A.decidedEmpty} body={seg === "waiting" ? A.emptyBody : undefined} art="court" /></div>
              ) : (
                <ul className={s.rows}>
                  {shown.map((m) => {
                    const isActive = active?.id === m.id;
                    return (
                      <li key={m.id} className={cx(s.row, isActive && s.rowActive, picked.has(m.id) && s.rowPicked)}>
                        {seg === "waiting" ? (
                          <input type="checkbox" className={s.check} checked={picked.has(m.id)} onChange={() => togglePick(m.id)} aria-label={A.select(m.id)} />
                        ) : <span className={s.checkSpace} aria-hidden="true" />}
                        <div {...keys.rowProps(m.id)} role="button" aria-label={A.open(m.id)} aria-pressed={isActive} className={s.rowBody} onClick={() => keys.setActive(m.id)}>
                          <Thumb item={m} revealed={revealed.has(m.id)} />
                          <div className={s.rowText}>
                            <span className="t-body-strong">
                              {m.user.name}
                              <span className={cx("t-body", sh.secondary)}> · {A.kind[m.kind]}{m.venue ? ` · ${m.venue.name}` : ""}</span>
                            </span>
                            {m.text && <span className={cx("t-body", s.excerpt)}>{m.text}</span>}
                            {m.decision ? (
                              <ActivityLine what={m.decision.outcome} decision={m.decision} />
                            ) : (
                              <span className={cx("t-caption", sh.secondary)}>{A.flagLine(A.flag[m.flag.reason], score(m.flag.score))} · {A.reports(m.reports)} · {ago(m.postedAt, now)}</span>
                            )}
                          </div>
                          <Mark icon={RISK[m.risk].icon} tone={RISK[m.risk].tone} className={s.risk}>{A.risk[m.risk]}</Mark>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
            {active && (
              <Case
                item={active}
                revealed={revealed.has(active.id)}
                onReveal={(on) => setReveal(active.id, on)}
                pending={decide.isPending}
                paneRef={paneRef}
                onApprove={() => decide.mutate([[active.id], "approved"])}
                onDelete={() => setDialog({ kind: "delete", ids: [active.id] })}
                onBan={() => setDialog({ kind: "ban", item: active })}
                onPerson={() => { ui.setPending({ kind: "person", id: active.user.id }); router.push("/admin/people"); }}
              />
            )}
          </div>
          <ReasonDialog
            open={dialog?.kind === "delete"}
            title={A.deleteTitle(dialog?.kind === "delete" ? dialog.ids.length : 1)}
            line={A.deleteLine}
            reasons={A.deleteReasons}
            confirm={A.actions.delete}
            tone="danger"
            pending={decide.isPending}
            onClose={() => setDialog(null)}
            onConfirm={(reason, note) => { if (dialog?.kind === "delete") decide.mutate([dialog.ids, "deleted", reason, note]); }}
          />
          <ReasonDialog
            open={dialog?.kind === "ban"}
            title={A.banTitle(dialog?.kind === "ban" ? dialog.item.user.name : "")}
            line={A.banLine(dialog?.kind === "ban" ? dialog.item.user.name : "")}
            reasons={A.banReasons}
            confirm={A.actions.ban}
            tone="danger"
            pending={decide.isPending}
            onClose={() => setDialog(null)}
            onConfirm={(reason, note) => { if (dialog?.kind === "ban") decide.mutate([[dialog.item.id], "banned", reason, note]); }}
          />
        </div>
      )}
    </QueryState>
  );
}

/** The row's 56 px square: the photo (a solid square while a high-risk one is covered), or the kind's icon for words. */
function Thumb({ item: m, revealed }: { item: ModItem; revealed: boolean }) {
  if (!m.media) return <span className={s.thumb}><Icon name={KIND_ICON[m.kind]} size={20} className={s.thumbIcon} /></span>;
  if (m.risk === "high" && !revealed) return <span className={s.thumb} title={A.covered(A.flag[m.flag.reason])}><Icon name="eye" size={20} className={s.thumbIcon} /></span>;
  return <img src={m.media.url} alt="" className={s.thumb} />;
}

function Case({ item: m, revealed, onReveal, pending, paneRef, onApprove, onDelete, onBan, onPerson }: {
  item: ModItem; revealed: boolean; onReveal: (on: boolean) => void; pending: boolean; paneRef: RefObject<HTMLDivElement | null>;
  onApprove: () => void; onDelete: () => void; onBan: () => void; onPerson: () => void;
}) {
  const now = useAdminNow();
  const covered = m.risk === "high" && !revealed;
  return (
    <Panel className={s.pane} label={m.id}>
      <div ref={paneRef} tabIndex={-1} className={s.paneFocus}>
        <header className={s.paneHead}>
          <div className={s.paneTitle}>
            <h2 className={cx("t-title-m", sh.title)}>{m.id}</h2>
            <span className={cx("t-caption", sh.secondary)}>{A.kind[m.kind]} · {m.venue ? A.at(m.venue.name) : A.noVenue} · {whenAt(m.postedAt, now)}</span>
          </div>
          <Mark icon={RISK[m.risk].icon} tone={RISK[m.risk].tone} strong>{A.risk[m.risk]}</Mark>
        </header>

        {m.media && (covered ? (
          <button type="button" className={s.cover} onClick={() => onReveal(true)}>
            <Icon name="eye" size={24} />
            <span className="t-label">{A.reveal}</span>
            <span className={cx("t-caption", s.coverLine)}>{A.covered(A.flag[m.flag.reason])}</span>
          </button>
        ) : (
          <figure className={s.media}>
            <img src={m.media.url} alt={m.media.alt} className={s.mediaImg} />
            <figcaption className={s.mediaFoot}>
              <span className={cx("t-caption", sh.secondary)}>{m.media.video ? A.video : m.media.alt}</span>
              {m.risk === "high" && <Button variant="ghost" size="s" className={sh.tap} onClick={() => onReveal(false)}>{A.hide}</Button>}
            </figcaption>
          </figure>
        ))}
        {m.text && <blockquote className={cx("t-body", s.quote)}>{m.text}</blockquote>}

        <dl className={sh.facts}>
          <div className={sh.fact}>
            <dt className={cx("t-caption", sh.secondary)}>{A.drawerFlag}</dt>
            <dd className="t-body">{A.flagLine(A.flag[m.flag.reason], score(m.flag.score))} · {A.reports(m.reports)}</dd>
          </div>
        </dl>

        <section className={s.player} aria-label={A.drawerPlayer}>
          <h3 className={cx("t-caption", sh.secondary, sh.title)}>{A.drawerPlayer}</h3>
          <div className={s.playerRow}>
            <Avatar name={m.user.name} size={40} />
            <div className={s.playerText}>
              <span className="t-body-strong">{m.user.name}</span>
              <span className={cx("t-caption", sh.secondary)}>{A.userLine(m.user.posts, m.user.removed, m.user.strikes)} · {A.joined(day(m.user.joined))}</span>
            </div>
            {knownPerson(m.user.id) && <Button variant="ghost" size="s" className={sh.tap} onClick={onPerson}>{C.open}</Button>}
          </div>
        </section>

        {m.decision ? (
          <div className={s.decided}>
            <ActivityLine what={m.decision.outcome} decision={m.decision} />
            {m.decision.reason && <p className={cx("t-body", sh.line)}>{m.decision.reason}</p>}
          </div>
        ) : (
          <div className={s.actions}>
            <Button variant="go" size="m" loading={pending} onClick={onApprove} aria-keyshortcuts="a">{A.actions.approve}<Kbd className={sh.confirmKey}>a</Kbd></Button>
            <Button variant="danger" size="m" onClick={onDelete} aria-keyshortcuts="r">{A.actions.delete}<Kbd className={sh.confirmKey}>r</Kbd></Button>
            <Button variant="ghost" size="m" onClick={onBan} aria-keyshortcuts="e">{A.actions.ban}<Kbd>e</Kbd></Button>
          </div>
        )}
      </div>
    </Panel>
  );
}
