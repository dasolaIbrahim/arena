"use client";
// The Admin console's frame (docs/screens/admin_and_public.md): a 216 px ink rail (ink 850 on the ink 950 canvas) with the
// Live Pin lockup, the ⌘K search, the queues with their counts, and the admin at the foot with Sign out; the screen on
// the canvas. Dark only (locked). Keyboard-first: ⌘K palette (pages, cases, people, actions), ? for the shortcuts sheet,
// g then a letter to go to a page; j/k and the rest live in each queue (keys.tsx). The gate (/admin) renders bare.
import { QueryClientProvider } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { Logo } from "@arena/brand";
import { en } from "@arena/copy";
import { naira, phone } from "@arena/format";
import { onScenarios } from "@arena/mocks";
import { Avatar, Button, CommandPalette, Dialog, Icon, Toast, cx, type Command } from "@arena/ui-web";
import { ScenarioPanel } from "@/app/_dev/ScenarioPanel";
import { queryClient } from "@/lib/query";
import { invalidateAdmin, me, signOut, useAdminOverview, useDisputes, useModeration, usePeople, useTransactions } from "./data";
import { isTyping, modalOpen } from "./keys";
import { ADMIN_NAV, ADMIN_PAGES, isActive, isGate } from "./nav";
import { useAdminSession } from "./session";
import { Kbd } from "./shared";
import { AdminUiProvider, useAdminUi } from "./ui";
import s from "./shell.module.css";

const A = en.admin;

export function Shell({ children }: { children: ReactNode }) {
  return (
    <QueryClientProvider client={queryClient}>
      <AdminUiProvider>
        <Frame>{children}</Frame>
      </AdminUiProvider>
    </QueryClientProvider>
  );
}

function Frame({ children }: { children: ReactNode }) {
  const path = usePathname() ?? "/admin";
  const router = useRouter();
  const ui = useAdminUi();
  const session = useAdminSession();
  const gate = isGate(path);

  // A scenario change re-runs every read, so a link's ?scenario= shows each state at once.
  useEffect(() => onScenarios(() => { void invalidateAdmin(); }), []);
  // No session: back to the gate. (undefined is "not known yet", before the browser has read it.)
  useEffect(() => {
    if (!gate && session === null) router.replace("/admin");
  }, [gate, session, router]);
  // ? opens the shortcuts sheet; g then a page's letter goes there.
  const chord = useRef<number>(0);
  useEffect(() => {
    if (gate) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented || isTyping(e.target) || modalOpen()) return;
      if (e.key === "?") { e.preventDefault(); ui.setKeysOpen(true); return; }
      if (e.key === "g") { chord.current = Date.now(); return; }
      if (Date.now() - chord.current < 1000) {
        const page = ADMIN_PAGES.find((p) => p.go === e.key);
        chord.current = 0;
        if (page) { e.preventDefault(); router.push(page.href); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [gate, router, ui]);

  if (gate) {
    return (
      <>
        <ScenarioPanel />
        {children}
        <ToastHost />
      </>
    );
  }
  return (
    <div className={s.shell}>
      <ScenarioPanel />
      <a href="#content" className={cx("t-label", s.skip)}>{A.shell.skip}</a>
      <Rail path={path} />
      <main id="content" className={s.main} tabIndex={-1}>
        {session === null ? null : <div key={path} className={s.page}>{children}</div>}
      </main>
      <Palette />
      <KeysSheet />
      <ToastHost />
    </div>
  );
}

function Rail({ path }: { path: string }) {
  const ui = useAdminUi();
  const router = useRouter();
  const ov = useAdminOverview();
  const admin = me();
  const counts = ov.data?.queues;
  const out = () => { signOut(); router.push("/admin"); };
  return (
    <aside className={s.rail} aria-label={A.shell.chrome}>
      <Link href="/admin/overview" className={s.lockup} aria-label={A.console}>
        <Logo size={22} color="var(--color-text-primary)" />
        <span className={cx("t-caption", s.mode)}>{A.title}</span>
      </Link>
      <button type="button" className={s.search} onClick={() => ui.setPaletteOpen(true)} aria-keyshortcuts="Meta+K Control+K" aria-label={A.shell.search}>
        <Icon name="search" size={20} />
        <span className={cx("t-label", s.searchText)}>{A.shell.searchShort}</span>
        <Kbd>{A.shell.searchKey}</Kbd>
      </button>
      <nav className={s.nav} aria-label={A.nav.label}>
        {ADMIN_NAV.map((g) => (
          <div key={g.key} className={s.group}>
            {g.key !== "console" && <span className={cx("t-caption", s.groupName)}>{A.nav.groups[g.key]}</span>}
            {g.items.map((it) => {
              const on = isActive(it.href, path);
              const n = it.count ? counts?.[it.count] : undefined;
              return (
                <Link key={it.key} href={it.href} className={cx("t-label", s.item, on && s.itemOn)} aria-current={on ? "page" : undefined}>
                  <Icon name={it.icon} size={20} />
                  <span className={s.itemLabel}>{A.nav[it.key]}</span>
                  {n !== undefined && n > 0 && <span className={cx("t-caption tnum", s.count)} aria-label={A.shell.waiting(n)}>{n}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className={s.foot}>
        <div className={s.who}>
          <Avatar name={admin.name} size={32} />
          <span className={s.whoText}>
            <span className={cx("t-label", s.whoName)}>{admin.name}</span>
            <span className={cx("t-caption", s.muted)}>{A.shell.role[admin.role]}</span>
          </span>
        </div>
        <div className={s.footActions}>
          <Button variant="ghost" size="s" className={s.footButton} onClick={() => ui.setKeysOpen(true)} aria-keyshortcuts="?">{A.shell.shortcuts}<Kbd>{A.shell.shortcutsKey}</Kbd></Button>
          <Button variant="ghost" size="s" icon="logout" className={s.footButton} onClick={out}>{A.shell.signOut}</Button>
        </div>
      </div>
    </aside>
  );
}

/** ⌘K: every page, then the waiting cases by id, people by name or number, transactions by reference, and the actions. */
function Palette() {
  const ui = useAdminUi();
  const router = useRouter();
  const open = ui.paletteOpen;
  const mod = useModeration(open);
  const dis = useDisputes(open);
  const ppl = usePeople("", open);
  const tx = useTransactions(open);
  const commands = useMemo<Command[]>(() => {
    const pages: Command[] = ADMIN_PAGES.map((p) => ({ id: `page_${p.key}`, label: A.shell.goTo(A.nav[p.key]), hint: A.shell.pages, icon: p.icon, run: () => router.push(p.href) }));
    const cases: Command[] = [
      ...(mod.data ?? []).filter((m) => !m.decision).map((m) => ({ id: `mod_${m.id}`, label: `${m.id} · ${m.user.name} · ${A.moderation.flag[m.flag.reason]}`, hint: A.shell.cases, icon: "gallery" as const, run: () => { ui.setPending({ kind: "moderation", id: m.id }); router.push("/admin/moderation"); } })),
      ...(dis.data ?? []).filter((d) => !d.decision).map((d) => ({ id: `dis_${d.id}`, label: `${d.id} · ${d.player.name} · ${d.booking.venue.name}`, hint: A.shell.cases, icon: "location" as const, run: () => { ui.setPending({ kind: "dispute", id: d.id }); router.push("/admin/disputes"); } })),
    ];
    const people: Command[] = (ppl.data ?? []).map((p) => ({ id: `ppl_${p.id}`, label: `${p.name} · ${A.people.kind[p.kind]} · ${phone(p.phone)}`, hint: A.shell.peopleHint, icon: "team" as const, run: () => { ui.setPending({ kind: "person", id: p.id }); router.push("/admin/people"); } }));
    const money: Command[] = (tx.data ?? []).map((t) => ({ id: `tx_${t.id}`, label: `${t.reference} · ${t.payer} · ${naira(t.amount.amount)}`, hint: A.payments.title, icon: "card" as const, run: () => { ui.setPending({ kind: "transaction", id: t.id }); router.push("/admin/payments"); } }));
    const actions: Command[] = [
      { id: "act_keys", label: A.keys.title, hint: A.shell.actionsHint, icon: "info", run: () => ui.setKeysOpen(true) },
      { id: "act_report", label: A.reports.daily, hint: A.shell.actionsHint, icon: "document", run: () => router.push("/admin/reports") },
      { id: "act_out", label: A.shell.signOut, hint: A.shell.actionsHint, icon: "logout", run: () => { signOut(); router.push("/admin"); } },
    ];
    return [...pages, ...cases, ...people, ...money, ...actions];
  }, [router, ui, mod.data, dis.data, ppl.data, tx.data]);
  return <CommandPalette commands={commands} placeholder={A.shell.search} emptyLabel={A.shell.searchEmpty} open={open} onOpenChange={ui.setPaletteOpen} />;
}

/** The ? sheet: every key, in four groups. */
function KeysSheet() {
  const ui = useAdminUi();
  const groups: Array<[string, ReadonlyArray<readonly [string, string]>]> = [
    [A.keys.groups.anywhere, A.keys.anywhere],
    [A.keys.groups.queues, A.keys.queues],
    [A.keys.groups.moderation, A.keys.moderation],
    [A.keys.groups.disputes, A.keys.disputes],
  ];
  return (
    <Dialog open={ui.keysOpen} onClose={() => ui.setKeysOpen(false)} title={A.keys.title} wide actions={<Button variant="secondary" size="m" onClick={() => ui.setKeysOpen(false)} data-autofocus>{A.keys.close}</Button>}>
      <p className={cx("t-body", s.muted, s.keysLine)}>{A.keys.line}</p>
      <div className={s.keysGroups}>
        {groups.map(([name, rows]) => (
          <section key={name} className={s.keysGroup}>
            <h3 className={cx("t-label", s.muted)}>{name}</h3>
            <dl className={s.keysList}>
              {rows.map(([k, what]) => (
                <div key={k} className={s.keysRow}>
                  <dt className={s.keysCaps}>{k.split(" · ").map((part) => <Kbd key={part}>{part}</Kbd>)}</dt>
                  <dd className="t-body">{what}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </Dialog>
  );
}

function ToastHost() {
  const { toast, hideToast } = useAdminUi();
  if (!toast) return null;
  return (
    <div className={s.toastHost}>
      <Toast key={toast.id} tone={toast.tone} onDismiss={hideToast} undoLabel={A.common.undo} onUndo={toast.undo ? () => { toast.undo?.(); hideToast(); } : undefined}>
        {toast.message}
      </Toast>
    </div>
  );
}
