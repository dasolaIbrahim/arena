// Writes the studio's SVG redraws of the Live Pin into brand/svg from the brand book's construction drawing
// (docs/15_brand_final.md §1). Same numbers as src/web.tsx; keep them in step. These files are stand-ins until
// 07_Final_Assets/logos, status and pins arrive, which keep the same filenames.
// Run: node packages/brand/scripts/build-svg.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = resolve(here, "../../../brand/svg");
mkdirSync(out, { recursive: true });

const P = { black: "#0A0B0A", night: "#0F3B2B", pitch: "#1F9D63", live: "#22E27A", chalk: "#F3F1EA", amber: "#F5A524", stone: "#8A918D", red: "#E5484D" };
const HEAD = "M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L24 46.5L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z";
const BOX = { x: 6, y: 1.25, w: 38.75, h: 45.25 };
const DOT = { cx: 40.5, cy: 5.5, r: 4.25, ring: 6.5 };
const WIN = { x: 13, y: 11, w: 22, h: 13 };

const glyph = (status) => {
  const { cx, cy } = DOT;
  const g = P.black;
  switch (status) {
    case "live":
      return `<circle cx="${cx}" cy="${cy}" r="2.3" fill="none" stroke="${g}" stroke-width="1.1"/><circle cx="${cx}" cy="${cy}" r="0.9" fill="${g}"/>`;
    case "booked":
      return `<path d="M38.5 5.6L39.9 7L42.6 4.1" fill="none" stroke="${g}" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    case "full":
      return `<rect x="38.65" y="6" width="1" height="1.7" rx=".3" fill="${g}"/><rect x="40" y="5" width="1" height="2.7" rx=".3" fill="${g}"/><rect x="41.35" y="4" width="1" height="3.7" rx=".3" fill="${g}"/>`;
    case "ask":
      return `<path d="M39.3 4.4C39.3 3.4 39.9 2.9 40.6 2.9C41.3 2.9 41.8 3.4 41.8 4.1C41.8 5 40.5 5.1 40.5 6.1" fill="none" stroke="${g}" stroke-width="1.1" stroke-linecap="round"/><circle cx="40.5" cy="7.6" r=".6" fill="${g}"/>`;
    case "closed":
      return `<rect x="38.3" y="4.9" width="4.4" height="1.2" rx=".6" fill="${g}"/>`;
    default:
      return "";
  }
};
const DISC = { live: P.live, booked: P.pitch, full: P.amber, ask: P.stone, closed: P.red };

const shoulder = (status, dotFill) => {
  const { cx, cy, r } = DOT;
  if (!status) return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${dotFill}"/>`;
  if (status === "available") return `<circle cx="${cx}" cy="${cy}" r="3.45" fill="none" stroke="${P.pitch}" stroke-width="1.6"/>`;
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${DISC[status]}"/>${glyph(status)}`;
};

const court = (sport) => {
  const { x, y, w, h } = WIN;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const a = `fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"`;
  const outer = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" ${a}/>`;
  const mid = `<path d="M${cx} ${y}V${y + h}" ${a}/>`;
  switch (sport) {
    case "football":
      return `${outer}${mid}<circle cx="${cx}" cy="${cy}" r="2.6" ${a}/><path d="M${x} ${y + 3.5}H${x + 4}V${y + h - 3.5}H${x} M${x + w} ${y + 3.5}H${x + w - 4}V${y + h - 3.5}H${x + w}" ${a}/>`;
    case "football11":
      return `${outer}${mid}<circle cx="${cx}" cy="${cy}" r="2.2" ${a}/><path d="M${x} ${y + 2.5}H${x + 5}V${y + h - 2.5}H${x} M${x + w} ${y + 2.5}H${x + w - 5}V${y + h - 2.5}H${x + w}" ${a}/>`;
    case "basketball":
      return `${outer}${mid}<circle cx="${cx}" cy="${cy}" r="2.2" ${a}/><path d="M${x} ${y + 3}H${x + 5.5}V${y + h - 3}H${x} M${x + w} ${y + 3}H${x + w - 5.5}V${y + h - 3}H${x + w}" ${a}/><path d="M${x + 5.5} ${cy - 2.4}A2.4 2.4 0 0 1 ${x + 5.5} ${cy + 2.4} M${x + w - 5.5} ${cy - 2.4}A2.4 2.4 0 0 0 ${x + w - 5.5} ${cy + 2.4}" ${a}/>`;
    case "tennis":
      return `${outer}<path d="M${cx} ${y - 1}V${y + h + 1}" ${a}/><path d="M${x + 5.5} ${y}V${y + h} M${x + w - 5.5} ${y}V${y + h}" ${a}/><path d="M${x + 5.5} ${cy}H${x + w - 5.5}" ${a}/>`;
    case "volleyball":
      return `${outer}<path d="M${cx} ${y - 1.5}V${y + h + 1.5}" ${a}/><path d="M${x + 7.5} ${y}V${y + h} M${x + w - 7.5} ${y}V${y + h}" ${a}/>`;
    case "padel":
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" ${a.replace('stroke-width="1.6"', 'stroke-width="2"')}/>${mid}<path d="M${x + 3.5} ${y}V${y + h} M${x + w - 3.5} ${y}V${y + h}" ${a}/><path d="M${x} ${cy}H${x + 3.5} M${x + w - 3.5} ${cy}H${x + w}" ${a}/>`;
    case "track":
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" ${a}/><rect x="${x + 4}" y="${y + 3.25}" width="${w - 8}" height="${h - 6.5}" rx="${(h - 6.5) / 2}" ${a}/>`;
    case "swimming":
      return `${outer}<path d="M${x} ${y + 3.25}H${x + w} M${x} ${cy}H${x + w} M${x} ${y + h - 3.25}H${x + w}" ${a} stroke-dasharray="1.6 1.4"/>`;
  }
};

/** The pin group on the 48 grid. Holes (pitch cut, dot ring, court lines) are a mask, so they show the ground. */
const pin = ({ fill, status, dotFill, sport, id }) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="-2" width="48" height="50">` +
  `<path d="${HEAD}" fill="#fff"/>` +
  (sport ? court(sport) : `<rect x="12" y="10.5" width="24" height="14" rx="7" fill="#000"/>`) +
  `<circle cx="${DOT.cx}" cy="${DOT.cy}" r="${DOT.ring}" fill="#000"/></mask>` +
  `<path d="${HEAD}" fill="${fill}" mask="url(#${id})"/>` +
  (sport ? "" : `<rect x="16.5" y="15" width="15" height="5" rx="2.5" fill="${fill}"/>`) +
  shoulder(status, dotFill ?? fill);

const svg = (body, viewBox = `${BOX.x} ${BOX.y} ${BOX.w} ${BOX.h}`, extra = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}"${extra}>${body}</svg>\n`;

const files = {};
// Plain mark: primary colour versions. "dark" = chalk pin with the live dot, for Black or Night grounds. "light" = black pin with the live dot, for Chalk.
files["pin-mark-dark.svg"] = svg(pin({ fill: P.chalk, dotFill: P.live, id: "m" }));
files["pin-mark-light.svg"] = svg(pin({ fill: P.black, dotFill: P.live, id: "m" }));
files["pin-mark-mono-dark.svg"] = svg(pin({ fill: P.chalk, dotFill: P.chalk, id: "m" }));
files["pin-mark-mono-light.svg"] = svg(pin({ fill: P.black, dotFill: P.black, id: "m" }));
for (const [name, status] of [["live", "live"], ["avail", "available"], ["booked", "booked"], ["full", "full"], ["ask", "ask"], ["closed", "closed"]]) {
  files[`pin-${name}-dark.svg`] = svg(pin({ fill: P.chalk, status, id: "m" }));
  files[`pin-${name}-light.svg`] = svg(pin({ fill: P.black, status, id: "m" }));
}
for (const sport of ["football", "football11", "basketball", "tennis", "padel", "volleyball", "track", "swimming"]) {
  files[`pin-${sport}-chalk.svg`] = svg(pin({ fill: P.chalk, dotFill: P.live, sport, id: "m" }));
}
// App icon master: a 76-unit Night square, the pin box centred, pin height 59.5%. The stores crop the corners.
const tx = (76 - BOX.w) / 2 - BOX.x;
const ty = (76 - BOX.h) / 2 - BOX.y;
files["app-icon.svg"] = svg(`<rect width="76" height="76" fill="${P.night}"/><g transform="translate(${tx} ${ty})">${pin({ fill: P.chalk, dotFill: P.live, id: "m" })}</g>`, "0 0 76 76", ` width="1024" height="1024"`);

for (const [name, body] of Object.entries(files)) writeFileSync(resolve(out, name), body);
console.log(`brand/svg: ${Object.keys(files).length} files written from the 48-grid drawing`);
