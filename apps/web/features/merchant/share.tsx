"use client";
// Sharing from the desk (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to
// anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)"). One dialog for
// the whole desk: a screen calls openShare(item) and the host in the shell shows the card that will go, its words and
// link, then Copy link, Save image and Share. Items are worded by @arena/mocks (TODO(api): GET /share/:kind/:id); a
// thing the demo's build never drew (a tournament made on the desk, a new arena) gets its kind's card on the link.
import { useSyncExternalStore } from "react";
import { shareUrl, type ShareItem } from "@arena/api";
import { en } from "@arena/copy";
import { shareFallback, shareItem } from "@arena/mocks";
import { ShareDialog } from "@arena/ui-web";

const S = en.share;

// ── The one open dialog, outside React so any screen (or a toast's action) can open it
let state: { open: boolean; item: ShareItem | null } = { open: false, item: null };
const subs = new Set<() => void>();
const set = (next: typeof state) => { state = next; subs.forEach((f) => f()); };
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
const SERVER = { open: false, item: null };

/** Show the share dialog for one item. */
export function openShare(item: ShareItem) { set({ open: true, item }); }
export function closeShare() { set({ ...state, open: false }); }

/** Mounted once in the shell. */
export function DeskShareHost() {
  const { open, item } = useSyncExternalStore(subscribe, () => state, () => SERVER);
  return <ShareDialog open={open} item={item} onClose={closeShare} />;
}

// ── Wording for what the desk shares

/**
 * A tournament (its invite, with how to join) or its results (the bracket or the table). The demo's own tournaments
 * have their cards; one made on the desk is worded here and shows its kind's card until the server draws its own.
 */
export function tournamentShare(t: { id: string; name: string }, kind: "tournament" | "results" = "tournament"): ShareItem {
  const known = shareItem(kind, t.id);
  if (known) return known;
  const results = kind === "results";
  return {
    ...shareFallback(kind),
    id: t.id,
    url: shareUrl(kind, t.id),
    title: results ? S.results.title(t.name) : t.name,
    text: results ? en.merchantWeb.tournamentDesk.manage.bracket.shareText(t.name) : en.tournaments.run.inviteMessage(t.name, "").trim(),
    action: { label: results ? S.results.action : S.tournament.action, path: `/phone/tournaments/${t.id}` },
  };
}

/** An arena just listed: live at once, so its link goes out now with the kind's card until its own is drawn. */
export function arenaShare(a: { slug: string; name: string; area: string }): ShareItem {
  return {
    ...shareFallback("arena"),
    id: a.slug,
    url: shareUrl("arena", a.slug),
    title: S.arena.title(a.name, a.area),
    text: S.arena.text(a.name, a.area),
    action: { label: S.arena.action, path: "/phone/" },
  };
}
