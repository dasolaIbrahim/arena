// The console's rail: Overview on its own, then the queues (with their counts) and the records (docs/screens/admin_and_public.md).
// A03 Merchant approvals and A04 Tournament approvals are gone for good (owner, 22 Dec 2026: nothing an owner submits waits).
import type { IconName } from "@arena/icons";
import { en } from "@arena/copy";

export type AdminNavKey = keyof Omit<typeof en.admin.nav, "label" | "groups">;
export type QueueKey = "moderation" | "disputes";
export interface AdminNavItem { key: AdminNavKey; href: string; icon: IconName; /** Which queue's count sits beside it. */ count?: QueueKey; /** The `g` chord's second key. */ go: string }
export interface AdminNavGroup { key: keyof typeof en.admin.nav.groups; items: AdminNavItem[] }

export const ADMIN_NAV: AdminNavGroup[] = [
  { key: "console", items: [{ key: "overview", href: "/admin/overview", icon: "home", go: "o" }] },
  {
    key: "queues",
    items: [
      { key: "moderation", href: "/admin/moderation", icon: "gallery", count: "moderation", go: "m" },
      { key: "disputes", href: "/admin/disputes", icon: "location", count: "disputes", go: "d" },
    ],
  },
  {
    key: "records",
    items: [
      { key: "payments", href: "/admin/payments", icon: "card", go: "p" },
      { key: "people", href: "/admin/people", icon: "team", go: "u" },
      { key: "reports", href: "/admin/reports", icon: "chart", go: "r" },
    ],
  },
];
export const ADMIN_PAGES = ADMIN_NAV.flatMap((g) => g.items);

export const trimSlash = (p: string) => p.replace(/\/+$/, "") || "/";
export const isActive = (href: string, path: string) => trimSlash(path) === href || trimSlash(path).startsWith(`${href}/`);
/** The sign-in gate (A01) is `/admin` itself; everything under it is the console. */
export const isGate = (path: string) => trimSlash(path) === "/admin";
