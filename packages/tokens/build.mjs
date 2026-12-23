// Builds tokens/tokens.json into CSS variables (both themes) and TS objects.
// Run: pnpm --filter @arena/tokens build
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, "../../tokens/tokens.json");
const tokens = JSON.parse(readFileSync(src, "utf8"));

const get = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);
const resolveRef = (v) => {
  if (typeof v !== "string") return v;
  return v.replace(/\{([^}]+)\}/g, (_, p) => {
    const r = get(tokens, p);
    if (r === undefined) throw new Error(`Unresolved token reference {${p}}`);
    return resolveRef(r);
  });
};
const resolveDeep = (v) =>
  Array.isArray(v) ? v.map(resolveDeep) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, resolveDeep(x)])) : resolveRef(v);

const kebab = (s) => s.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[._]/g, "-").toLowerCase();
const isNote = (k) => k.startsWith("$") || k === "note" || k.endsWith("_note") || k === "symbol";

// Flatten an object into CSS custom properties.
const flat = (obj, prefix, out = []) => {
  for (const [k, v] of Object.entries(obj)) {
    if (isNote(k)) continue;
    const name = `${prefix}-${kebab(k)}`;
    if (v && typeof v === "object" && !Array.isArray(v)) flat(v, name, out);
    else if (Array.isArray(v)) out.push([name, v.join(", ")]);
    else out.push([name, String(v)]);
  }
  return out;
};

const themes = resolveDeep(tokens.themes);
const palette = resolveDeep(tokens.palette);
const glass = resolveDeep(tokens.material.glass);
const brand = resolveDeep(tokens.brand);
const image = resolveDeep(tokens.image);
/** Medal art only (the rendered awards, packages/brand/scripts/medals): no CSS variables, never for UI. */
const medal = resolveDeep(tokens.medal);

const px = (n) => `${n}px`;
const staticVars = [];
for (const [k, v] of Object.entries(tokens.space)) staticVars.push([`--space-${k.replace(".", "_")}`, px(v)]);
for (const [k, v] of Object.entries(tokens.radius)) if (!isNote(k)) staticVars.push([`--radius-${k}`, px(v)]);
for (const [k, v] of Object.entries(image.radius)) staticVars.push([`--radius-image-${k}`, px(v)]);
for (const [k, v] of Object.entries(tokens.border)) staticVars.push([`--border-${k}`, px(v)]);
for (const [k, v] of Object.entries(tokens.layout)) if (typeof v === "number") staticVars.push([`--layout-${kebab(k)}`, px(v)]);
for (const [k, v] of Object.entries(tokens.icon.size)) staticVars.push([`--icon-${k}`, px(v)]);
staticVars.push([`--icon-stroke`, String(tokens.icon.stroke)]);
for (const [k, v] of Object.entries(tokens.motion.duration)) staticVars.push([`--duration-${kebab(k)}`, `${v}ms`]);
for (const [k, v] of Object.entries(tokens.motion.easing)) staticVars.push([`--easing-${k}`, `cubic-bezier(${v.join(", ")})`]);
for (const [k, v] of Object.entries(tokens.motion.pulse)) staticVars.push([`--pulse-${kebab(k)}`, String(v)]);
staticVars.push([`--press-scale`, String(tokens.motion.pressScale)]);
for (const [k, v] of Object.entries(tokens.z)) staticVars.push([`--z-${k}`, String(v)]);
for (const [k, v] of Object.entries(tokens.font.scale)) {
  // The web app sets --font-text and --font-display (both Sora, variable) via next/font; native loads the static Sora files (400, 600, 800).
  const display = v.family !== "text";
  staticVars.push([`--type-${kebab(k)}-family`, display ? `var(--font-display)` : `var(--font-text)`]);
  staticVars.push([`--type-${kebab(k)}-stretch`, "100%" /* Sora has no width axis (owner, 18 Dec 2026) */]);
  staticVars.push([`--type-${kebab(k)}-size`, px(v.size)]);
  staticVars.push([`--type-${kebab(k)}-line`, px(v.line)]);
  staticVars.push([`--type-${kebab(k)}-weight`, String(v.weight)]);
  staticVars.push([`--type-${kebab(k)}-tracking`, px(v.tracking)]);
  staticVars.push([`--type-${kebab(k)}-case`, v.case ?? "none"]);
  staticVars.push([`--type-${kebab(k)}-numeric`, v.numeric === "tabular" ? "tabular-nums" : "normal"]);
}
for (const [k, v] of Object.entries(palette)) {
  if (typeof v === "string") staticVars.push([`--palette-${kebab(k)}`, v]);
  else for (const [s, c] of Object.entries(v)) staticVars.push([`--palette-${kebab(k)}-${s}`, c]);
}
staticVars.push([`--glass-blur`, px(glass.blur)]);
staticVars.push([`--glass-saturation`, String(glass.saturationWeb)]);
staticVars.push([`--glass-tabbar-inset`, px(glass.tabBar.inset)]);
staticVars.push([`--glass-tabbar-height`, px(glass.tabBar.height)]);
staticVars.push([`--glass-scroll-in`, px(glass.scrollIn.distance)]);
staticVars.push([`--scrim-color`, image.scrim.color]);
staticVars.push([`--scrim-to`, String(image.scrim.to)]);

const themeVars = (name) => {
  const t = themes[name];
  const out = flat({ surface: t.surface, text: t.text, line: t.line, action: t.action, feedback: t.feedback, merchant: t.merchant }, "--color");
  for (const [s, v] of Object.entries(t.status)) {
    out.push([`--color-status-${s}-fg`, v.fg], [`--color-status-${s}-dot`, v.dot], [`--color-status-${s}-on`, v.on], [`--color-status-${s}-bg`, v.bg]);
  }
  const g = glass[name];
  out.push([`--glass-tint`, g.tint], [`--glass-highlight`, g.highlight], [`--glass-border`, g.border], [`--glass-frosted`, g.frostedSolid], [`--glass-reduced`, g.reduceTransparency]);
  const el = tokens.elevation[name];
  for (const [k, v] of Object.entries(el)) if (!isNote(k)) out.push([`--elevation-${k}`, v]);
  // The pin never changes colour: chalk on dark grounds, black on light ones. The dot is always Live green.
  out.push([`--color-brand-pin`, name === "floodlight" ? palette.chalk : palette.black]);
  out.push([`--color-brand-live`, palette.live]);
  out.push([`--color-brand-night`, palette.night]);
  return out;
};

const block = (sel, vars) => `${sel} {\n${vars.map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n}\n`;
const css =
  `/* Generated from tokens/tokens.json by packages/tokens/build.mjs. Do not edit. */\n` +
  block(":root", staticVars) +
  block(':root, [data-theme="floodlight"]', themeVars("floodlight")) +
  block('[data-theme="chalk"]', themeVars("chalk")) +
  `@media (prefers-color-scheme: light) { [data-theme="system"] {\n${themeVars("chalk").map(([k, v]) => `  ${k}: ${v};`).join("\n")}\n} }\n` +
  `[data-theme="floodlight"] { color-scheme: dark; }\n[data-theme="chalk"] { color-scheme: light; }\n`;

mkdirSync(resolve(here, "dist"), { recursive: true });
writeFileSync(resolve(here, "dist/tokens.css"), css);
writeFileSync(
  resolve(here, "src/generated.ts"),
  `// Generated from tokens/tokens.json by build.mjs. Do not edit.\n` +
    `export const palette = ${JSON.stringify(palette, null, 2)} as const;\n` +
    `export const themes = ${JSON.stringify(themes, null, 2)} as const;\n` +
    `export const font = ${JSON.stringify(tokens.font, null, 2)} as const;\n` +
    `export const space = ${JSON.stringify(tokens.space, null, 2)} as const;\n` +
    `export const radius = ${JSON.stringify(tokens.radius, null, 2)} as const;\n` +
    `export const border = ${JSON.stringify(tokens.border, null, 2)} as const;\n` +
    `export const layout = ${JSON.stringify(tokens.layout, null, 2)} as const;\n` +
    `export const motion = ${JSON.stringify(tokens.motion, null, 2)} as const;\n` +
    `export const glass = ${JSON.stringify(glass, null, 2)} as const;\n` +
    `export const elevation = ${JSON.stringify(tokens.elevation, null, 2)} as const;\n` +
    `export const icon = ${JSON.stringify(tokens.icon, null, 2)} as const;\n` +
    `export const image = ${JSON.stringify(image, null, 2)} as const;\n` +
    `export const brand = ${JSON.stringify(brand, null, 2)} as const;\n` +
    `export const z = ${JSON.stringify(tokens.z, null, 2)} as const;\n` +
    `/** Medal art only: the colours of the rendered 3D awards. Never for UI. */\nexport const medal = ${JSON.stringify(medal, null, 2)} as const;\n`,
);
console.log(`tokens: ${staticVars.length} static + ${themeVars("floodlight").length} per theme → dist/tokens.css, src/generated.ts`);
