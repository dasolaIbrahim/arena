import type { CSSProperties } from "react";
import { Icon, type IconName } from "./icons";
import s from "./tile.module.css";

const TAB_ICON: Record<string, IconName> = { Home: "home", Explore: "explore", Bookings: "bookings", Live: "live" };
/** Four tabs, icons only (owner, 18 Dec 2026: "this should be icon only"). Profile lives in the menu, shown by your avatar. */
export const TABS = ["Home", "Explore", "Bookings", "Live"] as const;

/** The floating glass tab bar (docs/04 §9): inset 12, pill, a quiet lens behind the active icon. Icons only, no labels. */
export function TabBar({ tabs, active, className, style }: { tabs: readonly string[]; active: number; className?: string; style?: CSSProperties }) {
  return (
    <nav className={`${s.glass} ${s.tabbar} ${className ?? ""}`} aria-label="Tabs" style={style}>
      <span className={s.lens} style={{ "--i": active } as CSSProperties} aria-hidden="true" />
      {tabs.map((t, i) => (
        <span key={t} className={`${s.tab} ${i === active ? s.tabOn : ""}`} aria-label={t} aria-current={i === active ? "page" : undefined}>
          <Icon name={TAB_ICON[t] ?? "home"} />
        </span>
      ))}
    </nav>
  );
}

/** The tile's photo in a brand container: cover-cropped and pulled toward the lit turf so the floodlight, not the sky, fills the frame. */
export function Photo({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={className}>
      <img src={src} alt={alt} width={1600} height={1065} className={s.photoImg} />
    </div>
  );
}
