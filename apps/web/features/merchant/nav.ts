// The dashboard's nav, in the three groups from en.merchantWeb.nav (Run the pitch · Grow · Account). W03, W04 and
// W08–W16 are batch 5b: their items stay in place and open a "Coming in the next batch" panel (ComingSoon).
import type { IconName } from "@arena/icons";
import { en } from "@arena/copy";

export type NavKey = keyof Omit<typeof en.merchantWeb.nav, "label" | "groups">;
export interface NavItem { key: NavKey; href: string; icon: IconName }
export interface NavGroup { key: keyof typeof en.merchantWeb.nav.groups; items: NavItem[] }

export const NAV: NavGroup[] = [
  {
    key: "run",
    items: [
      { key: "overview", href: "/m", icon: "home" },
      { key: "arenas", href: "/m/arenas", icon: "pitch" },
      { key: "availability", href: "/m/availability", icon: "clock" },
      { key: "bookings", href: "/m/bookings", icon: "bookings" },
      { key: "policies", href: "/m/policies", icon: "document" },
    ],
  },
  {
    key: "grow",
    items: [
      { key: "tournaments", href: "/m/tournaments", icon: "tournaments" },
      { key: "reviews", href: "/m/reviews", icon: "star" },
      { key: "feed", href: "/m/feed", icon: "live" },
      { key: "analytics", href: "/m/analytics", icon: "chart" },
      { key: "referrals", href: "/m/referrals", icon: "team" },
    ],
  },
  {
    key: "account",
    items: [
      { key: "payouts", href: "/m/payouts", icon: "card" },
      { key: "blocked", href: "/m/blocked", icon: "team" },
      { key: "badge", href: "/m/badge", icon: "verified" },
      { key: "settings", href: "/m/settings", icon: "settings" },
    ],
  },
];

export const trimSlash = (p: string) => p.replace(/\/+$/, "") || "/";
/** Overview matches only itself; every other item also owns the pages under it (/m/arenas/new lights Arenas). */
export const isActive = (href: string, path: string) => (href === "/m" ? trimSlash(path) === "/m" : trimSlash(path) === href || trimSlash(path).startsWith(`${href}/`));
