// One element set among a headline's words: the hero's grammar, used by every display headline on the home (owner, 23
// Dec 2026, 10:38: "the hero text should be in the format of this section"; 11:19: "the rest of the display texts
// accross the rest of the landing page of arena website should also have some interesting elements"). A status pill,
// an icon pill, an icon chip, the app tile or the live dot, each meaning something for its section (site.ts, marks).
// Everything is in the headline's em, so a mark scales with its words: a pill is 0.88 em tall, with 0.3 em on the
// icon's side, 0.42 em after the word and 0.16 em between (owner, 11:17: "The padding for each batch is too
// tight/small making it look weird"), its word a third of the type. Dark, in one tone (owner, 10:39: "all the icons
// should all be in dark mode"): the raised surface and Chalk; only the hero's three status pills keep the Players
// hero's tones. Signal only in the live dot. No hooks, so the server home and the client hero both draw it.
import { AppIcon, StatusSymbol, type Status } from "@arena/brand";
import { Icon } from "@arena/ui-web";
import type { IconName } from "@arena/icons";
import h from "./home.module.css";

export type MarkLook =
  | { look: "status"; status: Status; label: string }
  | { look: "icon"; icon: IconName; label: string }
  | { look: "chip"; icon: IconName }
  | { look: "app" }
  | { look: "dot" };

/** `label` replaces the mark's own word (a figure filled in from the mocks). `tone="status"` gives a status pill its
 *  status tone (the hero); otherwise every mark is the dark raised tone. */
export function Mark({ mark, label, tone }: { mark: MarkLook; label?: string; tone?: "status" }) {
  switch (mark.look) {
    case "status":
      return (
        <span className={h.mark} data-look="pill" data-status={tone === "status" ? mark.status : undefined}>
          <StatusSymbol status={mark.status} pulse={mark.status === "live"} className={h.markSym} />
          <span className={h.markWord}>{label ?? mark.label}</span>
        </span>
      );
    case "icon":
      return (
        <span className={h.mark} data-look="pill">
          <Icon name={mark.icon} className={h.markSym} />
          <span className={h.markWord}>{label ?? mark.label}</span>
        </span>
      );
    case "chip":
      return (
        <span className={h.mark} data-look="chip">
          <Icon name={mark.icon} className={h.markIcon} />
        </span>
      );
    case "app":
      return (
        <span className={h.mark} data-look="app">
          <AppIcon radius={17} outline className={h.markApp} />
        </span>
      );
    case "dot":
      return (
        <span className={h.mark} data-look="chip">
          <StatusSymbol status="live" pulse className={h.markIcon} />
        </span>
      );
  }
}
