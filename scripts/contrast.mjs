// Lists text below WCAG AA in a page section, against the nearest opaque background (text over photos is skipped).
// Usage: node scripts/contrast.mjs --base http://localhost:3000 "/studio/tiles?tile=a" [selector, default the first section[id^=tile-] or body]
// Known blind spot: a fill drawn by a sibling or pseudo-element (animated pills) is not seen, so text on it can read 1:1.
import { chromium } from "playwright";

const args = process.argv.slice(2);
const bi = args.indexOf("--base");
const base = bi >= 0 ? args[bi + 1] : "http://localhost:3000";
const rest = args.filter((_, i) => i !== bi && i !== bi + 1);
const [path = "/", selector = "section[id^='tile-'], body"] = rest;

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const browser = await chromium.launch(launch);
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto(base + path, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
const rows = await page.evaluate((selector) => {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  const lum = ({ r, g, b }) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const blend = (fg, bg) => ({ r: fg.r * fg.a + bg.r * (1 - fg.a), g: fg.g * fg.a + bg.g * (1 - fg.a), b: fg.b * fg.a + bg.b * (1 - fg.a), a: 1 });
  const bgOf = (el) => {
    const stack = [];
    for (let e = el; e; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.backgroundImage !== "none" && !cs.backgroundImage.includes("gradient")) return null; // over a photo
      if (e.tagName === "IMG") return null;
      const c = parse(cs.backgroundColor);
      if (c && c.a > 0) {
        stack.push(c);
        if (c.a >= 0.99) break;
      }
    }
    let bg = { r: 10, g: 11, b: 10, a: 1 };
    for (let i = stack.length - 1; i >= 0; i--) bg = blend(stack[i], bg);
    return bg;
  };
  const root = document.querySelector(selector) ?? document.body;
  const out = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const t = w.currentNode.textContent.trim();
    if (!t) continue;
    const el = w.currentNode.parentElement;
    const cs = getComputedStyle(el);
    if (!el.getBoundingClientRect().width || cs.visibility === "hidden") continue;
    let op = 1;
    for (let e = el; e; e = e.parentElement) op *= parseFloat(getComputedStyle(e).opacity);
    if (op === 0) continue;
    const fg = parse(cs.color);
    const bg = bgOf(el);
    if (!fg || !bg) continue;
    const f = blend({ ...fg, a: fg.a * op }, bg);
    const L1 = lum(f);
    const L2 = lum(bg);
    const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const size = parseFloat(cs.fontSize);
    const large = size >= 24 || (size >= 18.66 && parseInt(cs.fontWeight) >= 700);
    if (ratio < (large ? 3 : 4.5)) out.push(`${ratio.toFixed(2)}:1  ${size}px  "${t.slice(0, 30)}"`);
  }
  return [...new Set(out)];
}, selector);
console.log(`${path}: ${rows.length ? `${rows.length} text runs below AA\n  ${rows.join("\n  ")}` : "all text AA"}`);
await browser.close();
