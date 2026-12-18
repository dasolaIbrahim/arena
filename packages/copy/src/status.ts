import type { Arena } from "@arena/api";
import { en } from "./en";

/** The words beside an arena's status symbol ("Live · 8 playing"). */
export function statusLine(a: Pick<Arena, "status" | "liveCount">): string {
  switch (a.status) {
    case "live": return en.status.live(a.liveCount);
    case "full": return en.status.full;
    case "ask": return en.status.ask;
    case "closed": return en.status.closed;
    default: return en.status.available;
  }
}
