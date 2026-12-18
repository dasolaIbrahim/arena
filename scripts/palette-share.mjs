// Measures how much of each phone frame on a page is each brand colour (docs/15 §2 shares; the Signal rule in docs/10).
// Usage: node scripts/palette-share.mjs --base http://localhost:3000 /studio/tiles?tile=a [/studio/tiles?tile=b ...]
// A phone frame is any element exactly 390 × 844 px (PhoneFrame). Pixels within a small distance of a palette colour count
// for it; photos and blends land in "other". Approximate by design: it answers "is Signal near 3-5 %?", not exact shares.
import { chromium } from "playwright";

const args = process.argv.slice(2);
const bi = args.indexOf("--base");
const base = bi >= 0 ? args[bi + 1] : "http://localhost:3000";
const paths = args.filter((a, i) => a.startsWith("/") && i !== bi + 1);

const PALETTE = {
  black: [10, 11, 10],
  night: [15, 59, 43],
  pitch: [31, 157, 99],
  signal: [34, 226, 122],
  chalk: [243, 241, 234],
  mint: [221, 239, 228],
  stone: [138, 145, 141],
};
const TOLERANCE = 28; // Euclidean RGB distance

const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {};
const browser = await chromium.launch(launch);
try {
  const counter = await browser.newPage();
  for (const path of paths) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    // Mark the outermost 390 × 844 boxes only (a frame's inner layers can share its size).
    const count = await page.evaluate(() => {
      const is = (el) => {
        const r = el.getBoundingClientRect();
        return Math.round(r.width) === 390 && Math.round(r.height) === 844;
      };
      let i = 0;
      for (const el of document.querySelectorAll("div")) {
        if (!is(el)) continue;
        let up = el.parentElement;
        let nested = false;
        while (up) {
          if (is(up)) nested = true;
          up = up.parentElement;
        }
        if (!nested) el.setAttribute("data-phone-frame", String(i++));
      }
      return i;
    });
    const frames = [];
    for (let i = 0; i < count; i++) frames.push(await page.$(`[data-phone-frame="${i}"]`));
    if (!frames.length) console.log(`${path}: no 390 × 844 phone frame found`);
    for (const [i, frame] of frames.entries()) {
      await frame.scrollIntoViewIfNeeded();
      const png = (await frame.screenshot({ animations: "disabled" })).toString("base64");
      const shares = await counter.evaluate(
        async ({ png, palette, tol }) => {
          const img = new Image();
          img.src = `data:image/png;base64,${png}`;
          await img.decode();
          const c = document.createElement("canvas");
          c.width = img.width;
          c.height = img.height;
          const ctx = c.getContext("2d");
          ctx.drawImage(img, 0, 0);
          const d = ctx.getImageData(0, 0, c.width, c.height).data;
          const names = Object.keys(palette);
          const n = Object.fromEntries([...names, "other"].map((k) => [k, 0]));
          let total = 0;
          for (let p = 0; p < d.length; p += 4) {
            // Skip the rounded corners outside the frame (fully transparent or the page ground).
            if (d[p + 3] < 250) continue;
            total++;
            let best = "other";
            let bestDist = tol;
            for (const k of names) {
              const [r, g, b] = palette[k];
              const dist = Math.hypot(d[p] - r, d[p + 1] - g, d[p + 2] - b);
              if (dist < bestDist) {
                bestDist = dist;
                best = k;
              }
            }
            n[best]++;
          }
          return Object.fromEntries(Object.entries(n).map(([k, v]) => [k, Math.round((v / total) * 1000) / 10]));
        },
        { png, palette: PALETTE, tol: TOLERANCE },
      );
      const line = Object.entries(shares)
        .map(([k, v]) => `${k} ${v}%`)
        .join(" · ");
      console.log(`${path} frame ${i + 1}: ${line}`);
    }
    await page.close();
  }
} finally {
  await browser.close();
}
