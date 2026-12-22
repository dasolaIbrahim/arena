"use client";
// The console's keyboard (docs/screens/admin_and_public.md): j/k move the cursor over a queue, Enter opens, a · r · e act,
// x selects for a bulk action, Escape clears. Every key is also a visible button; the cursor is always a focused row, so
// focus is always visible. Keys are off while typing in a field and while any dialog, drawer or the palette is open.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

const TEXT_INPUTS = new Set(["text", "search", "email", "tel", "url", "number", "password", "date"]);
/** The target takes typed text (a checkbox or radio does not, so the queue keys still work from one). */
export const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || (t instanceof HTMLInputElement && TEXT_INPUTS.has(t.type)));
const onControl = (t: EventTarget | null) => t instanceof HTMLElement && !!t.closest("button, a[href], input, select, textarea, [role=button], [role=switch], [role=menuitem], [role=option]");

/** A dialog, drawer or the palette is open (a closed drawer stays in the tree, hidden and inert). */
export function modalOpen(): boolean {
  if (typeof document === "undefined") return false;
  return [...document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]')].some((el) => !el.closest('[aria-hidden="true"], [inert]'));
}

export interface QueueKeyHandlers { onOpen?: (id: string) => void; onA?: (id: string) => void; onR?: (id: string) => void; onE?: (id: string) => void; onX?: (id: string) => void; onEscape?: () => void }

/**
 * The cursor over a queue of `ids`. Rows take `rowProps(id)` (a data attribute, roving tabindex, focus tracking); the hook
 * focuses the row it moves to, so the keyboard cursor and the focus ring are one thing.
 */
export function useQueueKeys(ids: readonly string[], handlers: QueueKeyHandlers, enabled = true) {
  const [picked, setPicked] = useState<string | null>(null);
  const current = picked && ids.includes(picked) ? picked : (ids[0] ?? null);
  const h = useRef(handlers);
  useEffect(() => { h.current = handlers; });

  const focusRow = useCallback((id: string) => {
    const el = document.querySelector<HTMLElement>(`[data-qid="${CSS.escape(id)}"]`);
    if (!el) return;
    el.focus({ preventScroll: true });
    el.scrollIntoView({ block: "nearest" });
  }, []);
  const setActive = useCallback((id: string | null, focus = false) => {
    setPicked(id);
    if (id && focus) focusRow(id);
  }, [focusRow]);

  useEffect(() => {
    if (!enabled) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.defaultPrevented) return;
      if (isTyping(e.target) || modalOpen()) return;
      const inRow = e.target instanceof HTMLElement && !!e.target.closest("[data-qid]");
      const i = current ? ids.indexOf(current) : -1;
      const move = (d: number) => {
        const next = ids[Math.max(0, Math.min(ids.length - 1, i + d))];
        if (!next) return;
        e.preventDefault();
        setPicked(next);
        focusRow(next);
      };
      const act = (fn?: (id: string) => void) => {
        if (!current || !fn) return;
        e.preventDefault();
        fn(current);
      };
      switch (e.key) {
        case "j": return move(1);
        case "k": return move(-1);
        case "ArrowDown": if (inRow) move(1); return;
        case "ArrowUp": if (inRow) move(-1); return;
        case "Enter": if (!onControl(e.target)) act(h.current.onOpen); return;
        case "a": return act(h.current.onA);
        case "r": return act(h.current.onR);
        case "e": return act(h.current.onE);
        case "x": return act(h.current.onX);
        case "Escape": h.current.onEscape?.(); return;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, ids, current, focusRow]);

  const rowProps = useCallback((id: string) => ({ "data-qid": id, tabIndex: id === current ? 0 : -1, onFocus: () => setPicked(id) }), [current]);
  return { active: current, setActive, rowProps, focusRow };
}

/**
 * Around a DataTable: j and k become the table's own arrow keys (the row keeps the focus ring), x ticks the focused row's
 * checkbox. The table's Enter already opens the row.
 */
export function TableKeys({ children, className }: { children: ReactNode; className?: string }) {
  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
    const tr = (e.target as HTMLElement).closest("tr");
    if (!tr) return;
    if (e.key === "j" || e.key === "k") {
      e.preventDefault();
      tr.dispatchEvent(new KeyboardEvent("keydown", { key: e.key === "j" ? "ArrowDown" : "ArrowUp", bubbles: true, cancelable: true }));
    } else if (e.key === "x") {
      e.preventDefault();
      tr.querySelector<HTMLInputElement>('input[type="checkbox"]')?.click();
    }
  };
  return <div className={className} onKeyDown={onKeyDown}>{children}</div>;
}
