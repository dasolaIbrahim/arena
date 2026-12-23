"use client";
// The full-screen menu (direction §5). The bank rises from the menu's side; then the six pages rise letter by letter out of
// their rows (milastone's per-letter menu; the big staggered links of bungee); the row in focus shifts and the others
// step back to Stone (the colour-step hover of sherbet and nightfold), and the Night panel shows that page's photo.
// A dialog: focus starts on the first page and stays inside, Escape closes, the page behind is inert.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { usePathname } from "next/navigation";
import { site } from "@arena/copy";
import { Logo } from "@arena/brand";
import { Icon, cx } from "@arena/ui-web";
import { Chars, LabelRoll, pictureSrc, type PictureName } from "../motion";
import { useTransition } from "./Transition";
import { pageOf } from "./pages";
import s from "./shell.module.css";
import m from "./menu.module.css";

/** One photo per page, in the order of `site.menu.pages`: the brand book's own night photography. TODO(photos): real Lagos arenas. */
const PHOTOS: readonly PictureName[] = ["court-floodlight", "hoop-night", "courts-above", "hoop-shot", "ball-head", "phone-wall-top"];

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
  const { groups, help, getApp } = site.menu;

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
      <div className={s.bar}>
        <a href={site.links.home} className={s.home} aria-label={site.shell.home}>
          <Logo size={32} />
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
          <ul className={m.list} onMouseLeave={() => setActive(-1)}>
            {site.menu.pages.map((p, r) => {
              const isHere = p.to === current;
              return (
                <li key={p.to} className={m.item} style={{ "--r": r } as CSSProperties}>
                  <a
                    ref={r === 0 ? first : undefined}
                    href={p.to}
                    className={m.row}
                    aria-current={isHere ? "page" : undefined}
                    onMouseEnter={() => setActive(r)}
                    onFocus={() => setActive(r)}
                  >
                    <span className={m.title}>
                      <span className="sr-only">{p.label}</span>
                      <span className={m.mask}><Chars text={p.label} charClassName={m.char} /></span>
                      {isHere && <span className={m.here} aria-hidden="true" />}
                    </span>
                    <span className={m.hint}>{isHere ? `${p.hint} · ${site.shell.current}` : p.hint}</span>
                    <Icon name="chevron" size={32} className={m.arrow} />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <aside className={m.panel} aria-label={groups.title}>
          <div className={m.photo} aria-hidden="true">
            {seen && PHOTOS.map((tile, i) => (
              // eslint-disable-next-line @next/next/no-img-element -- a static export with unoptimized images
              <img key={tile} src={pictureSrc(tile)} alt="" data-on={i === shown || undefined} decoding="async" />
            ))}
          </div>
          <p className={m.panelTitle}>{groups.title}</p>
          <ul className={m.sides}>
            {[groups.players, groups.owners].map((g) => (
              <li key={g.to}>
                <a href={g.to} className={m.side}>
                  <span className={m.sideTitle}><LabelRoll>{g.title}</LabelRoll></span>
                  <span className={m.sideLine}>{g.line}</span>
                  <Icon name="chevron" size={24} className={m.sideArrow} />
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className={m.strip}>
        <a href={help.to} className={m.help}>
          <span className={m.helpLabel}><LabelRoll>{help.label}</LabelRoll></span>
          <span className={m.helpLine}>{help.line}</span>
        </a>
        <div className={m.app}>
          {/* The prototype door, here for every screen size (the header shows it from 1024 px only). */}
          <a href={site.tryIt.to} className={m.try} target="_blank" rel="noopener">
            <LabelRoll>{site.tryIt.label}</LabelRoll>
            <Icon name="open" size={16} className={m.tryIcon} />
            <span className="sr-only">({site.tryIt.newTab})</span>
          </a>
          <a href={getApp.to} className={cx(m.go)}><LabelRoll>{getApp.label}</LabelRoll></a>
          <span className={m.appNote}>{getApp.note}</span>
        </div>
        <p className={m.footnote}>{site.menu.footnote}</p>
      </div>
    </div>
  );
}
