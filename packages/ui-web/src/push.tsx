"use client";
// Push notifications as they land on a phone (owner, 23 Dec 2026: the /push prototype). PushBanner is one notification drawn as a
// system banner: the app icon (the Live Pin), the app's name and the time, a bold title behind the status symbol, a line or two,
// and a small row of actions. A raised solid surface, never glass. LockScreen is the phone: a solid ground, the date and time, and
// the banners stacked under them. A new banner slides in from the top over 400 ms on the brand easing while the stack makes room;
// with reduced motion it only fades. Words come in as props (the team's copy lives in @arena/copy; nothing is written here).
import { useLayoutEffect, useRef } from "react";
import { AppIcon, StatusSymbol, type Status } from "@arena/brand";
import s from "./push.module.css";

export interface PushBannerProps {
  /** The app's name over the banner: "ARENA". */
  app: string;
  /** "now" · "7 pm". */
  time: string;
  title: string;
  /** One or two lines. */
  body: string;
  /** A status shows its symbol in front of the title; the word stays in the title, so it is never colour alone. */
  status?: Status;
  /** The small row under the text. Each opens the banner's link. */
  actions?: string[];
  /** Where a tap goes. It opens in a new tab. */
  href: string;
  /** Read by screen readers after each link: "opens in a new tab". */
  newTab: string;
}

export function PushBanner({ app, time, title, body, status, actions, href, newTab }: PushBannerProps) {
  return (
    <article className={s.banner}>
      <a className={s.main} href={href} target="_blank" rel="noopener">
        <span className={s.head}>
          <AppIcon size={20} radius={17} />
          <span className={s.app}>{app}</span>
          <span className={s.time}>{time}</span>
        </span>
        <span className={s.title}>
          {status && <StatusSymbol status={status} size={16} />}
          <span>{title}</span>
        </span>
        <span className={s.body}>{body}</span>
        <span className={s.vh}> ({newTab})</span>
      </a>
      {actions && actions.length > 0 && (
        <div className={s.actions}>
          {actions.map((label) => (
            <a key={label} className={s.action} href={href} target="_blank" rel="noopener">
              {label}
              <span className={s.vh}> ({newTab})</span>
            </a>
          ))}
        </div>
      )}
    </article>
  );
}

export interface PushItem extends PushBannerProps {
  id: string;
}

/**
 * The phone at its real size (390 by 844): a lock screen on a solid ground. `items` newest first; a new first item animates in.
 * Clearing is the owner's: pass an empty list and the hint shows.
 */
export function LockScreen({ label, date, time, items, empty }: { label: string; date: string; time: string; items: PushItem[]; empty: string }) {
  const list = useRef<HTMLUListElement>(null);
  const seen = useRef<string[] | null>(null);

  // Each new first banner: the whole stack starts one banner higher and settles (so the banner slides in from the top and the
  // rest move down to make room), while the banner fades in. Transform and opacity only; reduced motion keeps the fade.
  useLayoutEffect(() => {
    const ids = items.map((i) => i.id);
    const before = seen.current;
    seen.current = ids;
    const ul = list.current;
    const first = ul?.firstElementChild as HTMLElement | null | undefined;
    if (!before || !ul || !first || before.includes(ids[0]!)) return;
    const root = getComputedStyle(document.documentElement);
    const enter = root.getPropertyValue("--duration-enter").trim(); // "400ms", or ".4s" once the CSS is minified
    const timing = { duration: enter.endsWith("ms") ? parseFloat(enter) : parseFloat(enter) * 1000, easing: root.getPropertyValue("--easing-brand").trim() };
    first.animate([{ opacity: 0 }, { opacity: 1 }], timing);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const room = first.offsetHeight + (parseFloat(getComputedStyle(ul).rowGap) || 0);
    ul.animate([{ transform: `translateY(${-room}px)` }, { transform: "translateY(0)" }], timing);
  }, [items]);

  return (
    <section className={s.device} aria-label={label}>
      <div className={s.screen}>
        <span className={s.island} aria-hidden />
        <div className={s.clock}>
          <span className={s.date}>{date}</span>
          <span className={s.hour}>{time}</span>
        </div>
        <div className={s.well}>
          {items.length === 0 && <p className={s.empty}>{empty}</p>}
          <ul ref={list} className={s.stack} aria-live="polite" aria-relevant="additions">
            {items.map(({ id, ...banner }) => (
              <li key={id}>
                <PushBanner {...banner} />
              </li>
            ))}
          </ul>
        </div>
        <span className={s.home} aria-hidden />
      </div>
    </section>
  );
}
