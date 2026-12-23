// The help search: a client-side match over each guide's title and summary, nothing else. A word in the query matches
// the start of a word in the guide ("pay" finds "payment" and "pay"), a trailing "s" is forgiven ("teams" finds "team"),
// and every word must match. Titles count more than summaries; ties keep the guides' own order.
import type { GuideMeta } from "./data";

const fold = (text: string) =>
  text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const words = (text: string) => (text ? text.split(" ") : []);

function hits(token: string, haystack: string[]): boolean {
  const stem = token.length > 3 && token.endsWith("s") ? token.slice(0, -1) : null;
  return haystack.some((w) => w.startsWith(token) || (stem !== null && w.startsWith(stem)));
}

export function searchGuides(guides: readonly GuideMeta[], query: string): GuideMeta[] {
  const all = words(fold(query));
  // A lone letter ("s" from "what's") says nothing, unless it is all that was typed.
  const tokens = all.length > 1 ? all.filter((t) => t.length > 1) : all;
  if (tokens.length === 0) return [];
  const scored: { guide: GuideMeta; score: number; order: number }[] = [];
  guides.forEach((guide, order) => {
    const title = words(fold(guide.title));
    const summary = words(fold(guide.summary));
    let score = 0;
    for (const t of tokens) {
      if (hits(t, title)) score += 3;
      else if (hits(t, summary)) score += 1;
      else return;
    }
    if (fold(guide.title).startsWith(tokens.join(" "))) score += 2;
    scored.push({ guide, score, order });
  });
  return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((s) => s.guide);
}
