"use client";
// W11 Live Feed monitor: a calm list of the posts players tagged at the owner's arenas (newest first), the one
// highlighted post on the right as players see it first on the arena page, a drawer to look at a post in full, and a
// report with a reason. One highlight at a time: highlighting another swaps it, with Undo. A reported post can't stay
// highlighted. Videos show their poster only (low data: nothing plays by itself).
import { useState } from "react";
import { en } from "@arena/copy";
import { photoAttrs } from "@arena/ui-web/src/photo";
import { clock, when } from "@arena/format";
import { Avatar, Button, EmptyState, Icon, SideDrawer, Skeleton, cx } from "@arena/ui-web";
import { undoAction, useOwnerAction } from "../data";
import { arenaName, highlightPost, reportPost, useOwnerFeed, withdrawPostReport, type FeedPost } from "../data-community";
import { Menu, PageHead, Panel, QueryState, SectionHead } from "../shared";
import { useMerchantNow, useMerchantUi } from "../ui";
import { ReportDrawer } from "./CommunityReport";
import sh from "../shared.module.css";
import s from "./liveFeed.module.css";

const W = en.merchantWeb.feedDesk;
const R = en.merchantWeb.reportDesk;
const firstName = (p: FeedPost) => p.user.name.split(" ")[0] ?? p.user.name;
const posterOf = (p: FeedPost) => (p.media.kind === "video" ? p.media.poster ?? p.media.url : p.media.url);

export function LiveFeed() {
  const q = useOwnerFeed();
  return (
    <QueryState
      q={q}
      skeleton={<FeedSkeleton />}
      isEmpty={(d) => d.length === 0}
      empty={<div className={s.page}><PageHead title={W.title} /><Panel><EmptyState title={W.emptyTitle} body={W.emptyBody} /></Panel></div>}
    >
      {(posts) => <Monitor posts={posts} />}
    </QueryState>
  );
}

function Monitor({ posts }: { posts: FeedPost[] }) {
  const ui = useMerchantUi();
  const now = useMerchantNow();
  const [openId, setOpenId] = useState<string | null>(null);
  const [reporting, setReporting] = useState<string | null>(null);
  const fail = () => ui.showToast(en.merchantWeb.states.errorTitle, { tone: "error" });
  const highlight = useOwnerAction(highlightPost, (r, id) => {
    const p = posts.find((x) => x.id === id);
    ui.showToast(id && p ? W.nowHighlighted(firstName(p)) : W.removed, { undo: undoAction(highlightPost, r.previous) });
  }, fail);
  const report = useOwnerAction(reportPost, (r, id) => {
    ui.showToast(R.sent, { undo: undoAction(withdrawPostReport, id, r.wasHighlighted) });
    setReporting(null);
  }, fail);

  const scope = ui.arenaId && arenaName(ui.arenaId) ? ui.arenaId : null;
  const shown = posts.filter((p) => !scope || p.arenaId === scope);
  const pinned = posts.find((p) => p.highlighted) ?? null;
  const open = posts.find((p) => p.id === openId) ?? null;
  const reportingPost = posts.find((p) => p.id === reporting) ?? null;
  const at = (p: FeedPost) => W.at(when(p.at, new Date(now)), clock(p.at));
  const busy = (id: string | null) => highlight.isPending && highlight.variables?.[0] === id;
  const startReport = (id: string) => { setOpenId(null); setReporting(id); };

  return (
    <div className={s.page}>
      <PageHead title={W.title} line={W.line(shown.length)}>
        <Menu
          className={s.filterMenu}
          align="end"
          label={W.arena}
          named
          button={(o) => <><span className="t-label">{scope ? arenaName(scope) : W.allArenas}</span><Icon name="down" size={16} className={cx(s.chev, o && s.chevUp)} /></>}
          items={[
            { id: "all", label: W.allArenas, on: !scope, run: () => ui.setArenaId(null) },
            ...[...new Set(posts.map((p) => p.arenaId))].sort().map((id) => ({ id, label: arenaName(id), on: scope === id, run: () => ui.setArenaId(id) })),
          ]}
        />
      </PageHead>

      <div className={s.columns}>
        <section className={s.main} aria-label={W.posts}>
          {shown.length === 0 ? (
            <Panel><EmptyState title={W.emptyTitle} body={scope ? W.noneAt(arenaName(scope)) : W.emptyBody} action={W.allArenas} onAction={() => ui.setArenaId(null)} /></Panel>
          ) : (
            <Panel pad={false}>
              <ul className={s.list}>
                {shown.map((p) => (
                  <li key={p.id} className={s.post}>
                    <button type="button" className={s.thumb} onClick={() => setOpenId(p.id)} aria-label={W.open(p.user.name)}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixture photos */}
                      <img {...photoAttrs(posterOf(p), "112px")} alt={p.media.alt} width={112} height={140} loading="lazy" decoding="async" />
                      {p.media.kind === "video" && <VideoMark />}
                    </button>
                    <div className={s.body}>
                      <div className={s.who}>
                        <span className="t-body-strong">{p.user.name}</span>
                        <span className={cx("t-caption", sh.secondary)}>{arenaName(p.arenaId)} · {at(p)}</span>
                      </div>
                      <p className={cx("t-body", s.caption)}>{p.caption}</p>
                      <PostStatus p={p} />
                    </div>
                    <div className={s.actions}>
                      {!p.highlighted && !p.report && (
                        <Button variant="ghost" size="s" className={s.tap} loading={busy(p.id)} aria-label={W.highlightThis(p.user.name)} onClick={() => highlight.mutate([p.id])}>{W.highlight}</Button>
                      )}
                      <Menu
                        className={s.more}
                        align="end"
                        label={W.more(p.user.name)}
                        button={() => <Icon name="more" size={20} />}
                        items={[
                          { id: "open", label: W.post(firstName(p)), icon: "gallery", run: () => setOpenId(p.id) },
                          ...(p.highlighted ? [{ id: "unpin", label: W.unhighlight, icon: "close" as const, run: () => highlight.mutate([null]) }] : []),
                          ...(p.report ? [] : [{ id: "report", label: W.report, icon: "alert" as const, run: () => startReport(p.id) }]),
                        ]}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </section>

        <aside className={s.aside} aria-label={W.highlighted}>
          <Panel className={s.pinned}>
            <div className={s.pinnedHead}>
              <SectionHead title={W.highlighted} />
              <p className={cx("t-caption", sh.secondary)}>{W.highlightNote}</p>
            </div>
            {pinned ? (
              <article key={pinned.id} className={s.pin}>
                <button type="button" className={s.pinMedia} onClick={() => setOpenId(pinned.id)} aria-label={W.open(pinned.user.name)}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixture photos */}
                  <img {...photoAttrs(posterOf(pinned), "(min-width: 1024px) 33vw, 100vw")} alt={pinned.media.alt} loading="lazy" decoding="async" />
                  {pinned.media.kind === "video" && <VideoMark />}
                </button>
                <div className={s.pinWho}>
                  <Avatar name={pinned.user.name} src={pinned.user.avatarUrl} size={32} />
                  <div className={s.who}>
                    <span className="t-body-strong">{pinned.user.name}</span>
                    <span className={cx("t-caption", sh.secondary)}>{arenaName(pinned.arenaId)} · {at(pinned)}</span>
                  </div>
                </div>
                <p className={cx("t-body", s.pinCaption)}>{pinned.caption}</p>
                <div className={s.pinFoot}>
                  <span className={cx("t-caption tnum", sh.secondary, s.pinLikes)}>{W.likes(pinned.likes)}</span>
                  <Button variant="ghost" size="s" className={s.tap} loading={busy(null)} onClick={() => highlight.mutate([null])}>{W.unhighlight}</Button>
                </div>
              </article>
            ) : (
              <div className={s.noPin}>
                <Icon name="gallery" size={24} className={sh.secondary} />
                <p className="t-body-strong">{W.noHighlightTitle}</p>
                <p className={cx("t-caption", sh.secondary)}>{W.noHighlightBody}</p>
              </div>
            )}
          </Panel>
        </aside>
      </div>

      <SideDrawer
        open={!!open}
        onClose={() => setOpenId(null)}
        title={open ? W.post(open.user.name) : ""}
        closeLabel={en.merchantWeb.common.close}
        footer={open ? (
          <>
            {!open.report && <Button variant="ghost" size="m" icon="alert" onClick={() => startReport(open.id)}>{W.report}</Button>}
            {open.highlighted
              ? <Button variant="secondary" size="m" loading={busy(null)} onClick={() => highlight.mutate([null])}>{W.unhighlight}</Button>
              : <Button variant="go" size="m" id="drawer-highlight" loading={busy(open.id)} disabled={!!open.report} reason={open.report ? W.cantHighlight : undefined} onClick={() => highlight.mutate([open.id])}>{W.highlight}</Button>}
          </>
        ) : undefined}
      >
        {open && (
          <div className={s.detail}>
            <div className={s.detailMedia}>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export, fixture photos */}
              <img src={posterOf(open)} alt={open.media.alt} />
              {open.media.kind === "video" && <VideoMark />}
            </div>
            <div className={s.pinWho}>
              <Avatar name={open.user.name} src={open.user.avatarUrl} size={40} />
              <div className={s.who}>
                <span className="t-body-strong">{open.user.name}</span>
                <span className={cx("t-caption", sh.secondary)}>{arenaName(open.arenaId)} · {at(open)}</span>
              </div>
            </div>
            <p className="t-body">{open.caption}</p>
            <PostStatus p={open} />
          </div>
        )}
      </SideDrawer>

      <ReportDrawer
        open={!!reportingPost}
        title={W.reportTitle}
        reasons={W.reasons}
        lines={reportingPost?.highlighted ? [W.reportStays, W.reportUnpins] : [W.reportStays]}
        pending={report.isPending}
        onClose={() => setReporting(null)}
        onSend={(reason, note) => reporting && report.mutate([reporting, { reason, note: note || undefined }])}
      />
    </div>
  );
}

/** Likes, then the post's state as symbol + label: highlighted, reported, or waiting to sync. */
function PostStatus({ p }: { p: FeedPost }) {
  return (
    <div className={cx("t-caption", s.status)}>
      <span className={cx("tnum", sh.secondary)}>{W.likes(p.likes)}</span>
      {p.highlighted && <span className={s.flagOn}><Icon name="check" size={16} />{W.highlighted}</span>}
      {p.report && <span className={s.flag}><Icon name="alert" size={16} />{R.reported}</span>}
      {p.queued && <span className={s.flag}><Icon name="clock" size={16} />{en.merchantWeb.states.queued}</span>}
    </div>
  );
}

function VideoMark() {
  return (
    <span className={cx("t-caption", s.videoMark)}>
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
      {W.video}
    </span>
  );
}

function FeedSkeleton() {
  return (
    <div className={s.page}>
      <div className={sh.skeleton}><Skeleton width={160} height={30} /><Skeleton width={260} height={20} /></div>
      <div className={s.columns}>
        <Panel>
          <div className={s.skelList}>
            {[0, 1, 2].map((i) => (
              <div key={i} className={s.skelRow}>
                <Skeleton width={112} height={140} radius="var(--radius-md)" />
                <div className={s.skelText}><Skeleton width={180} height={20} /><Skeleton height={20} /><Skeleton width="60%" height={20} /></div>
              </div>
            ))}
          </div>
        </Panel>
        <Skeleton height={560} radius="var(--radius-lg)" />
      </div>
    </div>
  );
}
