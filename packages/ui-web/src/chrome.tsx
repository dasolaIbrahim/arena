"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { IconName } from "@arena/icons";
import { cx } from "./cx";
import { Icon } from "./Icon";
import { IconButton } from "./Button";
import { spring } from "./spring";
import s from "./chrome.module.css";

export type GlassVariant = "bar" | "control" | "card" | "toast" | "sheetHeader";

/**
 * The one glass material (docs/04 §9), only on floating chrome. It owns the tint, blur, highlight and hairline, the
 * frosted fallback where blur isn't supported, and the solid fallback under reduce transparency. Never animate the blur.
 */
export function Glass({ variant = "card", as: Tag = "div", className, children, ...rest }: { variant?: GlassVariant; as?: ElementType; className?: string; children?: ReactNode } & HTMLAttributes<HTMLElement>) {
  return <Tag className={cx(s.glass, s[`glass_${variant}`], className)} {...rest}>{children}</Tag>;
}

export interface Tab<K extends string = string> { key: K; label: string; icon: IconName }

/**
 * Four icon-only tabs (owner, 18 Dec) on a glass pill, with a solid lens that slides behind the active icon. Each tab
 * keeps its name for screen readers. `hidden` slides it away (scroll down in Feed and Explore list).
 */
export function FloatingTabBar<K extends string>({ tabs, value, onChange, hidden, label, className }: { tabs: ReadonlyArray<Tab<K>>; value: K; onChange: (k: K) => void; hidden?: boolean; label: string; className?: string }) {
  const i = Math.max(0, tabs.findIndex((t) => t.key === value));
  return (
    <nav aria-label={label} className={cx(s.tabbar, hidden && s.tabbarHidden, className)} style={{ "--n": tabs.length, "--i": i } as CSSProperties}>
      <Glass variant="bar" className={s.tabGlass}>
        <span className={s.lens} aria-hidden="true" />
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={cx(s.tab, t.key === value && s.tabOn)}
            aria-label={t.label}
            aria-current={t.key === value ? "page" : undefined}
            onClick={() => onChange(t.key)}
          >
            <Icon name={t.icon} size={24} />
          </button>
        ))}
      </Glass>
    </nav>
  );
}

/**
 * Handle, title, content, sticky footer. Drag the header down to dismiss: the sheet follows the finger, and on release
 * either closes or settles back on a critically damped spring that carries the release velocity. Escape closes it.
 */
export function BottomSheet({ open, onClose, title, children, footer, closeLabel = "Close" }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; closeLabel?: string }) {
  const sheet = useRef<HTMLDivElement>(null);
  const scrim = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(open);
  const drag = useRef<{ y0: number; last: number; t: number; v: number; y: number } | null>(null);
  const cancel = useRef<() => void>(() => {});
  const previous = useRef<HTMLElement | null>(null);
  const height = () => sheet.current?.offsetHeight ?? 400;
  const place = (y: number) => {
    if (sheet.current) sheet.current.style.transform = `translateY(${Math.max(0, y)}px)`;
    if (scrim.current) scrim.current.style.opacity = String(Math.max(0, 1 - y / height()));
  };

  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);
  useEffect(() => {
    if (!mounted) return;
    cancel.current();
    if (open) {
      previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      place(height());
      cancel.current = spring(height(), 0, 0, place);
      sheet.current?.focus();
    } else {
      cancel.current = spring(0, height(), 0, place, () => setMounted(false));
      previous.current?.focus();
      previous.current = null;
    }
    return () => cancel.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, mounted]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;
  return (
    <div className={s.sheetRoot}>
      <div ref={scrim} className={s.scrim} onClick={onClose} aria-hidden="true" />
      <div ref={sheet} className={s.sheet} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <Glass
          variant="sheetHeader"
          className={s.sheetHead}
          onPointerDown={(e: React.PointerEvent<HTMLElement>) => {
            cancel.current();
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            drag.current = { y0: e.clientY, last: e.clientY, t: performance.now(), v: 0, y: 0 };
          }}
          onPointerMove={(e: React.PointerEvent<HTMLElement>) => {
            const d = drag.current;
            if (!d) return;
            const now = performance.now();
            const dt = Math.max(1, now - d.t);
            d.v = ((e.clientY - d.last) / dt) * 1000;
            d.last = e.clientY;
            d.t = now;
            // Upward drags resist (a quarter of the finger), downward ones follow one to one.
            const raw = e.clientY - d.y0;
            d.y = raw < 0 ? raw / 4 : raw;
            place(Math.max(0, d.y));
          }}
          onPointerUp={() => {
            const d = drag.current;
            drag.current = null;
            if (!d) return;
            const h = height();
            if (d.y > h * 0.3 || d.v > 900) {
              cancel.current = spring(d.y, h, d.v, place, () => { setMounted(false); onClose(); });
            } else {
              cancel.current = spring(d.y, 0, d.v, place);
            }
          }}
        >
          <span className={s.handle} aria-hidden="true" />
          <div className={s.sheetTitleRow}>
            <h2 className="t-title-m">{title}</h2>
            <button type="button" className={s.sheetClose} aria-label={closeLabel} onClick={onClose}><Icon name="close" size={20} /></button>
          </div>
        </Glass>
        <div className={s.sheetBody}>{children}</div>
        {footer && <div className={s.sheetFoot}>{footer}</div>}
      </div>
    </div>
  );
}

/**
 * A panel that slides in from the right on the web: a booking's detail, a payout's lines, the hours editor. The scrim
 * and Escape close it; it leaves the way it came (docs/05: symmetric paths). Always in the tree, hidden and inert when
 * closed, so opening and closing are one transform and one opacity and nothing is ever cut.
 */
/** Keeps Tab inside a modal panel (aria-modal alone does not): the last control wraps to the first and back. */
function loopTab(e: ReactKeyboardEvent<HTMLElement>, root: HTMLElement | null) {
  if (e.key !== "Tab" || !root) return;
  const items = [...root.querySelectorAll<HTMLElement>("button:not([disabled]), a[href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])")];
  if (!items.length) { e.preventDefault(); return; }
  const first = items[0]!;
  const last = items[items.length - 1]!;
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
}

export function SideDrawer({ open, onClose, title, children, footer, closeLabel = "Close", wide }: { open: boolean; onClose: () => void; title: ReactNode; children?: ReactNode; footer?: ReactNode; closeLabel?: string; wide?: boolean }) {
  const panel = useRef<HTMLDivElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  // The latest onClose, read at the key press: an inline handler changes every render, and focus must move only when
  // the drawer opens or closes, never on a parent's re-render (it stole focus from a field on each keystroke).
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!open) {
      previous.current?.focus();
      previous.current = null;
      return;
    }
    previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className={cx(s.drawerRoot, open && s.drawerRootOpen)} aria-hidden={!open} inert={!open}>
      <div className={s.drawerScrim} onClick={onClose} aria-hidden="true" />
      <div ref={panel} className={cx(s.drawer, wide && s.drawerWide)} role="dialog" aria-modal="true" aria-label={typeof title === "string" ? title : undefined} tabIndex={-1} onKeyDown={(e) => loopTab(e, panel.current)}>
        <div className={s.drawerHead}>
          <h2 className="t-title-m">{title}</h2>
          <IconButton icon="close" label={closeLabel} tone="plain" onClick={onClose} />
        </div>
        <div className={s.drawerBody}>{children}</div>
        {footer && <div className={s.drawerFoot}>{footer}</div>}
      </div>
    </div>
  );
}

export interface Command { id: string; label: string; hint?: string; icon?: IconName; run: () => void }

/**
 * ⌘K on the web: a glass panel, a search line, arrow keys to move, Enter to run, Escape to close. Uncontrolled by
 * default; pass `open` and `onOpenChange` when a search button in the chrome opens it too.
 */
export function CommandPalette({ commands, placeholder, emptyLabel, open, onOpenChange }: { commands: ReadonlyArray<Command>; placeholder: string; emptyLabel: string; open?: boolean; onOpenChange?: (open: boolean) => void }) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own;
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const previous = useRef<HTMLElement | null>(null);
  const list = useMemo(() => commands.filter((c) => c.label.toLowerCase().includes(q.trim().toLowerCase())), [commands, q]);
  const set = useCallback((next: boolean) => {
    onOpenChange?.(next);
    if (open === undefined) setOwn(next);
    if (!next) { setQ(""); setActive(0); }
  }, [open, onOpenChange]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); set(!isOpen); }
      if (e.key === "Escape" && isOpen) set(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, set]);
  useEffect(() => {
    if (isOpen) {
      previous.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const f = requestAnimationFrame(() => input.current?.focus());
      return () => cancelAnimationFrame(f);
    }
    previous.current?.focus();
    previous.current = null;
  }, [isOpen]);
  if (!isOpen) return null;
  const run = (c?: Command) => { if (!c) return; set(false); c.run(); };
  return (
    <div className={s.paletteRoot}>
      <div className={s.scrim} onClick={() => set(false)} aria-hidden="true" />
      <Glass variant="card" className={s.palette} role="dialog" aria-modal="true" aria-label={placeholder}>
        <div className={s.paletteSearch}>
          <Icon name="search" size={20} />
          <input
            ref={input}
            className="t-body"
            value={q}
            placeholder={placeholder}
            onChange={(e) => { setQ(e.target.value); setActive(0); }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(list.length - 1, a + 1)); }
              if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
              if (e.key === "Enter") run(list[active]);
            }}
            role="combobox"
            aria-expanded="true"
            aria-controls="cmd-list"
            aria-activedescendant={list[active] ? `cmd-${list[active].id}` : undefined}
          />
          <kbd className={cx("t-caption", s.kbd)}>esc</kbd>
        </div>
        <ul id="cmd-list" role="listbox" className={s.paletteList}>
          {list.length === 0 && <li className={cx("t-body", s.paletteEmpty)}>{emptyLabel}</li>}
          {list.map((c, i) => (
            <li
              key={c.id}
              id={`cmd-${c.id}`}
              role="option"
              aria-selected={i === active}
              className={cx(s.paletteItem, i === active && s.paletteItemOn)}
              onMouseEnter={() => setActive(i)}
              onClick={() => run(c)}
            >
              {c.icon && <Icon name={c.icon} size={20} />}
              <span className="t-body">{c.label}</span>
              {c.hint && <span className={cx("t-caption", s.hint)}>{c.hint}</span>}
            </li>
          ))}
        </ul>
      </Glass>
    </div>
  );
}

/**
 * A centred dialog on a scrim: a title, what it has to say or ask, the actions. Escape and the scrim close it; focus
 * moves to the first `data-autofocus` control (else the first control), stays inside, and goes back where it was.
 * `tone="alert"` is for a question with a destructive answer (role alertdialog). It stays in the tree while it fades
 * out, so nothing cuts; a dialog over a drawer takes Escape for itself.
 */
export function Dialog({ open, title, children, actions, onClose, tone = "dialog", wide }: { open: boolean; title: ReactNode; children?: ReactNode; actions?: ReactNode; onClose: () => void; tone?: "dialog" | "alert"; wide?: boolean }) {
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const bodyId = useId();
  // Focus in when it opens, back out when it closes.
  useEffect(() => {
    if (!open) return;
    const back = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const f = requestAnimationFrame(() => {
      const first = panel.current?.querySelector<HTMLElement>("[data-autofocus]") ?? panel.current?.querySelector<HTMLElement>("button:not([disabled]), input:not([disabled]), select, textarea, a[href]");
      (first ?? panel.current)?.focus();
    });
    return () => { cancelAnimationFrame(f); back?.focus?.(); };
  }, [open]);
  // Leave the tree once the fade is over (a timer, so reduce motion and a missing animation both unmount it).
  useEffect(() => {
    if (open || !mounted) return;
    const t = setTimeout(() => setMounted(false), 200);
    return () => clearTimeout(t);
  }, [open, mounted]);
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    loopTab(e, panel.current);
  };
  if (!mounted || typeof document === "undefined") return null;
  return createPortal(
    <div className={cx(s.dialogRoot, !open && s.dialogClosing)}>
      <div className={s.dialogScrim} onClick={onClose} aria-hidden="true" />
      <div ref={panel} className={cx(s.dialog, wide && s.dialogWide)} role={tone === "alert" ? "alertdialog" : "dialog"} aria-modal="true" aria-labelledby={titleId} aria-describedby={children ? bodyId : undefined} tabIndex={-1} onKeyDown={onKey}>
        <h2 id={titleId} className="t-title-m">{title}</h2>
        {children && <div id={bodyId} className={s.dialogBody}>{children}</div>}
        {actions && <div className={s.dialogActions}>{actions}</div>}
      </div>
    </div>,
    document.body,
  );
}
