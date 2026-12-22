"use client";
// The Dugout on a laptop: a 248 px dark-green sidebar with the Live Pin lockup in chalk and icon + label nav in three
// groups; a top bar with the arena switcher, ⌘K search and the owner; the screen on the canvas. Below 1024 the sidebar
// collapses to icons. Dark only (owner, 18 Dec 2026). Data goes through features/merchant/data.ts and TanStack Query.
import { QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { arenaName, clock, phone } from "@arena/format";
import { onScenarios } from "@arena/mocks";
import { Avatar, CommandPalette, Icon, Switch, Toast, cx, type Command } from "@arena/ui-web";
import { useExit } from "@arena/ui-web/src/exit";
import { ScenarioPanel } from "@/app/_dev/ScenarioPanel";
import { api } from "@/lib/api";
import { queryClient } from "@/lib/query";
import { TODAY, applyArenaEvent, invalidateMerchant, ownerId, useDay, useOwner } from "./data";
import { NAV, isActive } from "./nav";
import { Menu } from "./shared";
import { MerchantUiProvider, useMerchantUi } from "./ui";
import { DeskShareHost } from "./share";
import s from "./shell.module.css";

const W = en.merchantWeb;
// The phone app is served under /phone on the same site (scripts/build-design-site.mjs); the owner's side opens on Today.
const APP_URL = "/phone/today";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <MerchantUiProvider>
        <Frame>{children}</Frame>
      </MerchantUiProvider>
    </QueryClientProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/m";
  // A scenario change re-runs every read, so the switcher shows each state at once; the owner's realtime channel
  // mirrors arenas going live in other tabs.
  useEffect(() => {
    const offScenarios = onScenarios(() => { void invalidateMerchant(); });
    const off = api().realtime.subscribe(`merchant:${ownerId}`, (e) => { applyArenaEvent(e); void invalidateMerchant(); });
    return () => { offScenarios(); off(); };
  }, []);
  // The owner start (/m/start) is a focused full window: no sidebar, top bar or palette, only its own page, the toast
  // and the scenario switcher. One shell for both keeps the query cache and the toast across the hand-over to /m.
  // usePathname is known when the page is prerendered, so the static export's HTML is already bare (trailing slash or not).
  if (isStart(path)) {
    return (
      <>
        <ScenarioPanel />
        {children}
        <ToastHost />
        <DeskShareHost />
      </>
    );
  }
  return (
    <div className={s.shell}>
      {/* First in the tree so its effect reads `?scenario=` before any screen's first query fires (effects run in tree order). */}
      <ScenarioPanel />
      <a href="#content" className={cx("t-label", s.skip)}>{W.shell.skip}</a>
      <Sidebar path={path} />
      <div className={s.app}>
        <TopBar />
        <main id="content" className={s.main} tabIndex={-1}>
          <div key={path} className={s.page}>{children}</div>
        </main>
      </div>
      <Palette />
      <ToastHost />
      <DeskShareHost />
    </div>
  );
}

const isStart = (path: string) => path === "/m/start" || path.startsWith("/m/start/");

function Sidebar({ path }: { path: string }) {
  return (
    <aside className={s.side} aria-label={W.shell.chrome}>
      <Link href="/m" className={s.lockup} aria-label={W.nav.label}>
        <span className={s.lockupFull}><Logo size={22} color="var(--color-merchant-chrome-text)" /></span>
        <span className={s.lockupMark}><Logo variant="mark" size={26} color="var(--color-merchant-chrome-text)" /></span>
      </Link>
      <nav className={s.nav} aria-label={W.nav.label}>
        {NAV.map((g) => (
          <div key={g.key} className={s.group}>
            <span className={cx("t-caption", s.groupName)}>{W.nav.groups[g.key]}</span>
            {g.items.map((it) => {
              const on = isActive(it.href, path);
              return (
                <Link key={it.key} href={it.href} className={cx("t-label", s.item, on && s.itemOn)} aria-current={on ? "page" : undefined} title={W.nav[it.key]}>
                  <Icon name={it.icon} size={20} />
                  <span className={s.itemLabel}>{W.nav[it.key]}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
}

function TopBar() {
  const ui = useMerchantUi();
  const owner = useOwner();
  const router = useRouter();
  const arenas = owner.data?.arenas ?? [];
  const venue = owner.data?.venue ?? "";
  const current = arenas.find((a) => a.id === ui.arenaId);
  return (
    <header className={s.top}>
      <Menu
        label={W.shell.switchArena} named
        button={(open) => (
          <>
            <Icon name="pitch" size={20} className={s.topIcon} />
            <span className={cx("t-body-strong", s.switcherText)}>{owner.data ? (current ? current.name : W.shell.allArenas(venue)) : owner.isError ? W.shell.arena : "\u00a0"}</span>
            <Icon name="down" size={16} className={cx(s.chev, open && s.chevUp)} />
          </>
        )}
        items={[
          { id: "all", label: W.shell.allArenas(venue), icon: "location", on: ui.arenaId === null, run: () => ui.setArenaId(null) },
          ...arenas.map((a) => ({ id: a.id, label: a.name, icon: "pitch" as const, on: ui.arenaId === a.id, run: () => ui.setArenaId(a.id) })),
        ]}
      />
      <div className={s.topRight}>
        <button type="button" className={s.search} onClick={() => ui.setPaletteOpen(true)} aria-keyshortcuts="Meta+K Control+K">
          <Icon name="search" size={20} />
          <span className={cx("t-body", s.searchText)}>{W.shell.search}</span>
          <kbd className={cx("t-caption", s.kbd)}>{W.shell.searchKey}</kbd>
        </button>
        <Menu
          label={W.shell.account} named
          align="end"
          button={() => (
            <>
              {owner.data ? <Avatar name={owner.data.name} size={32} /> : <Icon name="profile" size={20} className={s.topIcon} />}
              <span className={cx("t-label", s.ownerName)}>{owner.data?.name ?? "\u00a0"}</span>
            </>
          )}
          items={[
            { id: "theme", label: <span className={s.themeRow}>{W.shell.theme}<Switch checked label={W.shell.theme} onChange={() => ui.showToast(W.shell.themeLight, { tone: "info" })} /></span>, keepOpen: true, run: () => ui.showToast(W.shell.themeLight, { tone: "info" }) },
            { id: "app", label: W.shell.openApp, icon: "open", href: APP_URL },
            { id: "out", label: W.shell.signOut, icon: "logout", run: () => router.push("/") },
          ]}
        />
      </div>
    </header>
  );
}

/** ⌘K: every screen, then today's bookings by player, arena and time. */
function Palette() {
  const ui = useMerchantUi();
  const router = useRouter();
  const today = useDay(TODAY);
  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = NAV.flatMap((g) => g.items).map((it) => ({ id: `page_${it.key}`, label: W.shell.goTo(W.nav[it.key]), hint: W.shell.jumpTo, icon: it.icon, run: () => router.push(it.href) }));
    const bookings: Command[] = (today.data?.bookings ?? [])
      .filter((b) => b.status !== "cancelled" && b.status !== "released")
      .sort((a, b) => a.start.localeCompare(b.start))
      .map((b) => ({
        id: `booking_${b.id}`,
        label: `${b.player.name} · ${arenaName(b.arena)} · ${clock(b.start)}${b.playerPhone ? ` · ${phone(b.playerPhone)}` : ""}`,
        hint: W.shell.bookingsIn,
        icon: "bookings",
        run: () => { ui.setOpenBookingId(b.id); router.push("/m/bookings"); },
      }));
    return [...pages, ...bookings];
  }, [router, today.data, ui]);
  return <CommandPalette commands={commands} placeholder={W.shell.search} emptyLabel={W.shell.searchEmpty} open={ui.paletteOpen} onOpenChange={ui.setPaletteOpen} />;
}

function ToastHost() {
  const { toast, hideToast } = useMerchantUi();
  // The last toast stays up for its exit (a fade and a drop), then the host unmounts.
  const last = useRef(toast);
  if (toast) last.current = toast;
  const { mounted, closing } = useExit(!!toast);
  const shown = toast ?? last.current;
  if (!mounted || !shown) return null;
  return (
    <div className={cx(s.toastHost, closing && s.toastClosing)}>
      <Toast key={shown.id} tone={shown.tone} onDismiss={hideToast} undoLabel={W.common.undo} onUndo={shown.undo ? () => { shown.undo?.(); hideToast(); } : undefined}>
        {shown.message}
      </Toast>
    </div>
  );
}
