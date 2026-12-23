"use client";
// The frame every website page sits in (direction §4 to §7): the first-visit splash (ARENA's own, once per visit, landing
// on the header's lockup), the skip link, the header, the page, the footer, the menu, the bank between pages and the
// photo cursor. After a page change the new page's heading takes focus and its title is announced.
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { site } from "@arena/copy";
import { SplashStage } from "@arena/ui-web";
import { Cursor } from "../motion";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Menu } from "./Menu";
import { TransitionProvider, useTransition } from "./Transition";
import s from "./shell.module.css";

export function WebsiteShell({ children }: { children: ReactNode }) {
  const [said, setSaid] = useState("");
  const shown = useCallback(() => {
    const h1 = document.querySelector<HTMLElement>("#main h1");
    if (h1) {
      if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }
    setSaid(document.title);
  }, []);
  return (
    <SplashStage storageKey="website" landOn="[data-splash-land] > *" progress>
      <TransitionProvider onPageShown={shown}>
        <Frame said={said}>{children}</Frame>
      </TransitionProvider>
    </SplashStage>
  );
}

function Frame({ children, said }: { children: ReactNode; said: string }) {
  const { menuOpen, menuContent, busy } = useTransition();
  const away = menuOpen || busy;

  // The scrollbar's room is kept, so locking the page under the menu never shifts it.
  useEffect(() => {
    const root = document.documentElement;
    const before = root.style.scrollbarGutter;
    root.style.scrollbarGutter = "stable";
    return () => { root.style.scrollbarGutter = before; };
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = before; };
  }, [menuOpen]);

  return (
    <div className={s.site} id="top">
      <a className={s.skip} href="#main" data-bank="off">{site.shell.skip}</a>
      <Header inert={menuContent === "in"} />
      <main id="main" tabIndex={-1} className={s.main} inert={away || undefined}>
        {children}
      </main>
      <Footer inert={away} />
      <Menu />
      <Cursor />
      <p className={s.announcer} role="status" aria-live="polite">{said}</p>
    </div>
  );
}
