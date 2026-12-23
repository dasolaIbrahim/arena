// The website's pages by URL, for the names the bank shows between pages and the menu's current-page dot.
import { site } from "@arena/copy";

const L = site.links;

/** The page a path belongs to: its URL in the menu (help guides belong to Help), or null. */
export function pageOf(path: string): string | null {
  const p = path.endsWith("/") ? path : `${path}/`;
  if (p === L.home) return L.home;
  const hit = [L.players, L.owners, L.tournaments, L.about, L.help, L.privacy, L.terms].find((u) => p.startsWith(u));
  return hit ?? null;
}

/** The name shown under the pin while the bank covers the page: the menu's words, the footer's for the legal pages. */
export function pageName(path: string): string {
  const page = pageOf(path);
  const menu = site.menu.pages.find((m) => m.to === page);
  if (menu) return menu.label;
  const links: readonly { label: string; to: string }[] = site.footer.columns.flatMap((c): readonly { label: string; to: string }[] => c.links);
  const legal = links.find((l) => l.to === page);
  return legal?.label ?? site.loader.pageChange;
}
