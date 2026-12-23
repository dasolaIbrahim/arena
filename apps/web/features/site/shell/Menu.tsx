"use client";
// The menu (owner, 23 Dec 2026, 09:37: "blend the menupage layout with images showing when you hover over each menu
// label... instead of numbers before the menu use icons before the menu, the backgrould should be glassmorphism just
// like our design system"). Bungee's menu, measured the same day: the panel drops from the top, then the rows come
// down 40 px into place one after another; each row is a big name on its own line, and the row under the pointer draws
// its line out across the whole width while the last one draws back. Ours: the design system's glass at full screen
// (GlassScreen: the page shows through, frosted), an icon from the app's set before each name where bungee has its
// number (quiet Stone, Chalk with its row), and the page's own photo beside the list in the brand's Arch, changing
// as a row takes the pointer or the focus (a crossfade that settles from 1.06). Each row is the icon, the label and
// its picture, nothing more (owner, about 10:45: "each menu label doesnt need supporting text"). Every link of the
// site is here, since the header keeps only the lockup and this pill (owner, 10:38: "add all the menus inside the menu
// page"): the pages, "Try the app demo", "Get the app", Privacy and Terms. A dialog: focus starts on the first page and
// stays inside, Escape closes, the page behind is inert, focus goes back to the Menu pill.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { site } from "@arena/copy";
import { Logo } from "@arena/brand";
import type { IconName } from "@arena/icons";
import { GlassScreen, Icon, cx } from "@arena/ui-web";
import { LabelRoll, pictureSrc, pictureSrcSet, type PictureName } from "../motion";
import { useTransition } from "./Transition";
import { pageOf } from "./pages";
import s from "./shell.module.css";
import m from "./menu.module.css";

const L = site.links;
/** Each page's icon (in the number's place) and photo (the brand book's own night photography). TODO(photos): real Lagos arenas. */
const LOOK: Record<string, { icon: IconName; photo: PictureName }> = {
  [L.home]: { icon: "home", photo: "court-floodlight" },
  [L.players]: { icon: "team", photo: "hoop-night" },
  [L.owners]: { icon: "pitch", photo: "courts-above" },
  [L.tournaments]: { icon: "tournaments", photo: "hoop-shot" },
  [L.about]: { icon: "info", photo: "ball-head" },
  [L.help]: { icon: "chat", photo: "phone-wall-top" },
};
const look = (to: string) => LOOK[to] ?? { icon: "chevron" as IconName, photo: "court-floodlight" as PictureName };

export function Menu() {
  const { menuContent, menuOpen, closeMenu } = useTransition();
  const pathname = usePathname();
  const current = pageOf(pathname);
  const here = Math.max(0, site.menu.pages.findIndex((p) => p.to === current));
  const [active, setActive] = useState(-1);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (menuContent !== "in") return;
    setSeen(true);
    first.current?.focus({ preventScroll: true });
  }, [menuContent]);
  useEffect(() => { if (!menuOpen) setActive(-1); }, [menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); closeMenu(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [menuOpen, closeMenu]);

  // Tab and Shift+Tab stay inside the dialog.
  const trap = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !ref.current) return;
    const items = Array.from(ref.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])")).filter((el) => el.offsetParent !== null);
    if (!items.length) return;
    const a = items[0]!, z = items[items.length - 1]!;
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  };

  const shown = active >= 0 ? active : here;
  const { getApp, legal } = site.menu;

  return (
    <div
      ref={ref}
      id="site-menu"
      role="dialog"
      aria-modal="true"
      aria-label={site.menu.label}
      className={m.menu}
      data-state={menuContent}
      hidden={menuContent === "out"}
      onKeyDown={trap}
    >
      <GlassScreen className={m.glass} aria-hidden="true" />
      <div className={m.inner}>
        <div className={cx(s.bar, m.bar)}>
          <a href={L.home} className={s.home} aria-label={site.shell.home}>
            <Logo size={28} />
          </a>
          <button type="button" className={s.menuButton} aria-expanded="true" aria-controls="site-menu" onClick={() => closeMenu()}>
            <span className={s.lines} aria-hidden="true"><span /><span /></span>
            <span className={s.menuLabel}>
              <span aria-hidden="true">{site.menu.open}</span>
              <span>{site.menu.close}</span>
            </span>
          </button>
        </div>

        <div className={m.body}>
          <nav aria-label={site.shell.pages}>
            <ul className={m.list} data-active={active >= 0 || undefined} onMouseLeave={() => setActive(-1)}>
              {site.menu.pages.map((p, r) => {
                const isHere = p.to === current;
                return (
                  <li key={p.to} className={m.item} style={{ "--r": r } as CSSProperties}>
                    <a
                      ref={r === 0 ? first : undefined}
                      href={p.to}
                      className={m.row}
                      data-on={r === active || undefined}
                      aria-current={isHere ? "page" : undefined}
                      onMouseEnter={() => setActive(r)}
                      onFocus={() => setActive(r)}
                    >
                      <span className={m.icon}><Icon name={look(p.to).icon} size={32} /></span>
                      <span className={m.title}>{p.label}</span>
                      {isHere && <span className="sr-only">({site.shell.current})</span>}
                      <span className={m.line} aria-hidden="true" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className={m.picture} aria-hidden="true">
            {seen && site.menu.pages.map((p, i) => {
              const photo = look(p.to).photo;
              return (
                // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images
                <img key={p.to} src={pictureSrc(photo)} srcSet={pictureSrcSet(photo)} sizes="(min-width: 64rem) 420px, 1px" alt="" data-on={i === shown || undefined} decoding="async" />
              );
            })}
          </div>
        </div>

        <div className={m.strip}>
          <div className={m.app}>
            {/* The prototype door: before launch the only way to try the app (the stores say Coming soon). */}
            <a href={site.tryIt.to} className={m.try} target="_blank" rel="noopener">
              <LabelRoll>{site.tryIt.label}</LabelRoll>
              <Icon name="open" size={16} className={m.tryIcon} />
              <span className="sr-only">({site.tryIt.newTab})</span>
            </a>
            <a href={getApp.to} className={m.go}><LabelRoll>{getApp.label}</LabelRoll></a>
            <span className={m.appNote}>{getApp.note}</span>
          </div>
          <div className={m.foot}>
            <ul className={m.legal}>
              {legal.map((l) => (
                <li key={l.to}><a href={l.to} className={m.legalLink} aria-current={l.to === current ? "page" : undefined}><LabelRoll>{l.label}</LabelRoll></a></li>
              ))}
            </ul>
            <p className={m.footnote}>{site.menu.footnote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
