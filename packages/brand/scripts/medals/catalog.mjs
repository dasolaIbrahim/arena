// The awards to render: every badge and accolade, read from the same sources the screens use, so the art never drifts
// from the product. Badges and their drawings come from packages/mocks/src/fixtures.game.ts (BADGES, ACCOLADE_ART),
// the medal drawings from packages/ui-native/src/game.tsx (DRAWN, FROM_ICONS) and the icon set from
// packages/icons/src/index.ts (ICONS). Those files are TypeScript with extensionless imports, so this reads the object
// literals out of the source text and evaluates them with the icon helpers (the same four the sources define).
// Colours come from tokens/tokens.json `medal` (a face and icon per category, a band per tier).
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");
const read = (p) => readFileSync(resolve(ROOT, p), "utf8");

// ── The icon helpers, as packages/icons/src/index.ts and game.tsx define them (24 grid, arcs for rounded corners). ──
const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rect = (x, y, w, h, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const p = (d) => ({ d });
const dot = (cx, cy, r = 1.25) => ({ d: circle(cx, cy, Math.max(r, 1.25)), fill: true });
const ring = circle(12, 12, 8.5);
const court = rect(2.5, 5.5, 19, 13);

/** The object literal that follows `marker` in `src`, by brace matching (strings and comments skipped). */
function literalAfter(src, marker) {
  const at = src.indexOf(marker);
  if (at < 0) throw new Error(`medals: "${marker}" not found; the source changed shape`);
  let i = src.slice(at + marker.length).search(/[[{]/) + at + marker.length, depth = 0, start = i, q = null;
  for (; i < src.length; i++) {
    const ch = src[i];
    if (q) { if (ch === "\\") i++; else if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { q = ch; continue; }
    if (ch === "/" && src[i + 1] === "/") { i = src.indexOf("\n", i); continue; }
    if (ch === "/" && src[i + 1] === "*") { i = src.indexOf("*/", i) + 1; continue; }
    if (ch === "{" || ch === "[") depth++;
    if (ch === "}" || ch === "]") { depth--; if (depth === 0) return src.slice(start, i + 1); }
  }
  throw new Error(`medals: unbalanced literal after "${marker}"`);
}
const evaluate = (lit) => new Function("circle", "rect", "p", "dot", "ring", "court", `return (${lit});`)(circle, rect, p, dot, ring, court);

const fixtures = read("packages/mocks/src/fixtures.game.ts");
const game = read("packages/ui-native/src/game.tsx");
const icons = read("packages/icons/src/index.ts");

const ICONS = evaluate(literalAfter(icons, "export const ICONS ="));
const DRAWN = evaluate(literalAfter(game, "const DRAWN ="));
const FROM_ICONS = evaluate(literalAfter(game, "const FROM_ICONS ="));
const BADGES = evaluate(literalAfter(fixtures, "export const BADGES: readonly BadgeDef[] ="));
const ACCOLADE_ART = evaluate(literalAfter(fixtures, "export const ACCOLADE_ART"));

/** A drawing's parts (24 grid): [{ d, fill?, reach?, proud?, hole?, polish? }]. The medal draws its own versions of a
 *  few (MEDAL_GLYPHS), with the detail an award has room for and the category's surprise; the rest are the shared ones. */
export function glyphParts(name) {
  const parts = MEDAL_GLYPHS[name] ?? (DRAWN[name] ?? ICONS[FROM_ICONS[name]])?.map((x) => ({ d: x.d, fill: !!x.fill }));
  if (!parts) throw new Error(`medals: no drawing for glyph "${name}"`);
  return parts;
}

// ── The medal's drawings: the brand icon rules (24 grid, stroke 1.75 scaled with the drawing, round caps and joins,
//    radius 2 on rectangles, dots r ≥ 1.25), more detail where an award has room, and one surprise per category, small,
//    inside the drawing (owner, 22 Dec 2026, about 15:35: "the surprise doesn't always have to come from the brand itself"):
//      games        the centre circle is cut right through the slab: the ground shows through it (hole)
//      habits       the line runs past its own frame: the tick out of the calendar, the hand out of the clock, the
//                   floodlight's beam out of its lamp
//      explore      the pin's own dot, lit Signal (designs.js: the one surprise that is the brand)
//      squad        one part stands proud of the rest and crosses the hairline ring (proud, reach: "ring")
//      tournaments  the final line runs off the face and over the rim, the game goes on past the edge (reach: "edge")
//      accolades    the drawing is the one satin-polished piece in the set, on the matte face (polish)
//    A part's reach: none stays on the face, "ring" crosses the hairline ring to the rim, "edge" runs over the rim.
const MEDAL_GLYPHS = {
  pitch: [
    p(court), p("M12 5.5v13"), p(circle(12, 12, 2.9)), p("M2.5 8.5h3.75v7H2.5M21.5 8.5h-3.75v7h3.75"),
    { d: circle(12, 12, 2.9), hole: true },
  ],
  week: [p(rect(3.5, 5, 17, 15.5)), p("M3.5 10h17M8 3v4M16 3v4"), p("M8.75 15.25l2.25 2.25L23.75 4")],
  card: [p(rect(6.5, 3, 11, 18)), p("M9.25 12.25l2 2L21.25 2.8")],
  clock: [p(ring), p("M12 1.5V12l3 2")],
  floodlights: [p(rect(5.5, 3, 13, 7)), dot(9, 6.5), dot(15, 6.5), p("M12 10v10.5M8.5 20.5h7"), p("M15 6.5L20.5 18")],
  team: [
    p(circle(9, 8.5, 3)), p("M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8"),
    { d: "M15.5 5.8a3 3 0 010 5.4", proud: true }, { d: "M17 14.4c3.2 1 5.6 4 7.4 10.4", proud: true, reach: "ring" },
  ],
  invite: [p(circle(10, 8.5, 3.5)), p("M3.5 20c.7-3.4 3.3-5.5 6.5-5.5s5.8 2.1 6.5 5.5"), { d: "M18.5 5.5v5", proud: true }, { d: "M16 8h16", proud: true, reach: "ring" }],
  chat: [p("M5.5 4.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h-1a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z"), { d: "M6.5 20L-1 27.5", proud: true, reach: "ring" }],
  bracket: [p("M3 5.5h5.5a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3M9.5 12h4.5"), p(rect(14, 9, 7, 6)), { d: "M21 12H48", reach: "edge" }],
  podium: [p("M9 20.5V9.5h6v11M3.5 20.5v-6.5H9M15 13.5h5.5v7"), dot(12, 5.25), { d: "M-24 20.5H48", reach: "edge" }],
  medal: [p(circle(12, 15, 5)), { d: "M10.5 10.5L4.4 -6.9M13.5 10.5l6.1-17.4", reach: "edge" }],
  whistle: [p(circle(8.5, 14.5, 5)), p("M11 10.2V9.5h9.5v4.25H13.4"), dot(8.5, 14.5), { d: "M5 11L-6 -2", reach: "edge" }],
  star: [{ d: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z", fill: true, polish: true }],
  goal: [{ d: "M3 19V7h18v12", polish: true }, { d: "M3 13h18M9 7v12M15 7v12", polish: true }],
  shield: [{ d: "M12 3.5 19 6v5.5c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6z", polish: true }, { d: "M9 12l2.2 2.2L15.5 10", polish: true }],
  trophy: [
    { d: "M7.5 4h9v5a4.5 4.5 0 0 1-9 0z", polish: true },
    { d: "M7.5 6H5.5a2 2 0 0 0 2.3 3.3M16.5 6h2a2 2 0 0 1-2.3 3.3M12 13.5V17M8.5 20.5h7M9.5 20.5c0-2 1.1-3.5 2.5-3.5s2.5 1.5 2.5 3.5", polish: true },
  ],
};

// ── One shape and one brand colour per category (designs.js; owner, 22 Dec 2026, about 14:58: "all the badges should be
//    in our brand colors, each categroy per shape and brand color"). The tier shows only in the band round the face.
export const DESIGNS = ["games", "habits", "explore", "squad", "tournaments", "accolades"];
export const ACCOLADES = ["mvp", "topScorer", "cleanSheets", "champions"];
/** Accolades are counted, not tiered: they take the top step. */
export const ACCOLADE_TIER = "signal";
/** Count milestones (a badge whose fixture art is `{ number }`: 10, 25, 50, 100 games) carry the number itself in Sora
 *  ExtraBold, cut in like an icon, with no word (the lead's call, 22 Dec 2026, about 15:10: "four identical medals in one
 *  row defeat the cabinet"). Set NUMERALS to false to give them the family's drawing (NUMBER_GLYPH) instead. */
export const NUMERALS = true;
export const NUMBER_GLYPH = "pitch";
/** The month's challenge medal (ChallengeCard at 72 pt: "play 8 games before the month ends") is a games award: the
 *  games hexagon with the month's three letters cut in like the counts, in the card's chalk band (22 Dec 2026, closing
 *  the flat "DEC" disc the gamification agent flagged). All twelve share one letter size, the widest sets it, and
 *  nothing is cut through. Cell size only: the card is the one place it shows. */
export const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MONTH = { family: "games", tier: "chalk", sizes: ["cell"], numberFit: MONTHS, cut: false };

export function catalog() {
  const rows = [
    ...BADGES.map((b) => ({ id: b.id, family: b.group, tier: b.tier, art: b.art })),
    ...ACCOLADES.map((k) => ({ id: k, family: "accolades", tier: ACCOLADE_TIER, art: { glyph: ACCOLADE_ART[k] } })),
  ];
  const awards = rows.map((r) => {
    const base = { id: r.id, family: r.family, tier: r.tier };
    if ("number" in r.art && NUMERALS) return { ...base, number: String(r.art.number) };
    const glyph = "glyph" in r.art ? r.art.glyph : NUMBER_GLYPH;
    return { ...base, glyph, parts: glyphParts(glyph) };
  });
  return [...awards, ...MONTHS.map((mo) => ({ id: `month_${mo.toLowerCase()}`, ...MONTH, number: mo }))];
}

/** The medal colours from tokens/tokens.json (`medal`), references resolved. */
export function colours() {
  const tokens = JSON.parse(read("tokens/tokens.json"));
  const get = (path) => path.split(".").reduce((o, k) => o?.[k], tokens);
  const res = (v) => (typeof v === "string" ? v.replace(/^\{([^}]+)\}$/, (_, ref) => res(get(ref))) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, res(x)])) : v);
  if (!tokens.medal?.family) throw new Error("medals: tokens/tokens.json has no `medal.family` group");
  return res(tokens.medal);
}

/** One award's paint: its family's face and icon, the band for its tier, the lit dot, the locked cast. */
export function paint(m, palette = colours()) {
  const f = palette.family[m.family];
  return { face: f.face, icon: f.icon, band: f.band[m.tier], accent: palette.accent, cast: palette.cast.locked };
}
/** The top tier's edge is reeded like a coin's: the tier shows as craft, not colour alone. */
export const reeded = (m) => m.tier === "signal";
