"use client";
// The bank (docs/website/direction.md §4.2, §5, §7.1): six solid columns, the token's six-item stagger made visible,
// that cover the page and uncover it again. Between pages they rise one after another (30 ms apart, 250 ms each, on
// the brand curve), the route changes behind them, the Live Pin and the page's name show, and they carry on up and away
// as soon as the new page has painted (never on a fixed timer). The menu no longer rides the bank (owner, 23 Dec 2026,
// 09:37: its own glass comes down over the page, bungee's menu); a page chosen in the menu raises the bank over both,
// and the menu goes under it. A cover layer with the destination's name between routes is joyful-studies' "THE SIGNAL"; a page that
// switches behind a moving wall is hoopss' colour wipe, here as solid lamps, no soft edge.
//   Every internal link to one of the website's pages goes through it, next/link or not: one click listener (capture phase) takes the click
// before Link does. Modified clicks, new tabs, downloads, other origins and same-page hashes pass through.
//   While the bank covers, the page's own entrance animations wait (paused at their first frame) and play as it lifts,
// so a page's headline always rises in view; the same holds while the first-visit splash plays.
// Reduced motion: one flat panel that fades (the global reduced-motion rule makes it instant).
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { PinMark } from "@arena/brand";
import { motion as tokens } from "@arena/tokens";
import { useReduceMotion } from "../motion";
import { pageName, pageOf } from "./pages";
import s from "./shell.module.css";

export type BankState = "idle" | "cover" | "lift" | "down";
type Phase = "idle" | "menu" | "going";

type Ctx = {
  /** Navigate with the bank. `label` is the name shown while covered (the page's own by default). */
  go: (href: string, label?: string) => void;
  menuOpen: boolean;
  openMenu: () => void;
  closeMenu: (opts?: { restoreFocus?: boolean }) => void;
  /** The bank is moving or covering: the page behind is inert. */
  busy: boolean;
  /** The menu is in (its glass coming down, then shown) or leaving (going back up). */
  menuContent: "out" | "in" | "leaving";
};

const TransitionCtx = createContext<Ctx | null>(null);

export function useTransition(): Ctx {
  const c = useContext(TransitionCtx);
  if (!c) throw new Error("useTransition needs the website shell");
  return c;
}

const { duration: D, stagger: ST } = tokens;
/** Each column is two lamps, Night leading and Black one step behind (joyful-studies' two-layer wipe): two stagger steps. */
const TAIL = ST.list * 2;
/** The whole bank in one direction: one column's move, five stagger steps and the tail (250 + 5 × 30 + 60 = 460 ms). */
const BANK_MS = D.change + ST.list * (ST.maxItems - 1) + TAIL;
/** The page name holds at least this long once the bank has covered (direction §4.2). */
const HOLD_MS = 120;
const COLUMNS = Array.from({ length: ST.maxItems }, (_, i) => i);

export function TransitionProvider({ children, onPageShown }: { children: ReactNode; onPageShown?: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduce = useReduceMotion();
  const [bank, setBank] = useState<BankState>("idle");
  const [from, setFrom] = useState<"left" | "right">("left");
  const [phase, setPhase] = useState<Phase>("idle");
  const [menuContent, setMenuContent] = useState<"out" | "in" | "leaving">("out");
  const [label, setLabel] = useState("");
  const [labelOn, setLabelOn] = useState(false);
  /** Counts finished page changes; the new page is told once the page behind is live again (no longer inert). */
  const [arrived, setArrived] = useState(0);
  const timers = useRef<number[]>([]);
  const target = useRef<string | null>(null);
  const shownAt = useRef(0);
  const menuTrigger = useRef<HTMLElement | null>(null);
  const live = useRef({ phase, pathname, reduce, onPageShown });
  useEffect(() => { live.current = { phase, pathname, reduce, onPageShown }; });

  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const ms = (n: number) => (live.current.reduce ? Math.min(n, D.feedback) : n);

  // The site marks the bank's state on <html>, so the shell's styles can pause the page's entrances while it covers.
  useEffect(() => {
    const root = document.documentElement;
    if (bank === "cover" && phase === "going") root.setAttribute("data-bank", "cover");
    else if (bank === "lift") root.setAttribute("data-bank", "lift");
    else root.removeAttribute("data-bank");
    return () => root.removeAttribute("data-bank");
  }, [bank, phase]);

  const lift = useCallback(() => {
    const wait = Math.max(0, HOLD_MS - (performance.now() - shownAt.current));
    later(() => {
      setLabelOn(false);
      setMenuContent("out");
      setBank("lift");
      setPhase("idle");
      later(() => { setBank("idle"); setArrived((n) => n + 1); }, ms(BANK_MS));
    }, wait);
    // `later` and `ms` read refs only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (arrived) live.current.onPageShown?.(); }, [arrived]);

  // The route has changed behind the bank: wait for the new page's first paint, then lift.
  useEffect(() => {
    if (phase !== "going" || !target.current) return;
    const want = target.current.split(/[?#]/)[0];
    if (pathname !== want && `${pathname}/` !== want && pathname !== `${want}/`) return;
    target.current = null;
    let r2 = 0;
    const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(lift); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [pathname, phase, lift]);

  const go = useCallback((href: string, name?: string) => {
    const { phase: now, pathname: here } = live.current;
    if (now === "going") return;
    const path = href.split(/[?#]/)[0] ?? href;
    if (path === here || `${path}` === `${here}/`) {
      // The same page: no bank, just home to the top (the hash, if any, scrolls itself).
      if (live.current.phase === "menu") {
        setMenuContent("leaving");
        later(() => { setPhase("idle"); setMenuContent("out"); }, ms(D.enter));
        window.scrollTo({ top: 0, behavior: "auto" });
        return;
      }
      window.scrollTo({ top: 0, behavior: live.current.reduce ? "auto" : "smooth" });
      return;
    }
    clear();
    setLabel(name ?? pageName(path));
    target.current = path;
    const navigate = () => {
      setLabelOn(true);
      shownAt.current = performance.now();
      // The old page goes to the top under the bank, so the new one always opens at its start (a hash scrolls itself).
      if (!href.includes("#")) window.scrollTo({ top: 0, behavior: "instant" });
      router.push(href, { scroll: href.includes("#") });
      // Never stay covered: if the route takes too long, lift anyway.
      later(() => { if (target.current) { target.current = null; lift(); } }, 4000);
    };
    if (now === "menu") {
      // The bank rises over the page and the menu together; under it, the menu goes and the route changes.
      setFrom("left");
      setPhase("going");
      setBank("cover");
      later(() => { setMenuContent("out"); navigate(); }, ms(BANK_MS));
      return;
    }
    (document.activeElement as HTMLElement | null)?.blur?.();
    setFrom("left");
    setPhase("going");
    setBank("cover");
    later(navigate, ms(BANK_MS));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router, lift]);

  const openMenu = useCallback(() => {
    if (live.current.phase !== "idle") return;
    clear();
    menuTrigger.current = document.activeElement as HTMLElement | null;
    // The menu's glass comes down over the page at once; its rows follow (menu.module.css).
    setPhase("menu");
    setMenuContent("in");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const closeMenu = useCallback((opts?: { restoreFocus?: boolean }) => {
    if (live.current.phase !== "menu") return;
    clear();
    // The glass goes back up; the page is live again once it has gone.
    setMenuContent("leaving");
    later(() => { setPhase("idle"); setMenuContent("out"); }, ms(D.enter));
    if (opts?.restoreFocus !== false) {
      const back = menuTrigger.current;
      // The header is no longer inert once the menu is leaving: the Menu pill takes the focus back at once.
      later(() => back?.focus?.({ preventScroll: true }), 10);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // One listener for every internal link on the site.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download") || a.dataset.bank === "off") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || pageOf(url.pathname) === null) return;
      if (url.pathname === location.pathname && url.hash) {
        if (live.current.phase === "menu") closeMenu({ restoreFocus: false });
        return;
      }
      e.preventDefault();
      go(url.pathname + url.search + url.hash, a.dataset.bankLabel);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [go, closeMenu]);

  useEffect(() => () => clear(), []);

  const value = useMemo<Ctx>(() => ({
    go, openMenu, closeMenu,
    menuOpen: phase === "menu" || (phase === "going" && menuContent !== "out"),
    busy: bank !== "idle",
    menuContent,
  }), [go, openMenu, closeMenu, phase, bank, menuContent]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div className={s.bank} data-state={bank} data-from={from} aria-hidden="true">
        {COLUMNS.map((i) => <span key={i} className={s.column} style={{ "--k": i } as CSSProperties} />)}
        <div className={s.bankLabel} data-on={labelOn || undefined}>
          <PinMark size={64} />
          <span className={s.bankName}>{label}</span>
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}
