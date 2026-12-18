// The fake realtime feed (docs/08): random Live changes every 20 to 40 s, plus the events a merchant action causes. Events also
// cross browser tabs through BroadcastChannel, so "owner marks in use → the player's map updates" demos on two tabs.
import type { Channel, RealtimeEvent, Unsubscribe } from "@arena/api";

type Listener = { channel: Channel; cb: (e: RealtimeEvent) => void };
const listeners = new Set<Listener>();
const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("arena.realtime") : undefined;

function deliver(e: RealtimeEvent) {
  for (const l of listeners) {
    if (l.channel === "arenas") l.cb(e);
    else if (e.type === "arena.changed" && l.channel === `arena:${e.arenaId}`) l.cb(e);
  }
}
bc?.addEventListener("message", (m: MessageEvent<RealtimeEvent>) => deliver(m.data));

/** Publish to this tab and every other open tab. */
export function emit(e: RealtimeEvent): void {
  deliver(e);
  bc?.postMessage(e);
}

export function subscribe(channel: Channel, cb: (e: RealtimeEvent) => void): Unsubscribe {
  const l = { channel, cb };
  listeners.add(l);
  return () => listeners.delete(l);
}

let timer: ReturnType<typeof setTimeout> | undefined;
/** Random Live changes for a demo that feels alive. `pick` returns the next change (the mock client owns the arena state). */
export function startAmbient(pick: () => RealtimeEvent | undefined): () => void {
  const tick = () => {
    const e = pick();
    if (e) emit(e);
    timer = setTimeout(tick, 20000 + Math.random() * 20000);
  };
  timer = setTimeout(tick, 20000 + Math.random() * 20000);
  return () => clearTimeout(timer);
}
