"use client";
// The design-system side menu (owner, 19 Dec 2026: "the design system site should have a side menu"): the four pages.
// Each page's sub-categories live in its app bar (AppPage.tsx). On a phone the menu is a drawer, opened by the four-dot
// button in the app bar.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@arena/brand";
import { IconButton } from "@arena/ui-web";
import s from "./ds.module.css";

export const MENU = [
  { href: "/design-system/", label: "Overview" },
  { href: "/design-system/foundations/", label: "Foundations" },
  { href: "/design-system/web/", label: "Web components" },
  { href: "/design-system/phone/", label: "Phone components" },
  { href: "/design-system/brand/", label: "Brand" },
] as const;

export const OPEN_MENU = "ds-open-menu";
const trim = (p: string) => p.replace(/\/$/, "") || "/";

export function Nav() {
  const path = trim(usePathname() ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.getElementById("ds-menu-close")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  useEffect(() => {
    setOpen(false);
  }, [path]);
  // The menu button lives in each page's app bar (AppPage.tsx) and asks for the drawer with this event.
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_MENU, onOpen);
    return () => window.removeEventListener(OPEN_MENU, onOpen);
  }, []);

  return (
    <>
      <div className={`${s.scrim} ${open ? s.scrimOn : ""}`} onClick={() => setOpen(false)} aria-hidden />

      <aside id="ds-menu" className={`${s.side} ${open ? s.sideOpen : ""}`} aria-label="Design system menu">
        <div className={s.sideHead}>
          <Link href="/design-system/" className={s.brand} aria-label="Floodlight, the ARENA design system">
            <Logo size={28} />
            <span className={s.brandName}>
              <span className="t-title-m">Floodlight</span>
              <span className={`t-caption ${s.muted}`}>ARENA design system</span>
            </span>
          </Link>
          <IconButton id="ds-menu-close" icon="close" label="Close the menu" tone="plain" className={s.close} onClick={() => setOpen(false)} />
        </div>
        <nav aria-label="Design system">
          <ul className={s.menu}>
            {MENU.map((p) => {
              const here = trim(p.href) === path;
              return (
                <li key={p.href}>
                  <Link href={p.href} className={`t-body ${s.pageLink} ${here ? s.pageOn : ""}`} aria-current={here ? "page" : undefined}>
                    {p.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <p className={`t-caption ${s.sideNote}`}>Dark only for now</p>
      </aside>
    </>
  );
}
