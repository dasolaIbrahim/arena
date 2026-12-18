import { Logo } from "@arena/brand";
import { PhoneFrame } from "../PhoneFrame";
import type { TileData } from "../data";
import { Icon, type IconName } from "./icons";
import s from "./tile.module.css";

/** Tile-only: the signed-in player. Phase 2 reads this from the mock API (me). */
const ME = { name: "Tobi Adeyemi", avatar: "/tiles/avatar.jpg" };

/** Four quick actions: the things a player does most, one tap each. */
const QUICK: { label: string; icon: IconName }[] = [
  { label: "Book", icon: "plus" },
  { label: "Join a game", icon: "team" },
  { label: "Check in", icon: "scan" },
  { label: "Invite", icon: "share" },
];

/** Everything else, in three quiet groups. A trailing value only where it tells you something. */
const GROUPS: { label: string; value?: string; toggle?: boolean }[][] = [
  [{ label: "Your teams" }, { label: "Favourite arenas" }, { label: "Payments", value: "Paystack" }],
  [{ label: "Dark mode", toggle: true }, { label: "Notifications" }, { label: "Help" }],
  [{ label: "List your arena", value: "For owners" }],
];

/**
 * Menu (owner, 18 Dec 21:00): opened from the menu button on Home, closed from the same corner. You first, as your own photo, then four
 * quick actions, then the rest of the app in grouped rows. No outlines: each group is one step up in surface, rows split by a
 * hairline. No tab bar here; the page covers the app the way a sheet would.
 */
export function Menu(_: { data: TileData }) {
  return (
    <PhoneFrame>
      <div className={s.screen}>
        <header className={s.homeHead}>
          <Logo size={28} />
          <a className={s.iconBtn} href="#home" aria-label="Close menu">
            <Icon name="close" />
          </a>
        </header>

        <a className={s.meRow} href="#profile">
          <img className={s.avatar} src={ME.avatar} alt="" width={56} height={56} />
          <span className={s.meText}>
            <span className="t-title-m">{ME.name}</span>
            <span className={`t-caption ${s.stone}`}>View profile</span>
          </span>
          <Icon name="chevron" size={20} className={s.stone} />
        </a>

        <nav className={s.quick} aria-label="Quick actions">
          {QUICK.map((q) => (
            <a key={q.label} className={s.quickItem} href={`#${q.icon}`}>
              <span className={s.quickIcon}>
                <Icon name={q.icon} />
              </span>
              <span className="t-caption">{q.label}</span>
            </a>
          ))}
        </nav>

        {GROUPS.map((g, gi) => (
          <ul key={gi} className={s.group}>
            {g.map((row) => (
              <li key={row.label}>
                {row.toggle ? (
                  /* The theme switch (owner, 18 Dec 2026): dark now; light arrives later behind the same switch. */
                  <span className={s.groupRow}>
                    <span className="t-body">{row.label}</span>
                    <span className={s.switch} role="switch" aria-checked="true" aria-label={row.label} tabIndex={0}>
                      <span className={s.knob} />
                    </span>
                  </span>
                ) : (
                  <a className={s.groupRow} href="#menu">
                    <span className="t-body">{row.label}</span>
                    {row.value && <span className={`t-body ${s.stone} ${s.rowValue}`}>{row.value}</span>}
                    <Icon name="chevron" size={18} className={s.stone} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </PhoneFrame>
  );
}
