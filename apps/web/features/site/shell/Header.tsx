"use client";
// The header: the lockup and the Menu pill, nothing else (owner, 23 Dec 2026, 10:38: "there is no need for top menu, add
// all the menus inside the menu page"). Every page, "Try the app demo" and "Get the app" live in the menu page. The bar
// runs the full width at every size and stays put; once the page has moved it takes a solid ground with a hairline (no
// blur, no fade). While the menu opens, the menu draws its own bar in the same place.
import { useEffect, useState } from "react";
import { site } from "@arena/copy";
import { Logo } from "@arena/brand";
import { useTransition } from "./Transition";
import s from "./shell.module.css";

export function Header({ inert }: { inert?: boolean }) {
  const { menuOpen, menuContent, openMenu, closeMenu } = useTransition();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let raf = 0;
    const read = () => { raf = 0; setScrolled(window.scrollY > 8); };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(read); };
    read();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, []);

  return (
    <header
      className={s.header}
      inert={inert || undefined}
      data-scrolled={scrolled || undefined}
      data-menu={menuOpen || undefined}
      data-menu-in={menuContent === "in" || undefined}
    >
      <div className={s.bar}>
        <a href={site.links.home} className={s.home} aria-label={site.shell.home} data-splash-land="">
          <Logo size={28} />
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
    </header>
  );
}
