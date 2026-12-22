"use client";
// W12 Blocked players: who can't book the owner's arenas, why, since when and who blocked them; Unblock with Undo. Block a
// player from a drawer: search the players who booked in the last 60 days, pick one, give a reason, read in plain words
// what blocking does, then confirm (the one red button). Players blocked from a booking's drawer show here too.
import { useEffect, useId, useMemo, useState } from "react";
import { en } from "@arena/copy";
import { day, phone } from "@arena/format";
import { showcase } from "@arena/mocks";
import { Avatar, Button, Chip, DataTable, EmptyState, Icon, Input, SideDrawer, Skeleton, cx, type Column } from "@arena/ui-web";
import { undoAction, useOwner, useOwnerAction } from "../data";
import { blockPastPlayer, restoreBlock, unblockPlayer, useBlockedPlayers, usePastPlayers, type BlockedEntry, type PastPlayer } from "../data-community";
import { PageHead, Panel, QueryState, liftClass } from "../shared";
import { useMerchantUi } from "../ui";
import { TextArea } from "./CommunityReport";
import sh from "../shared.module.css";
import s from "./blocked.module.css";

const W = en.merchantWeb.blockedDesk;
const first = (name: string) => name.split(" ")[0] ?? name;
const digitsOf = (x: string) => x.replace(/\D/g, "");

export function Blocked() {
  const ui = useMerchantUi();
  const owner = useOwner();
  const q = useBlockedPlayers();
  const [adding, setAdding] = useState(false);
  // Each opening starts a clean form; closing keeps the drawer mounted so it slides out.
  const [session, setSession] = useState(0);
  const by = owner.data ? first(owner.data.name) : "";
  const fail = () => ui.showToast(en.merchantWeb.states.errorTitle, { tone: "error" });
  const unblock = useOwnerAction(unblockPlayer, (r, id) => {
    const row = q.data?.find((b) => b.id === id) ?? r;
    ui.showToast(W.unblocked(row.name), { undo: undoAction(restoreBlock, row) });
  }, fail);
  const block = useOwnerAction(blockPastPlayer, (entry) => {
    ui.showToast(W.blocked(entry.name), { undo: undoAction(unblockPlayer, entry.id) });
    setAdding(false);
  }, fail);
  const start = () => { setSession((n) => n + 1); setAdding(true); };
  const head = (n?: number) => (
    <PageHead title={W.title} line={n ? W.line(n) : undefined}>
      <Button variant="secondary" size="m" icon="plus" onClick={start}>{W.block}</Button>
    </PageHead>
  );

  const cols: Column<BlockedEntry>[] = [
    {
      key: "player", label: W.cols.player, sort: (a, b) => a.name.localeCompare(b.name),
      render: (b) => (
        <span className={s.player}>
          <Avatar name={b.name} size={40} />
          <span className={s.playerText}>
            <span className="t-body-strong">{b.name}</span>
            <span className={cx("t-caption tnum", sh.secondary)}>{phone(b.phone)}</span>
          </span>
        </span>
      ),
    },
    { key: "reason", label: W.cols.reason, render: (b) => (b.reason ? <span className={s.reason}>{b.reason}</span> : <span className={sh.secondary}>{W.fromBooking}</span>) },
    {
      key: "since", label: W.cols.since, width: "160px", sort: (a, b) => a.at.localeCompare(b.at),
      render: (b) => (
        <span className={s.since}>
          <span className="tnum">{day(b.at)}</span>
          {b.queued && <span className={cx("t-caption", s.flag)}><Icon name="clock" size={16} />{en.merchantWeb.states.queued}</span>}
        </span>
      ),
    },
    { key: "by", label: W.cols.by, width: "120px", render: (b) => b.by },
  ];

  return (
    <>
      <QueryState
        q={q}
        skeleton={<BlockedSkeleton />}
        isEmpty={(d) => d.length === 0}
        empty={<div className={s.page}>{head()}<Panel><EmptyState title={W.emptyTitle} body={W.emptyBody} action={W.block} onAction={start} /></Panel></div>}
      >
        {(rows) => (
          <div className={s.page}>
            {head(rows.length)}
            <ul className={s.narrow} aria-label={W.title}>
              {rows.map((b) => (
                <li key={b.id} className={s.card}>
                  <span className={s.player}>
                    <Avatar name={b.name} size={40} />
                    <span className={s.playerText}>
                      <span className="t-body-strong">{b.name}</span>
                      <span className={cx("t-caption tnum", sh.secondary)}>{phone(b.phone)}</span>
                    </span>
                  </span>
                  <span className={cx("t-body", !b.reason && sh.secondary)}>{b.reason || W.fromBooking}</span>
                  <span className={s.cardFoot}>
                    <span className={cx("t-caption", sh.secondary)}>{day(b.at)} · {b.by}</span>
                    <Button variant="ghost" size="s" className={s.tap} aria-label={W.unblockThis(b.name)} loading={unblock.isPending && unblock.variables?.[0] === b.id} onClick={() => unblock.mutate([b.id])}>{W.unblock}</Button>
                  </span>
                </li>
              ))}
            </ul>
            <div className={s.wide}>
            <DataTable
              label={W.title}
              columns={cols}
              rows={rows}
              getId={(b) => b.id}
              getName={(b) => b.name}
              actions={(b) => (
                <Button variant="ghost" size="s" className={s.tap} aria-label={W.unblockThis(b.name)} loading={unblock.isPending && unblock.variables?.[0] === b.id} onClick={() => unblock.mutate([b.id])}>
                  {W.unblock}
                </Button>
              )}
            />
            </div>
          </div>
        )}
      </QueryState>
      <BlockDrawer key={session} open={adding} pending={block.isPending} onClose={() => setAdding(false)} onBlock={(p, reason) => block.mutate([p, reason, by])} />
    </>
  );
}

function BlockDrawer({ open, pending, onClose, onBlock }: { open: boolean; pending: boolean; onClose: () => void; onBlock: (p: PastPlayer, reason: string) => void }) {
  const players = usePastPlayers(open);
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<PastPlayer | null>(null);
  const [reason, setReason] = useState("");
  const results = useMemo(() => {
    const all = players.data ?? [];
    const t = query.trim().toLowerCase();
    if (!t) return all.slice(0, 6);
    const d = digitsOf(t);
    const local = d.startsWith("0") ? `234${d.slice(1)}` : d;
    return all.filter((p) => p.name.toLowerCase().includes(t) || (d.length >= 3 && digitsOf(p.phone).includes(local))).slice(0, 8);
  }, [players.data, query]);
  const ready = !!picked && reason.trim().length > 0;
  const send = () => { if (picked && ready) onBlock(picked, reason); };
  // The drawer focuses its panel when it opens; the search field takes focus straight after, so typing just works.
  const searchId = useId();
  useEffect(() => {
    if (!open || picked) return;
    const f = requestAnimationFrame(() => document.getElementById(searchId)?.focus());
    return () => cancelAnimationFrame(f);
  }, [open, picked, searchId]);
  const last = (iso: string) => (day(iso) === day(showcase.NOW.toISOString()) ? W.today : day(iso));

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={W.block}
      closeLabel={en.merchantWeb.common.close}
      footer={open ? (
        <Button variant="danger" size="m" id="confirm-block" loading={pending} disabled={!ready} reason={!picked ? W.needPlayer : !reason.trim() ? W.needReason : undefined} onClick={send}>
          {picked ? W.confirm(first(picked.name)) : W.block}
        </Button>
      ) : undefined}
    >
      {open && (
        <div className={cx(s.drawer, liftClass)}>
          {!picked ? (
            <>
              <Input
                label={W.search}
                type="search"
                placeholder={W.searchPlaceholder}
                helper={W.searchNote}
                value={query}
                id={searchId}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => { const p = results.find((x) => !x.blocked); if (e.key === "Enter" && p && query.trim()) { e.preventDefault(); setPicked(p); } }}
              />
              <section className={s.results} aria-live="polite">
                <h3 className={cx("t-label", sh.secondary)}>{query.trim() ? W.results(results.length) : W.recent}</h3>
                {players.isPending ? (
                  <div className={s.resultSkeleton} aria-busy="true">{[0, 1, 2].map((i) => <Skeleton key={i} height={64} radius="var(--radius-md)" />)}</div>
                ) : players.isError ? (
                  <EmptyState title={en.merchantWeb.states.errorTitle} action={en.merchantWeb.states.retry} onAction={() => void players.refetch()} />
                ) : results.length === 0 ? (
                  <p className={cx("t-body", sh.secondary)}>{W.noMatch}</p>
                ) : (
                  <ul className={s.resultList}>
                    {results.map((p) => (
                      <li key={p.id}>
                        <button type="button" className={s.result} disabled={p.blocked} aria-label={p.blocked ? `${p.name}. ${W.already}` : W.choose(p.name)} onClick={() => setPicked(p)}>
                          <Avatar name={p.name} size={40} />
                          <span className={s.resultText}>
                            <span className="t-body-strong">{p.name}</span>
                            <span className={cx("t-caption tnum", sh.secondary)}>{W.meta(phone(p.phone), W.games(p.games), last(p.lastAt))}</span>
                          </span>
                          {p.blocked
                            ? <span className={cx("t-caption", s.flag)}><Icon name="close" size={16} />{W.already}</span>
                            : <Icon name="chevron" size={20} className={sh.secondary} />}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          ) : (
            <>
              <div className={s.chosen}>
                <Avatar name={picked.name} size={56} />
                <span className={s.resultText}>
                  <span className="t-title-m">{picked.name}</span>
                  <span className={cx("t-caption tnum", sh.secondary)}>{W.meta(phone(picked.phone), W.games(picked.games), last(picked.lastAt))}</span>
                </span>
                <Button variant="ghost" size="s" className={s.tap} onClick={() => setPicked(null)}>{W.change}</Button>
              </div>

              <div className={s.reasonGroup}>
                <span className={cx("t-label", sh.secondary)} aria-hidden="true">{W.reason}</span>
                <div className={s.quick} role="group" aria-label={W.reason}>
                  {Object.values(W.quick).map((label) => (
                    <Chip key={label} className={s.tap} selected={reason === label} onClick={() => setReason(reason === label ? "" : label)}>{label}</Chip>
                  ))}
                </div>
                <TextArea
                  label={W.reason}
                  hideLabel
                  placeholder={W.reasonPlaceholder}
                  rows={2}
                  maxLength={200}
                  value={reason}
                  note={W.reasonNote}
                  onChange={(e) => setReason(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); } }}
                />
              </div>

              <section className={s.effect} aria-labelledby="block-effect">
                <h3 id="block-effect" className="t-body-strong">{W.effectTitle}</h3>
                <ul className={s.effects}>
                  {W.effects(first(picked.name)).map((line) => <li key={line} className="t-body">{line}</li>)}
                </ul>
              </section>
            </>
          )}
        </div>
      )}
    </SideDrawer>
  );
}

function BlockedSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={220} height={30} /><Skeleton width={280} height={20} /></div>
      <Skeleton height={72 * 4} radius="var(--radius-lg)" />
    </div>
  );
}
