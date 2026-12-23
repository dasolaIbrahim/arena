// When the owners' walkthrough plays (owner, 23 Dec 2026, 02:24: "add walkthrough screen after the splash screen"): a new
// owner sees it once per browser (a flag in localStorage). Not a returning owner with a saved sign-up, not ?mode=login, not
// ?step=…. ?walkthrough=1 plays it again; ?fresh=1 (the hub's owner card) clears the flag, so the whole sequence plays.
import { START_KEY, type StartState } from "../data-start";
import { readLocal, writeLocal } from "../local-store";

export const WALK_KEY = "arena.m.walkthrough.v1";

export const walkSeen = (): boolean => readLocal<string>(WALK_KEY) === "seen";
export const markWalkSeen = (): void => writeLocal(WALK_KEY, "seen");
export const clearWalkSeen = (): void => writeLocal(WALK_KEY, null);

/** Decided once, when the start page opens. Reads the address and the browser, so only on the client. */
export function shouldWalk(params: URLSearchParams): boolean {
  if (typeof window === "undefined") return false;
  if (params.get("fresh") === "1") clearWalkSeen();
  if (params.get("walkthrough") === "1") return true;
  if (params.get("mode") === "login" || params.get("step")) return false;
  if (walkSeen()) return false;
  const saved = readLocal<StartState>(START_KEY);
  return !saved?.signedInAt;
}

/** Take the replay flag out of the address, so a reload on the sign-up doesn't play it again. */
export function dropWalkParam(): void {
  const u = new URL(location.href);
  if (!u.searchParams.has("walkthrough")) return;
  u.searchParams.delete("walkthrough");
  history.replaceState(history.state, "", u.pathname + u.search + u.hash);
}

/** After the walkthrough, focus goes to the page's heading, once it has drawn it (it may still be loading behind a skeleton). */
export function focusPageHeading(): void {
  const find = () => document.querySelector<HTMLElement>("main h1");
  const go = () => {
    // Leave focus alone if the owner has already moved it somewhere.
    const now = document.activeElement;
    if (now && now !== document.body && now !== document.documentElement) return true;
    const el = find();
    if (!el) return false;
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
    return true;
  };
  if (go()) return;
  const watch = new MutationObserver(() => { if (go()) watch.disconnect(); });
  watch.observe(document.body, { childList: true, subtree: true });
  window.setTimeout(() => watch.disconnect(), 4000);
}
