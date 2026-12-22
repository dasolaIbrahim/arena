"use client";
// Two pieces the arena form needs that the dashboard doesn't have yet (built here; promote after the batch):
// a small centred confirmation dialog, and a guard that stops a link click, a reload or a tab close from dropping
// unsaved changes. The guard catches every same-site link (sidebar, back link, menus with href) and any navigation the
// form starts itself; ⌘K and the browser's Back button go through the router and are not caught.
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { cx } from "@arena/ui-web";
import s from "./arenaForm.module.css";

/** A centred dialog on a scrim: title, one or two lines, the actions. Escape or the scrim closes it; focus stays inside. */
export function Dialog({ open, title, children, actions, onClose }: { open: boolean; title: string; children?: ReactNode; actions: ReactNode; onClose: () => void }) {
  const [mounted, setMounted] = useState(open);
  // Mount on open; stay mounted while the closing animation runs (adjusting state during render, not in an effect).
  if (open && !mounted) setMounted(true);
  const panel = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  const titleId = useId();
  const bodyId = useId();
  useEffect(() => { close.current = onClose; });

  // Focus moves in when it opens and back to where it was when it closes.
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement as HTMLElement | null;
    const first = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>("button");
    first?.focus();
    const esc = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("keydown", esc); back?.focus?.(); };
  }, [open]);

  const trap = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !panel.current) return;
    const items = [...panel.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input, select, textarea")];
    if (!items.length) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className={cx(s.dialogRoot, !open && s.dialogClosing)} onAnimationEnd={(e) => { if (!open && e.target === e.currentTarget) setMounted(false); }}>
      <div className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={panel} className={s.dialog} role="alertdialog" aria-modal="true" aria-labelledby={titleId} aria-describedby={children ? bodyId : undefined} onKeyDown={trap}>
        <h2 id={titleId} className="t-title-m">{title}</h2>
        {children && <div id={bodyId} className={cx("t-body", s.dialogBody)}>{children}</div>}
        <div className={s.dialogActions}>{actions}</div>
      </div>
    </div>,
    document.body,
  );
}

/**
 * While `dirty`, a click on any same-site link, a reload and a tab close ask first. `pending` is where the owner was
 * going; `leave()` goes there, `stay()` closes the question, `go(href)` is the form's own guarded navigation and
 * `leaveTo(href)` navigates without asking (after a save or a removal).
 */
export function useLeaveGuard(dirty: boolean) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const bypass = useRef(false);

  useEffect(() => {
    if (!dirty) return;
    const unload = (e: BeforeUnloadEvent) => {
      if (bypass.current) return;
      e.preventDefault();
      e.returnValue = "";
    };
    // Capture on window runs before React's own listeners, so a Next <Link> never sees the click.
    const click = (e: MouseEvent) => {
      if (bypass.current || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return;
      e.preventDefault();
      e.stopPropagation();
      setPending(url.pathname + url.search + url.hash);
    };
    window.addEventListener("beforeunload", unload);
    window.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("click", click, true);
    };
  }, [dirty]);

  const leaveTo = (href: string) => { bypass.current = true; router.push(href); };
  return {
    pending,
    go: (href: string) => (dirty ? setPending(href) : router.push(href)),
    leave: () => { const to = pending; setPending(null); if (to) leaveTo(to); },
    stay: () => setPending(null),
    leaveTo,
  };
}
