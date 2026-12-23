"use client";
// The header (direction §5): the lockup (home, and where the first-visit splash lands), "Try it in your browser", the
// Signal "Get the app" pill while the page's own main button is out of view, and the Menu pill. It leaves on the way
// down and comes back on the way up (the floating headers of sherbet, nightfold and okayish), and takes a solid ground
// with a hairline once the page has moved. While the menu opens, it keeps only the lockup and the pill that closes it.
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { site } from "@arena/copy";
import { Logo } from "@arena/brand";
import { Icon } from "@arena/ui-web";
import { LabelRoll } from "../motion";
import { useTransition } from "./Transition";
import s from "./shell.module.css";

/** How far the page must move before the header may leave (direction §2.4). */
const HIDE_AFTER = 80;

export function Header({ inert }: { inert?: boolean }) {
  const { menuOpen, menuContent, openMenu, closeMenu } = useTransition();
  const pathname = usePathname();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ctaAway, setCtaAway] = useState(true);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const read = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 8);
      if (Math.abs(y - last) < 6) return;
      setHidden(y > last && y > HIDE_AFTER);
      last = y;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  // One Signal per view: the header's pill waits while the page's own main button ([data-main-cta]) is on screen.
  useEffect(() => {
    const els = Array.from(document.querySelectorAll("#main [data-main-cta]"));
    if (!els.length) { setCtaAway(true); return; }
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) seen.add(e.target); else seen.delete(e.target); }
      setCtaAway(seen.size === 0);
    });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return (
    <header
      className={s.header}
      inert={inert || undefined}
      data-hidden={(hidden && !menuOpen) || undefined}
      data-scrolled={scrolled || undefined}
      data-menu={menuOpen || undefined}
      data-menu-in={menuContent === "in" || undefined}
    >
      <div className={s.bar}>
        <a href={site.links.home} className={s.home} aria-label={site.shell.home} data-splash-land="">
          <Logo size={32} />
        </a>
        <div className={s.actions}>
          <a className={s.try} href={site.tryIt.to} target="_blank" rel="noopener">
            <LabelRoll>{site.tryIt.label}</LabelRoll>
            <Icon name="open" size={16} className={s.tryIcon} />
            <span className="sr-only">({site.tryIt.newTab})</span>
          </a>
          <a className={s.getApp} href={site.menu.getApp.to} data-on={ctaAway || undefined}>
            <LabelRoll>{site.cta.getApp}</LabelRoll>
          </a>
          <button
            type="button"
            className={s.menuButton}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-haspopup="dialog"
            onClick={() => (menuOpen ? closeMenu() : openMenu())}
          >
            <span className={s.lines} aria-hidden="true"><span /><span /></span>
            <span className={s.menuLabel}>
              <span aria-hidden={menuOpen || undefined}>{site.menu.open}</span>
              <span aria-hidden={!menuOpen || undefined}>{site.menu.close}</span>
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
