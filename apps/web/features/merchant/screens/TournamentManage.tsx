"use client";
// W09 Manage tournament: the head (name, format · when · arena, status as symbol + label) and five sections in tabs:
// Teams (approve, remove, payments) · Fixtures and results (scores entered in place; the league table recomputes at once,
// with the player app's P W D L GD Pts and form) · Bracket (open a match to score it; shuffle the draw before kick-off) ·
// Announcements (push to every player) · Analytics (sign-ups over time, money in). Cancel tournament sits in the head as
// a quiet action; its drawer spells out the refunds and the recovery-from-payouts rule before a hold confirms it.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { clock, day, naira, phone } from "@arena/format";
import { Banner, Button, DataTable, EmptyState, HoldButton, Icon, IconButton, SideDrawer, Skeleton, StatusBadge, cx, type Column } from "@arena/ui-web";
import { errorCode, undoAction, useOwnerAction } from "../data";
import {
  approveTeam, cancelTournament, postAnnouncement, removeTeam, restoreScore, restoreTeam, saveScore, sendTeamLink, setDraw, shuffleDraw, useDeskTournament,
  tk, type DeskDetail, type DeskMatch, type DeskTeam, type Score, type WriteResult,
} from "../data-tournaments";
import { Menu, PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantUi } from "../ui";
import { BracketFull, BracketView, DeskStatusBadge, FixtureRow, ScoreEditor, StandingsTable, roundTitle, sideName } from "./TournamentParts";
import { dates, hrefFor } from "./Tournaments";
import sh from "../shared.module.css";
import s from "./tournamentManage.module.css";

const W = en.merchantWeb;
const D = W.tournamentDesk;
const M = D.manage;
type Tab = keyof typeof M.tabs;
const READ_ONLY = new Set(["cancelled", "draft", "pending", "rejected"]);
const onHash = (cb: () => void) => { window.addEventListener("hashchange", cb); return () => window.removeEventListener("hashchange", cb); };

export function TournamentManage({ id }: { id: string }) {
  const q = useDeskTournament(id);
  const router = useRouter();
  if (q.data === undefined && q.isError && errorCode(q.error) === "not_found") {
    return (
      <div className={s.page}>
        <BackLink />
        <Panel><EmptyState title={M.notFoundTitle} body={M.notFoundBody} action={M.seeAll} onAction={() => router.push("/m/tournaments")} /></Panel>
      </div>
    );
  }
  return (
    <QueryState q={q} skeleton={<TournamentManageSkeleton />}>
      {(t) => <Manage t={t} />}
    </QueryState>
  );
}

function BackLink() {
  return (
    <Link href="/m/tournaments" className={cx("t-label", s.back)}>
      <Icon name="back" size={16} />{M.back}
    </Link>
  );
}

/** Wraps a write so the owner hears about it: the message, or "saved here" when offline. */
function useToastFor() {
  const ui = useMerchantUi();
  return (r: WriteResult<unknown>, message: string, undo?: () => void) => ui.showToast(r.queued ? W.states.queued : message, { tone: r.queued ? "info" : "success", undo });
}

/** The tournament's public page in the phone app, which lives on this site under /phone. Built on click, never while rendering. */
const publicUrl = (id: string) => `${location.origin}/phone/tournaments/${id}`;
function useCopyLink() {
  const ui = useMerchantUi();
  return async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      ui.showToast(M.linkCopied);
    } catch {
      ui.showToast(url, { tone: "info" });
    }
  };
}
/** Share: the system share sheet where the browser has one, otherwise the link is copied. */
function useShare(t: DeskDetail) {
  const copyLink = useCopyLink();
  return async () => {
    const url = publicUrl(t.id);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: t.name, text: M.bracket.shareText(t.name), url });
        return;
      } catch (e) {
        if (e instanceof DOMException && e.name === "AbortError") return;
      }
    }
    await copyLink(url);
  };
}

function Manage({ t }: { t: DeskDetail }) {
  const router = useRouter();
  const tabs = useMemo<Tab[]>(() => (t.format === "league" ? ["teams", "fixtures", "announce", "analytics"] : ["teams", "fixtures", "bracket", "announce", "analytics"]), [t.format]);
  // The tab lives in the hash, so a reload or a shared link opens the same section.
  const hash = useSyncExternalStore(onHash, () => location.hash.slice(1), () => "") as Tab;
  const [picked, setPicked] = useState<Tab | null>(null);
  const tab: Tab = picked ?? (tabs.includes(hash) ? hash : "teams");
  const [cancelOpen, setCancelOpen] = useState(false);
  const bar = useRef<HTMLDivElement>(null);
  const pick = (k: Tab) => {
    setPicked(k);
    history.replaceState(null, "", `#${k}`);
  };
  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = tabs.indexOf(tab);
    const n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : null;
    if (n === null) return;
    e.preventDefault();
    const k = tabs[(n + tabs.length) % tabs.length]!;
    pick(k);
    bar.current?.querySelector<HTMLButtonElement>(`[data-tab="${k}"]`)?.focus();
  };
  const copyLink = useCopyLink();
  const copy = () => copyLink(publicUrl(t.id));
  const when = t.format === "knockout" && day(t.start) === day(t.end) ? `${day(t.start)} · ${clock(t.start)}` : dates(t);
  const canCancel = ["published", "live", "pending"].includes(t.status);
  const readOnly = READ_ONLY.has(t.status);
  const counts: Partial<Record<Tab, number>> = { teams: t.teams.length, announce: t.announcements.length };

  return (
    <div className={s.page}>
      <div className={s.headBlock}>
        <BackLink />
        <PageHead title={t.name} line={D.line(D.formats[t.format], when, t.arenaName)}>
          <DeskStatusBadge status={t.status} />
          {!["draft", "pending", "rejected", "cancelled"].includes(t.status) && <Button variant="ghost" size="m" icon="share" onClick={() => void copy()}>{M.copyLink}</Button>}
          {canCancel && (
            <Menu
              label={M.more}
              align="end"
              button={() => <Icon name="more" size={20} />}
              items={[{ id: "cancel", label: M.cancel, icon: "close", run: () => setCancelOpen(true) }]}
            />
          )}
        </PageHead>
      </div>

      {t.status === "pending" && <Banner tone="pending" action={D.getVerified} onAction={() => router.push("/m/badge")}>{M.pending}</Banner>}
      {t.status === "rejected" && <Banner tone="warning" action={M.fix} onAction={() => router.push(`/m/tournaments/new?draft=${t.id}`)}>{M.rejected(t.rejectReason ?? "")}</Banner>}
      {t.status === "draft" && <Banner tone="info" action={M.continueDraft} onAction={() => router.push(hrefFor(t))}>{M.draft}</Banner>}
      {t.status === "cancelled" && <Banner tone="info">{M.cancelled}</Banner>}
      {t.status === "finished" && t.winner && <Banner tone="info">{M.finished(t.winner)}</Banner>}

      <div ref={bar} className={s.tabs} role="tablist" aria-label={M.tabsLabel} onKeyDown={onTabKey}>
        {tabs.map((k) => (
          <button key={k} type="button" role="tab" id={`tab-${k}`} data-tab={k} aria-selected={tab === k} aria-controls={`panel-${k}`} tabIndex={tab === k ? 0 : -1} className={cx("t-label", s.tab, tab === k && s.tabOn)} onClick={() => pick(k)}>
            {M.tabs[k]}
            {counts[k] !== undefined && <span className={cx("t-caption", s.tabCount)}>{counts[k]}</span>}
          </button>
        ))}
      </div>

      <div key={tab} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} className={s.panel}>
        {tab === "teams" && <Teams t={t} readOnly={readOnly} />}
        {tab === "fixtures" && <Fixtures t={t} readOnly={readOnly} />}
        {tab === "bracket" && <BracketTab t={t} readOnly={readOnly} />}
        {tab === "announce" && <Announcements t={t} readOnly={readOnly} />}
        {tab === "analytics" && <Analytics t={t} />}
      </div>

      <CancelDrawer t={t} open={cancelOpen} onClose={() => setCancelOpen(false)} />
    </div>
  );
}

// ── Teams: who is in, who has paid, who is waiting for the owner
function Teams({ t, readOnly }: { t: DeskDetail; readOnly: boolean }) {
  const toast = useToastFor();
  const approve = useOwnerAction(approveTeam, (r, id, teamId, on) => { if (on !== false) toast(r, M.teams.approvedToast(r.value.name), undoAction(approveTeam, id, teamId, false)); });
  const remove = useOwnerAction(removeTeam, (r, id) => {
    const v = r.value;
    toast(r, v.refund.amount ? M.teams.removedRefund(v.team.name, naira(v.refund.amount)) : M.teams.removedToast(v.team.name), undoAction(restoreTeam, id, v.team, v.index, v.slot));
  });
  const link = useOwnerAction(sendTeamLink, (r) => toast(r, M.teams.linkSent(r.value.name)));
  const waiting = t.teams.filter((x) => !x.approved).length;
  const paid = t.teams.filter((x) => x.paid).length;
  const rows = [...t.teams].sort((a, b) => Number(a.approved) - Number(b.approved) || Number(a.paid) - Number(b.paid));
  if (t.teams.length === 0) {
    return <Panel><EmptyState title={M.teams.emptyTitle} body={M.teams.emptyBody} /></Panel>;
  }
  const columns: Column<DeskTeam>[] = [
    {
      key: "team", label: M.teams.team, sort: (a, b) => a.name.localeCompare(b.name),
      render: (x) => (
        <span className={s.teamCell}>
          <span className="t-body-strong">{x.name}</span>
          <span className={cx("t-caption", sh.secondary)}>{M.teams.captain(x.captain, phone(x.phone))}</span>
        </span>
      ),
    },
    {
      key: "payment", label: M.teams.payment, sort: (a, b) => Number(b.paid) - Number(a.paid),
      render: (x) => (x.paid ? <span className={cx("t-label", s.badge)}><Icon name="check" size={16} />{M.teams.paid}</span> : <span className={cx("t-label", s.badge, sh.secondary)}><Icon name="clock" size={16} />{M.teams.unpaid}</span>),
    },
    {
      key: "entry", label: M.teams.entry, sort: (a, b) => Number(b.approved) - Number(a.approved),
      // Approved is the quiet default (a tick, like Paid); only a team waiting for the owner carries a status colour.
      render: (x) => (x.approved ? <span className={cx("t-label", s.badge)}><Icon name="check" size={16} />{M.teams.approved}</span> : <StatusBadge status="ask">{M.teams.waiting}</StatusBadge>),
    },
  ];
  return (
    <div className={s.stack}>
      <p className={cx("t-body", sh.secondary, s.summary)}>{M.teams.summary(t.teams.length, t.teamsTotal, paid, readOnly ? 0 : waiting)}</p>
      <DataTable
        label={M.teams.label}
        columns={columns}
        rows={rows}
        getId={(x) => x.id}
        getName={(x) => x.name}
        actions={readOnly ? undefined : (x) => (
          <span className={s.rowActions}>
            {!x.approved && <Button variant="secondary" size="s" loading={approve.isPending && approve.variables?.[1] === x.id} onClick={() => approve.mutate([t.id, x.id, true])}>{M.teams.approve}</Button>}
            {!x.paid && <Button variant="ghost" size="s" loading={link.isPending && link.variables?.[1] === x.id} onClick={() => link.mutate([t.id, x.id])}>{M.teams.sendLink}</Button>}
            <IconButton icon="trash" label={M.teams.removeTeam(x.name)} tone="plain" onClick={() => remove.mutate([t.id, x.id])} />
          </span>
        )}
      />
    </div>
  );
}

// ── Fixtures and results: scores in place; a league's table sits beside them and recomputes on save
function Fixtures({ t, readOnly }: { t: DeskDetail; readOnly: boolean }) {
  const toast = useToastFor();
  const share = useShare(t);
  const [full, setFull] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [flash, setFlash] = useState<{ teams: string[]; n: number } | undefined>();
  const settled = useSettled();
  const [closing, setClosing] = useState<string | null>(null);
  // The editor stays open (saving) until the fixtures and the table have the new score, so the row never shows the old state.
  const save = useOwnerAction(saveScore, (r, id, matchId) => {
    setClosing(matchId);
    void settled(id).then(() => {
      setClosing(null);
      setEditing(null);
      setFlash({ teams: r.value.teams, n: Date.now() });
      toast(r, r.value.through ? M.fixtures.savedThrough(r.value.through) : M.fixtures.saved, undoAction(restoreScore, id, matchId, r.value.before));
    });
  });
  const playable = t.rounds.filter((r) => r.matches.length > 0);
  if (t.format === "groups" || playable.length === 0) {
    return <Panel><EmptyState title={M.fixtures.emptyTitle} body={M.fixtures.emptyBody} /></Panel>;
  }
  const list = (
    <Panel className={s.fixturesPanel}>
      {t.format === "knockout" && (
        <div className={s.toolbar}>
          <Button variant="ghost" size="s" icon="share" onClick={() => void share()}>{M.bracket.share}</Button>
          <Button variant="ghost" size="s" icon="open" onClick={() => setFull(true)}>{M.bracket.expandBracket}</Button>
        </div>
      )}
      <div className={s.rounds}>
        {playable.map((r) => (
          <section key={r.key} className={s.round} aria-label={roundTitle(r)}>
            <SectionHead title={roundTitle(r)} as="h3">
              <span className={cx("t-caption", sh.secondary)}>{day(r.matches[0]!.at)}</span>
            </SectionHead>
            <ul className={s.fixtureList}>
              {r.matches.map((m) => (
                <FixtureRow
                  key={m.id}
                  match={m}
                  readOnly={readOnly}
                  editing={editing === m.id}
                  onEdit={() => setEditing(m.id)}
                  onCancel={() => setEditing(null)}
                  saving={(save.isPending && save.variables?.[1] === m.id) || closing === m.id}
                  onSave={(score) => save.mutate([t.id, m.id, score])}
                />
              ))}
            </ul>
          </section>
        ))}
      </div>
      {t.format === "knockout" && <p className={cx("t-caption", sh.secondary, s.note)}>{M.fixtures.knockoutNote}</p>}
    </Panel>
  );
  if (t.format !== "league" || !t.standings) {
    return (
      <div className={s.narrow}>
        {list}
        <BracketFull open={full} onClose={() => setFull(false)} onShare={() => void share()} title={t.name} line={D.line(D.formats[t.format], dates(t), t.arenaName)} rounds={t.bracket} />
      </div>
    );
  }
  return (
    <div className={s.leagueSplit}>
      {list}
      <Panel className={s.tablePanel}>
        <SectionHead title={M.fixtures.table} as="h3">
          <Button variant="ghost" size="s" icon="share" onClick={() => void share()}>{M.bracket.share}</Button>
        </SectionHead>
        <StandingsTable rows={t.standings} flash={flash} label={M.fixtures.tableLabel} />
      </Panel>
    </div>
  );
}

/** Resolves once this tournament's detail has been read again after a write (joins the refetch already under way). */
function useSettled() {
  const qc = useQueryClient();
  return (id: string) => qc.refetchQueries({ queryKey: tk.one(id) }, { cancelRefetch: false });
}

// ── The bracket: open a match to score it; shuffle the draw until the first result
function BracketTab({ t, readOnly }: { t: DeskDetail; readOnly: boolean }) {
  const toast = useToastFor();
  const [open, setOpen] = useState<DeskMatch | null>(null);
  const settled = useSettled();
  const [closing, setClosing] = useState(false);
  const save = useOwnerAction(saveScore, (r, id, matchId) => {
    setClosing(true);
    void settled(id).then(() => {
      setClosing(false);
      setOpen(null);
      toast(r, r.value.through ? M.fixtures.savedThrough(r.value.through) : M.fixtures.saved, undoAction(restoreScore, id, matchId, r.value.before));
    });
  });
  const shuffle = useOwnerAction(shuffleDraw, (r, id) => toast(r, M.bracket.shuffled, undoAction(setDraw, id, r.value.before)));
  const share = useShare(t);
  const [full, setFull] = useState(false);
  return (
    <div className={s.stack}>
      {t.format === "groups" && t.groups && (
        <div className={s.groupGrid}>
          {t.groups.map((g) => (
            <Panel key={g.letter} className={s.groupPanel}>
              <span className="t-label">{D.group(g.letter)}</span>
              <p className={cx("t-caption", sh.secondary, s.note)}>{M.bracket.groupsNote}</p>
            </Panel>
          ))}
        </div>
      )}
      <Panel>
        <SectionHead title={M.bracket.label} as="h3">
          <span className={s.toolbar}>
            <Button variant="ghost" size="s" icon="share" onClick={() => void share()}>{M.bracket.share}</Button>
            <Button variant="ghost" size="s" icon="open" onClick={() => setFull(true)}>{M.bracket.expand}</Button>
            {t.canShuffle && !readOnly && t.teams.length > 1 && <Button variant="secondary" size="s" loading={shuffle.isPending} onClick={() => shuffle.mutate([t.id])}>{M.bracket.shuffle}</Button>}
          </span>
        </SectionHead>
        <div className={s.bracketBody}>
          <BracketView rounds={t.bracket} onOpen={readOnly ? undefined : setOpen} label={M.bracket.label} />
        </div>
        {t.teams.length < t.teamsTotal && t.format === "knockout" && <p className={cx("t-caption", sh.secondary, s.note)}>{M.bracket.note}</p>}
      </Panel>
      <BracketFull open={full} onClose={() => setFull(false)} onShare={() => void share()} title={t.name} line={D.line(D.formats[t.format], dates(t), t.arenaName)} rounds={t.bracket} />
      <SideDrawer open={!!open} onClose={() => setOpen(null)} title={open ? `${sideName(open.a)} · ${sideName(open.b)}` : M.bracket.scoreTitle} closeLabel={W.common.close}>
        {open && (
          <div className={s.drawerBody}>
            <span className={cx("t-label", sh.secondary)}>{roundTitle(t.bracket[open.round]!)} · {clock(open.at)}</span>
            <ScoreEditor key={open.id} match={open} stacked saving={save.isPending || closing} onCancel={() => setOpen(null)} onSave={(score: Score) => save.mutate([t.id, open.id, score])} />
          </div>
        )}
      </SideDrawer>
    </div>
  );
}

// ── Announcements: one message to every player on every team
const MAX = 280;
function Announcements({ t, readOnly }: { t: DeskDetail; readOnly: boolean }) {
  const toast = useToastFor();
  const [text, setText] = useState("");
  const post = useOwnerAction(postAnnouncement, (r) => { setText(""); toast(r, M.announce.posted(r.value.teams)); });
  const empty = text.trim().length === 0;
  return (
    <div className={s.split}>
      {!readOnly && (
        <Panel className={s.composer}>
          <SectionHead title={M.announce.title} as="h3" />
          <div className={s.textField}>
            <label htmlFor="an-text" className={cx("t-label", sh.secondary)}>{M.announce.label}</label>
            <textarea id="an-text" className={cx("t-body", s.textarea)} rows={4} maxLength={MAX} value={text} placeholder={M.announce.placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !empty) post.mutate([t.id, text]); }} />
            <span className={s.textMeta}>
              <span className={cx("t-caption", sh.secondary)}>{M.announce.reach(t.teams.length)}</span>
              <span className={cx("t-caption", sh.secondary, s.nowrap)}>{M.announce.count(text.length, MAX)}</span>
            </span>
          </div>
          <div className={s.composerFoot}>
            <Button variant="go" size="m" id="post-announcement" icon="notifications" loading={post.isPending} disabled={empty} reason={empty ? M.announce.needText : undefined} onClick={() => post.mutate([t.id, text])}>{M.announce.post}</Button>
          </div>
        </Panel>
      )}
      <Panel className={s.sentPanel}>
        <SectionHead title={M.announce.sent} as="h3" />
        {t.announcements.length === 0 ? (
          <p className={cx("t-body", sh.secondary, s.note)}>{M.announce.empty}</p>
        ) : (
          <ul className={s.sentList}>
            {t.announcements.map((a) => (
              <li key={a.id} className={s.sent}>
                <span className="t-body">{a.text}</span>
                <span className={cx("t-caption", sh.secondary)}>{day(a.at)} · {clock(a.at)}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}

// ── Analytics: teams in over time against the spots, and the money (all figures from the API)
function Analytics({ t }: { t: DeskDetail }) {
  const m = t.money;
  const reg = t.registrations;
  const top = Math.max(t.teamsTotal, ...reg, 1);
  const days = reg.length;
  const dayAt = (i: number) => new Date(Date.parse(`${t.registrationsFrom}T12:00:00+01:00`) + i * 864e5).toISOString();
  return (
    <div className={s.split}>
      <Panel className={s.chartPanel}>
        <SectionHead title={M.analytics.signups} as="h3">
          <span className={cx("t-label", sh.secondary)}>{M.analytics.spots(t.teams.length, t.teamsTotal)}</span>
        </SectionHead>
        {days === 0 ? (
          <p className={cx("t-body", sh.secondary, s.note)}>{M.analytics.none}</p>
        ) : (
          <figure className={s.chart} aria-label={M.analytics.chartLabel(t.teams.length, days)}>
            <div className={s.plot} role="img" aria-label={M.analytics.chartLabel(t.teams.length, days)}>
              <span className={s.capacity} style={{ bottom: `${(t.teamsTotal / top) * 100}%` }} aria-hidden="true">
                <span className={cx("t-caption", sh.secondary)} title={M.analytics.capacity}>{t.teamsTotal}</span>
              </span>
              {reg.map((n, i) => (
                <span key={i} className={s.barCol} title={`${day(dayAt(i))} · ${n}`}>
                  <span className={cx(s.bar, i === days - 1 && s.barNow)} style={{ transform: `scaleY(${n / top})`, animationDelay: `calc(${i} * var(--duration-feedback) / 4)` }} />
                  <span className={cx("t-caption", s.barValue, i === days - 1 ? s.barValueNow : sh.secondary)} style={{ bottom: `${(n / top) * 100}%` }} aria-hidden="true">{n}</span>
                </span>
              ))}
            </div>
            <figcaption className={s.axis}>
              <span className={cx("t-caption", sh.secondary)}>{day(dayAt(0))}</span>
              <span className={cx("t-caption", sh.secondary)}>{day(dayAt(days - 1))}</span>
            </figcaption>
          </figure>
        )}
      </Panel>
      <Panel className={s.moneyPanel}>
        <SectionHead title={M.analytics.money} as="h3" />
        <dl className={s.money}>
          <div className={s.moneyRow}><dt className="t-body">{M.analytics.feesIn}</dt><dd className="t-body">{naira(m.feesIn.amount)}</dd></div>
          <div className={s.moneyRow}><dt className={cx("t-body", sh.secondary)}>{M.analytics.arenaFee(m.rate)}</dt><dd className={cx("t-body", sh.secondary)}>−{naira(m.arenaFee.amount)}</dd></div>
          <div className={cx(s.moneyRow, s.moneyTotal)}><dt className="t-body-strong">{M.analytics.yours}</dt><dd className="t-title-m">{naira(m.yours.amount)}</dd></div>
        </dl>
        {m.unpaidTeams > 0 && <p className={cx("t-caption", sh.secondary, s.note)}>{M.analytics.waiting(m.unpaidTeams, naira(m.waiting.amount))}</p>}
        <p className={cx("t-caption", sh.secondary, s.note)}>{M.analytics.when}</p>
      </Panel>
    </div>
  );
}

// ── Cancel: the refunds in naira and the recovery rule, then a hold to confirm (never one click)
function CancelDrawer({ t, open, onClose }: { t: DeskDetail; open: boolean; onClose: () => void }) {
  const toast = useToastFor();
  const cancel = useOwnerAction(cancelTournament, (r) => { onClose(); toast(r, M.cancelDrawer.done); });
  const m = t.money;
  return (
    <SideDrawer open={open} onClose={onClose} title={M.cancelDrawer.title} closeLabel={W.common.close}>
      <div className={s.drawerBody}>
        <p className="t-body">{m.paidTeams ? M.cancelDrawer.body : M.cancelDrawer.nothing}</p>
        {m.paidTeams > 0 && (
          <dl className={s.money}>
            <div className={s.moneyRow}><dt className={cx("t-body", sh.secondary)}>{M.cancelDrawer.paidTeams}</dt><dd className="t-body">{m.paidTeams}</dd></div>
            <div className={cx(s.moneyRow, s.moneyTotal)}><dt className="t-body-strong">{M.cancelDrawer.refunds}</dt><dd className="t-title-m">{naira(m.refundAll.amount)}</dd></div>
          </dl>
        )}
        {m.paidTeams > 0 && <p className={cx("t-body", sh.secondary)}>{M.cancelDrawer.recovery}</p>}
        {cancel.isError && <Banner tone="warning" action={W.states.retry} onAction={() => cancel.mutate([t.id])}>{W.states.errorTitle}</Banner>}
        <div className={s.hold}>
          {open && <HoldButton key={String(open)} tone="danger" icon="close" label={M.cancelDrawer.hold} onComplete={() => cancel.mutate([t.id])} disabled={cancel.isPending} />}
        </div>
      </div>
    </SideDrawer>
  );
}

export function TournamentManageSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}>
        <Skeleton width={120} height={18} />
        <Skeleton width={260} height={30} />
        <Skeleton width={320} height={20} />
      </div>
      <Skeleton width={520} height={44} radius="var(--radius-md)" />
      <Skeleton height={420} radius="var(--radius-lg)" />
    </div>
  );
}
