import { ICONS, type IconName } from "@arena/icons";
import { Icon } from "@arena/ui-web";
import { Section } from "./Section";
import s from "./ks.module.css";

const GROUPS: Array<[string, IconName[]]> = [
  ["Navigation", ["home", "search", "map", "list", "filter", "tournaments", "live", "notifications", "profile", "bookings"]],
  ["Sports, courts from above", ["pitch", "pitch11", "basketball", "tennis", "volleyball", "padel", "track", "pool"]],
  ["Amenities", ["floodlights", "showers", "parking", "tuck_shop", "seating", "cctv", "accessible", "verified", "location", "changing_rooms", "water"]],
  ["Utility", (Object.keys(ICONS) as IconName[]).filter((n) => ["menu", "back", "chevron", "down", "close", "plus", "minus", "check", "share", "scan", "heart", "team", "info", "alert", "clock", "calendar", "camera", "offline", "star", "starOutline"].includes(n))],
];

export function Icons() {
  return (
    <Section id="icons" title="Icons" note="24 grid · stroke 1.75 · radius 2 · dots 1.25 · 16 / 20 / 24 / 32">
      {GROUPS.map(([group, names]) => (
        <div key={group} className={s.iconGroup}>
          <h3 className={`t-label ${s.groupLabel}`}>{group}</h3>
          <ul className={s.iconGrid}>
            {names.map((n) => (
              <li key={n} className={s.iconCell}>
                <Icon name={n} size={32} />
                <Icon name={n} size={24} />
                <Icon name={n} size={16} />
                <span className={`t-caption ${s.cap}`}>{n.replace("_", " ")}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Section>
  );
}
