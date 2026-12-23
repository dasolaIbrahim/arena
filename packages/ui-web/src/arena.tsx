"use client";
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import type { Arena } from "@arena/api";
import { MapPin, StatusSymbol } from "@arena/brand";
import { en, statusLine } from "@arena/copy";
export { statusLine };
import { arenaName, km, naira, rating } from "@arena/format";
import { cx } from "./cx";
import { photoAttrs } from "./photo";
import { spring } from "./spring";
import { Icon } from "./Icon";
import { Button, IconButton } from "./Button";
import { Skeleton } from "./controls";
import { StatusBadge } from "./feedback";
import s from "./arena.module.css";

/** The status words a card shows: "Live · 8 playing", "Full today", "Ask the venue", "Closed today". */

/** One stroke of court lines on the card's ground: an owner who hasn't uploaded photos yet. */
function NoPhoto() {
  return (
    <div className={s.noPhoto}>
      <svg viewBox="0 0 160 104" aria-hidden="true">
        <path d="M10 4h140a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6zM80 4v96M4 34h22v36H4M156 34h-22v36h22" />
        <circle cx="80" cy="52" r="14" />
      </svg>
      <span className={cx("t-caption", s.secondary)}>{en.arena.noPhotos}</span>
    </div>
  );
}

function Meta({ a }: { a: Arena }) {
  return (
    <span className={cx("t-caption", s.meta)}>
      {a.area}
      {a.distanceKm !== undefined && <> · {km(a.distanceKm)}</>}
      {" · "}
      <span className={s.nowrap}><span className={s.price}>{naira(a.priceFrom.amount)}</span>{en.arena.perHour}</span>
    </span>
  );
}

/**
 * The feed card (owner, 18 Dec: "each arena should be the full width of the screen like instagram home page"): one
 * photo, the name, one meta line. No outline; the photo is the card. Only a status that changes the plan gets a pill
 * (live, full, ask, closed); available is the default and says nothing.
 */
export function ArenaCard({ arena: a, saved, onSave, onOpen, priority }: { arena: Arena; saved?: boolean; onSave?: () => void; onOpen?: () => void; priority?: boolean }) {
  const name = arenaName(a);
  return (
    <article className={s.card} aria-label={name}>
      <div className={s.frame}>
        {a.photo ? (
          <img className={s.img} {...photoAttrs(a.photo.url, "(min-width: 1024px) 33vw, 100vw")} width={960} height={720} alt={a.photo.alt} loading={priority ? "eager" : "lazy"} decoding="async" />
        ) : (
          <NoPhoto />
        )}
        {a.status !== "available" && (
          <span className={s.pill}>
            <StatusBadge status={a.status} size="full" tone="inverse">{statusLine(a)}</StatusBadge>
          </span>
        )}
        {onSave && (
          <IconButton
            icon="heart"
            label={saved ? en.arena.saved : en.arena.save}
            aria-pressed={saved}
            tone="glass"
            className={cx(s.save, saved && s.saved)}
            onClick={onSave}
          />
        )}
        {onOpen && <button type="button" className={s.hit} aria-label={name} onClick={onOpen} />}
      </div>
      <div className={s.text}>
        <div className={s.titleRow}>
          <h3 className="t-title-m">{name}</h3>
          <span className={cx("t-label", s.rating)} aria-label={en.arena.rating(rating(a.rating.avg), a.rating.count)}>
            <Icon name="star" size={16} />
            {rating(a.rating.avg)}
          </span>
        </div>
        <Meta a={a} />
      </div>
    </article>
  );
}

export function ArenaCardSkeleton() {
  return (
    <div className={s.card} aria-hidden="true">
      <Skeleton height="auto" radius="var(--radius-md)" className={s.skeletonFrame} />
      <div className={s.text}>
        <Skeleton width="62%" height={22} />
        <Skeleton width="44%" height={14} />
      </div>
    </div>
  );
}

/** The dense list row: thumb 64 · name · meta · status. */
/** Where a row's text starts (thumb 64 + gap 16): the inset for <Rows>. */
export const ROW_INSET = 80;

export function ArenaRow({ arena: a, onOpen, trailing }: { arena: Arena; onOpen?: () => void; trailing?: ReactNode }) {
  return (
    <button type="button" className={s.row} onClick={onOpen}>
      <span className={s.thumb}>
        {a.photo ? <img {...photoAttrs(a.photo.url, "56px")} width={56} height={56} alt="" loading="lazy" /> : <Icon name="pitch" size={24} />}
      </span>
      <span className={s.rowText}>
        <span className={cx("t-body-strong", s.ellipsis)}>{arenaName(a)}</span>
        <Meta a={a} />
      </span>
      {trailing ?? <StatusBadge status={a.status} size="dot">{statusLine(a)}</StatusBadge>}
    </button>
  );
}

/** A Live Pin for the map, with its sport's court and the arena's status badge (brand pins: 32 to 48 px). */
export function MapMarker({ arena: a, selected, onSelect }: { arena: Pick<Arena, "name" | "venueName" | "sport" | "status" | "liveCount">; selected?: boolean; onSelect?: () => void }) {
  return (
    <button type="button" className={cx(s.marker, selected && s.markerOn)} aria-pressed={selected} aria-label={`${arenaName(a)}, ${statusLine(a)}`} onClick={onSelect}>
      <MapPin sport={a.sport} status={a.status} pulse={a.status === "live"} size={selected ? 48 : 40} selected={selected} />
    </button>
  );
}

/** Arenas too close to tell apart: a stadium pill, "12 · 3 live". */
export function Cluster({ count, live, onExpand }: { count: number; live: number; onExpand?: () => void }) {
  return (
    <button type="button" className={cx("t-label", s.cluster)} aria-label={en.arena.clusterLabel(count, live)} onClick={onExpand}>
      {live > 0 && <StatusSymbol status="live" size={16} pulse />}
      {en.arena.cluster(count, live)}
    </button>
  );
}

/** Past this far down (px) a released card leaves; a flick faster than PEEK_FLICK (px/s) sends it too. */
const PEEK_AWAY = 64;
const PEEK_FLICK = 600;
/** The most a card can be pulled up past its rest point (px). */
const PEEK_REACH = 20;
const pull = (dy: number) => (dy >= 0 ? dy : -PEEK_REACH * (1 - 1 / (1 + -dy / PEEK_REACH)));

/**
 * The card over the map: thumb, name, status, the next free slot, Book. Swipe between nearby arenas in a PeekRail.
 * Give it `onClose` and it can be put away, the same three ways as the phone's: swipe it down by the grabber (it follows the
 * finger, resists when pulled up, leaves past PEEK_AWAY or on a flick, else settles back on the critically damped drag spring
 * carrying the release velocity), the Close button on the title row (44 px), or Escape. It leaves the way it came: a 250 ms
 * slide of a few px and a fade, or a 150 ms fade alone under reduce motion. `onClose` is called once it has left.
 */
export function MapPeekCard({ arena: a, nextFree, onBook, onOpen, onClose }: { arena: Arena; nextFree?: string; onBook?: () => void; onOpen?: () => void; onClose?: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ y0: number; last: number; t: number; v: number; y: number } | null>(null);
  const cancel = useRef<() => void>(() => {});
  const leaving = useRef(false);
  const place = (y: number, o = 1) => {
    if (!card.current) return;
    card.current.style.transform = `translateY(${y}px)`;
    card.current.style.opacity = String(Math.max(0, Math.min(1, o)));
  };
  const still = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  /** From the button or Escape: the reverse of coming in. */
  const leave = useCallback(() => {
    if (!onClose || leaving.current) return;
    leaving.current = true;
    cancel.current();
    const el = card.current;
    if (el) {
      el.style.transition = `opacity ${still() ? 150 : 250}ms var(--easing-brand), transform ${still() ? 0 : 250}ms var(--easing-brand)`;
      el.style.opacity = "0";
      if (!still()) el.style.transform = "translateY(var(--space-6))";
    }
    setTimeout(onClose, still() ? 150 : 250);
  }, [onClose]);
  useEffect(() => {
    if (!onClose) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") leave(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose, leave]);
  useEffect(() => () => cancel.current(), []);

  return (
    <div ref={card} className={s.peek}>
      {onClose && (
        <div
          className={s.peekGrab}
          onPointerDown={(e) => {
            if (leaving.current) return;
            cancel.current();
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            if (card.current) card.current.style.transition = "none";
            drag.current = { y0: e.clientY, last: e.clientY, t: performance.now(), v: 0, y: 0 };
          }}
          onPointerMove={(e) => {
            const d = drag.current;
            if (!d) return;
            const now = performance.now();
            d.v = ((e.clientY - d.last) / Math.max(1, now - d.t)) * 1000;
            d.last = e.clientY;
            d.t = now;
            d.y = pull(e.clientY - d.y0);
            place(d.y, 1 - Math.max(0, d.y) / 360);
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            const h = (card.current?.offsetHeight ?? 160) + 120;
            if (d.y > PEEK_AWAY || d.v > PEEK_FLICK) {
              leaving.current = true;
              if (still()) { if (card.current) { card.current.style.transition = "opacity 150ms var(--easing-brand)"; card.current.style.opacity = "0"; } setTimeout(onClose, 150); }
              else cancel.current = spring(d.y, h, d.v, (y) => place(y, 1 - Math.max(0, y) / (h * 0.7)), () => onClose());
            } else {
              cancel.current = spring(d.y, 0, d.v, (y) => place(y, 1 - Math.max(0, y) / 360));
            }
          }}
          onPointerCancel={() => { const y = drag.current?.y ?? 0; drag.current = null; cancel.current = spring(y, 0, 0, (v) => place(v)); }}
        >
          <span className={s.peekHandle} aria-hidden="true" />
        </div>
      )}
      <div className={cx(s.peekBody, onClose && s.peekBodyGrab)}>
        <div className={s.peekRow}>
          <button type="button" className={s.peekMain} onClick={onOpen}>
            <span className={s.thumb}>{a.photo ? <img {...photoAttrs(a.photo.url, "56px")} width={56} height={56} alt="" loading="lazy" /> : <Icon name="pitch" size={24} />}</span>
            <span className={s.rowText}>
              <span className={cx("t-body-strong", s.ellipsis)}>{arenaName(a)}</span>
              <StatusBadge status={a.status}>{statusLine(a)}</StatusBadge>
              <span className={cx("t-caption", s.secondary)}>{nextFree ? en.arena.nextFree(nextFree) : en.arena.noneFreeToday}</span>
            </span>
          </button>
          {onClose && <IconButton icon="close" label={en.core.explore.closeCard} tone="plain" className={s.peekClose} onClick={leave} />}
        </div>
        {onBook && nextFree && <Button variant="go" size="m" onClick={onBook}>{en.book.book}</Button>}
      </div>
    </div>
  );
}

/** Nearby peek cards side by side; each snaps to the centre. */
export function PeekRail({ children, label }: { children: ReactNode; label: string }) {
  return <div className={s.rail} role="region" aria-label={label}>{children}</div>;
}
