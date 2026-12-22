"use client";
// W10 Reviews & feedback: the review list on the left (filters: needs reply, with photo, rating, arena, and what players
// mention), each with an inline reply and a report; the rating summary on the right (the average, the spread from 5 to 1
// star, each arena, the tags mentioned most). The arena filter is the top bar's arena, so the whole dashboard agrees.
// The "mentioned" chips are the hook for the later sentiment flags (docs/00: design the hook, don't build the AI).
import { useState, type KeyboardEvent } from "react";
import { en } from "@arena/copy";
import { rating as fmtRating, when } from "@arena/format";
import type { ReviewTag } from "@arena/mocks";
import { Avatar, Button, Chip, EmptyState, Icon, RatingStars, SegmentedControl, Skeleton, cx } from "@arena/ui-web";
import { undoAction, useOwnerAction } from "../data";
import { replyToReview, reportReview, useReviews, type CommunityReview, type RatingSummary, type ReviewsData, type Stars } from "../data-community";
import { Menu, PageHead, Panel, QueryState, liftClass } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import { ReportDrawer, TextArea } from "./CommunityReport";
import sh from "../shared.module.css";
import s from "./reviews.module.css";

const W = en.merchantWeb.reviewsDesk;
const R = en.merchantWeb.reportDesk;
const MAX = 500;
const STARS: Stars[] = [5, 4, 3, 2, 1];
type Show = "all" | "needs";
interface Filters { show: Show; photo: boolean; rating: Stars | null; tag: ReviewTag | null }
const NONE: Filters = { show: "all", photo: false, rating: null, tag: null };

export function Reviews() {
  const q = useReviews();
  return (
    <QueryState
      q={q}
      skeleton={<ReviewsSkeleton />}
      isEmpty={(d) => d.reviews.length === 0}
      empty={<div className={s.page}><PageHead title={W.title} /><Panel><EmptyState title={W.emptyTitle} body={W.emptyBody} /></Panel></div>}
    >
      {(data) => <Desk data={data} />}
    </QueryState>
  );
}

function Desk({ data }: { data: ReviewsData }) {
  const ui = useMerchantUi();
  const now = useMerchantNow();
  const [f, setF] = useState<Filters>(NONE);
  const [open, setOpen] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  // Replied while "Needs reply" is on: they stay in view (with the reply under them) until the filter changes.
  const [kept, setKept] = useState<ReadonlySet<string>>(new Set());
  const [reporting, setReporting] = useState<string | null>(null);

  const reply = useOwnerAction(replyToReview, (r, id) => {
    ui.showToast(r.previous ? W.updated : W.posted, { undo: undoAction(replyToReview, id, r.previous) });
    setOpen(null);
    setDrafts((d) => { const n = { ...d }; delete n[id]; return n; });
    setKept((k) => new Set(k).add(id));
  }, () => ui.showToast(W.failed, { tone: "error" }));
  const report = useOwnerAction(reportReview, (_r, id) => {
    ui.showToast(R.sent, { undo: undoAction(reportReview, id, null) });
    setReporting(null);
  }, () => ui.showToast(en.merchantWeb.states.errorTitle, { tone: "error" }));

  const scope = ui.arenaId && data.summary[ui.arenaId] ? ui.arenaId : "all";
  const sum = data.summary[scope]!;
  const set = (next: Partial<Filters>) => { setF((x) => ({ ...x, ...next })); if (next.show !== undefined) setKept(new Set()); };
  const dirty = f.show !== "all" || f.photo || f.rating !== null || f.tag !== null || scope !== "all";
  const clear = () => { setF(NONE); setKept(new Set()); ui.setArenaId(null); };
  const list = data.reviews.filter((r) =>
    (scope === "all" || r.arenaId === scope) &&
    (f.show === "all" || !r.reply || kept.has(r.id)) &&
    (!f.photo || !!r.photo) &&
    (f.rating === null || r.rating === f.rating) &&
    (f.tag === null || r.tags.includes(f.tag)),
  );
  const arenaOf = (id: string) => data.arenas.find((a) => a.id === id)?.name ?? "";
  const reportingReview = data.reviews.find((r) => r.id === reporting);

  return (
    <div className={s.page}>
      <PageHead title={W.title} line={sum.waiting ? W.waiting(sum.waiting) : W.caughtUpBody} />
      <div className={s.columns}>
        <section className={s.main} aria-label={W.title}>
          <div className={s.filters} role="group" aria-label={W.show}>
            <SegmentedControl
              label={W.show}
              value={f.show}
              onChange={(v) => set({ show: v })}
              options={[{ value: "all", label: W.all }, { value: "needs", label: W.needsReply }]}
            />
            <Chip className={s.tap} selected={f.photo} icon="camera" onClick={() => set({ photo: !f.photo })}>{W.photo}</Chip>
            <Menu
              className={s.filterMenu}
              label={W.rating}
              named
              button={(o) => <><span className="t-label">{f.rating ? W.stars(f.rating) : W.anyRating}</span><Icon name="down" size={16} className={cx(s.chev, o && s.chevUp)} /></>}
              items={[
                { id: "any", label: W.anyRating, on: f.rating === null, run: () => set({ rating: null }) },
                ...STARS.map((n) => ({ id: `r${n}`, label: W.stars(n), on: f.rating === n, run: () => set({ rating: n }) })),
              ]}
            />
            <Menu
              className={s.filterMenu}
              label={W.arena}
              named
              button={(o) => <><span className="t-label">{scope === "all" ? W.allArenas : arenaOf(scope)}</span><Icon name="down" size={16} className={cx(s.chev, o && s.chevUp)} /></>}
              items={[
                { id: "all", label: W.allArenas, on: scope === "all", run: () => ui.setArenaId(null) },
                ...data.arenas.map((a) => ({ id: a.id, label: a.name, on: scope === a.id, run: () => ui.setArenaId(a.id) })),
              ]}
            />
            {f.tag && (
              <Chip className={s.tap} selected onClick={() => set({ tag: null })} aria-label={`${W.about(W.tags[f.tag])}. ${W.clear}`}>
                <span className={s.chipInner}>{W.about(W.tags[f.tag])}<Icon name="close" size={16} /></span>
              </Chip>
            )}
            {dirty && list.length > 0 && <Button variant="ghost" size="s" className={s.tap} onClick={clear}>{W.clear}</Button>}
          </div>

          {list.length === 0 ? (
            <Panel>
              {f.show === "needs" && !f.photo && f.rating === null && f.tag === null
                ? <EmptyState title={W.caughtUpTitle} body={W.caughtUpBody} action={W.all} onAction={() => set({ show: "all" })} />
                : <EmptyState title={W.noMatchTitle} body={W.noMatchBody} action={W.clear} onAction={clear} />}
            </Panel>
          ) : (
            <Panel pad={false}>
              <ul className={s.list}>
                {list.map((r) => (
                  <ReviewRow
                    key={r.id}
                    r={r}
                    now={now}
                    arena={arenaOf(r.arenaId)}
                    open={open === r.id}
                    draft={drafts[r.id] ?? r.reply?.text ?? ""}
                    pending={reply.isPending && reply.variables?.[0] === r.id}
                    onOpen={() => setOpen(r.id)}
                    onClose={() => setOpen(null)}
                    onDraft={(t) => setDrafts((d) => ({ ...d, [r.id]: t }))}
                    onPost={(t) => reply.mutate([r.id, t])}
                    onReport={() => setReporting(r.id)}
                  />
                ))}
              </ul>
            </Panel>
          )}
        </section>

        <aside className={s.aside} aria-label={W.summary}>
          <Summary
            sum={sum}
            arenas={data.arenas.map((a) => ({ ...a, sum: data.summary[a.id]! }))}
            scope={scope}
            rating={f.rating}
            tag={f.tag}
            onRating={(n) => set({ rating: f.rating === n ? null : n })}
            onArena={(id) => ui.setArenaId(scope === id ? null : id)}
            onTag={(t) => set({ tag: f.tag === t ? null : t })}
          />
        </aside>
      </div>

      <ReportDrawer
        open={!!reportingReview}
        title={W.reportTitle}
        reasons={W.reasons}
        lines={[W.reportStays]}
        pending={report.isPending}
        onClose={() => setReporting(null)}
        onSend={(reason, note) => reporting && report.mutate([reporting, { reason, note: note || undefined }])}
      />
    </div>
  );
}

function ReviewRow({ r, now, arena, open, draft, pending, onOpen, onClose, onDraft, onPost, onReport }: {
  r: CommunityReview; now: number; arena: string; open: boolean; draft: string; pending: boolean;
  onOpen: () => void; onClose: () => void; onDraft: (t: string) => void; onPost: (t: string) => void; onReport: () => void;
}) {
  const first = r.player.name.split(" ")[0] ?? r.player.name;
  const editing = !!r.reply;
  const ready = draft.trim().length > 0 && draft.trim() !== r.reply?.text;
  const keys = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape") { e.preventDefault(); onClose(); }
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && ready) { e.preventDefault(); onPost(draft); }
  };
  return (
    <li className={s.review}>
      <div className={s.head}>
        <Avatar name={r.player.name} src={r.player.avatarUrl} size={40} />
        <div className={s.who}>
          <span className="t-body-strong">{r.player.name}</span>
          <span className={cx("t-caption", sh.secondary)}>{arena} · {when(r.at, new Date(now))}</span>
        </div>
        <span className={s.stars}><RatingStars value={r.rating} size={16} label={W.rated(String(r.rating))} /></span>
        {!r.report && (
          <Menu className={s.more} align="end" label={W.more(r.player.name)} button={() => <Icon name="more" size={20} />} items={[{ id: "report", label: W.report, icon: "alert", run: onReport }]} />
        )}
      </div>
      <p className={cx("t-body", s.text)}>{r.text}</p>
      {r.photo && (
        // eslint-disable-next-line @next/next/no-img-element -- static export, fixture photos
        <img className={s.photo} src={r.photo.url} alt={r.photo.alt} width={240} height={180} loading="lazy" decoding="async" />
      )}
      {r.report && <span className={cx("t-caption", s.flag)}><Icon name="alert" size={16} />{R.reported}</span>}

      {open ? (
        <div className={s.composer}>
          <TextArea
            label={editing ? W.editReply(first) : W.replyTo(first)}
            placeholder={W.replyPlaceholder}
            rows={3}
            maxLength={MAX}
            value={draft}
            onChange={(e) => onDraft(e.target.value)}
            onKeyDown={keys}
            note={W.replyNote}
            count={W.left(MAX - draft.length)}
            autoFocusEnd
          />
          <div className={s.composerActions}>
            <Button variant="ghost" size="s" className={s.tap} onClick={onClose}>{en.merchantWeb.common.cancel}</Button>
            <Button variant="go" size="s" className={s.tap} id={`post-${r.id}`} loading={pending} disabled={!ready} reason={draft.trim() ? undefined : W.writeFirst} onClick={() => onPost(draft)}>{editing ? W.save : W.post}</Button>
          </div>
        </div>
      ) : r.reply ? (
        <div className={s.reply}>
          <div className={s.replyHead}>
            <span className={cx("t-label", sh.secondary)}>{W.yourReply} · {when(r.reply.at, new Date(now))}</span>
            <Button variant="ghost" size="s" className={s.tap} aria-label={W.editReply(first)} onClick={onOpen}>{W.edit}</Button>
          </div>
          <p className="t-body">{r.reply.text}</p>
          {r.replyQueued && <span className={cx("t-caption", s.flag)}><Icon name="clock" size={16} />{en.merchantWeb.states.queued}</span>}
        </div>
      ) : (
        <div className={s.actions}>
          <Button variant="secondary" size="s" icon="chat" className={s.tap} aria-label={W.replyTo(r.player.name)} onClick={onOpen}>{W.reply}</Button>
        </div>
      )}
    </li>
  );
}

function Summary({ sum, arenas, scope, rating, tag, onRating, onArena, onTag }: {
  sum: RatingSummary; arenas: { id: string; name: string; sum: RatingSummary }[]; scope: string; rating: Stars | null; tag: ReviewTag | null;
  onRating: (n: Stars) => void; onArena: (id: string) => void; onTag: (t: ReviewTag) => void;
}) {
  const most = Math.max(1, ...STARS.map((n) => sum.distribution[n]));
  return (
    <Panel className={s.summary}>
      <div className={s.overview}>
        <div className={s.score}>
          <span className="t-score-m">{sum.count ? fmtRating(sum.average) : "–"}</span>
          <div className={s.scoreText}>
            <RatingStars value={sum.average} size={20} label={W.rated(fmtRating(sum.average))} />
            <span className={cx("t-caption", sh.secondary)}>{sum.count ? `${W.outOf} · ${W.count(sum.count)}` : W.unrated}</span>
          </div>
        </div>

        <ul className={s.dist} aria-label={W.rating}>
          {STARS.map((n) => (
            <li key={n}>
              <button type="button" className={cx(s.distRow, rating === n && s.distOn)} aria-pressed={rating === n} aria-label={W.starRow(n, sum.distribution[n])} onClick={() => onRating(n)} disabled={!sum.distribution[n] && rating !== n}>
                <span className={cx("t-label tnum", s.distStar)}>{n}<Icon name="star" size={16} /></span>
                <span className={s.bar} aria-hidden="true"><span className={s.barOn} style={{ transform: `scaleX(${sum.distribution[n] / most})` }} /></span>
                <span className={cx("t-caption tnum", sh.secondary, s.distCount)}>{sum.distribution[n]}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className={s.detail}>
        <div className={s.group}>
          <h2 className={cx("t-label", sh.secondary)}>{W.byArena}</h2>
          <ul className={s.arenas}>
            {arenas.map((a) => (
              <li key={a.id}>
                <button type="button" className={cx(s.arenaRow, scope === a.id && s.arenaOn)} aria-pressed={scope === a.id} onClick={() => onArena(a.id)}>
                  <span className="t-body">{a.name}</span>
                  <span className={cx("t-caption tnum", sh.secondary, s.arenaMeta)}>
                    {a.sum.count ? <><Icon name="star" size={16} />{fmtRating(a.sum.average)} · {W.count(a.sum.count)}</> : W.unrated}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {sum.mentions.length > 0 && (
          <div className={s.group}>
            <h2 className={cx("t-label", sh.secondary)}>{W.mentioned}</h2>
            <div className={cx(s.mentions, liftClass)}>
              {sum.mentions.slice(0, 4).map((m) => (
                <Chip key={m.tag} className={s.tap} selected={tag === m.tag} count={m.count} aria-label={W.mention(W.tags[m.tag], m.count)} onClick={() => onTag(m.tag)}>{W.tags[m.tag]}</Chip>
              ))}
            </div>
          </div>
        )}
      </div>
    </Panel>
  );
}

function ReviewsSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={220} height={20} /></div>
      <div className={s.columns}>
        <div className={s.main}>
          <Skeleton width={420} height={44} radius="var(--radius-pill)" />
          <Panel>
            <div className={s.skelList}>
              {[0, 1, 2].map((i) => (
                <div key={i} className={s.skelRow}>
                  <div className={s.skelHead}><Skeleton width={40} height={40} radius="var(--radius-pill)" /><Skeleton width={180} height={20} /></div>
                  <Skeleton height={20} /><Skeleton width="70%" height={20} />
                </div>
              ))}
            </div>
          </Panel>
        </div>
        <Skeleton height={420} radius="var(--radius-lg)" />
      </div>
    </div>
  );
}
