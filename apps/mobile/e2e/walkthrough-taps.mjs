// Gate test: every walkthrough button answers a real touch tap and a real mouse click, on a phone-width browser and in the
// 390 phone frame on a wide one, in Chromium and WebKit (QA 22 Dec 2026, defect 1). It reads the scene from the stage's
// accessible label, not from the page text (every scene's art is always in the DOM, so the text never changes).
//
//   node apps/mobile/e2e/walkthrough-taps.mjs [base-url]      default http://localhost:8081
//   ENGINES=chromium node apps/mobile/e2e/walkthrough-taps.mjs  (WebKit needs `playwright install webkit` once)
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const require = createRequire(fileURLToPath(new URL("../../../package.json", import.meta.url)));
const pw = require("playwright");
const BASE = process.argv[2] ?? "http://localhost:8081";
const engines = (process.env.ENGINES ?? "chromium,webkit").split(",");
const SEED = JSON.stringify({ session: { token: "demo", user: { id: "u1", name: "Tobi Adeyemi" } }, seenWalkthrough: false, mode: "player", location: "granted", area: "Yaba" });
const scene = (p) => p.evaluate(() => document.querySelector('[role="img"][aria-live]')?.getAttribute("aria-label") ?? "");

let failed = 0;
for (const engine of engines) {
  const browser = await pw[engine].launch();
  for (const how of ["touch", "mouse"]) {
    for (const wide of [false, true]) {
      const ctx = await browser.newContext(wide
        ? { viewport: { width: 1280, height: 800 }, hasTouch: how === "touch" }
        : { viewport: { width: 390, height: 664 }, deviceScaleFactor: 3, isMobile: how === "touch" && engine !== "firefox", hasTouch: how === "touch" });
      await ctx.addInitScript((seed) => { localStorage.clear(); localStorage.setItem("arena.app.v1", seed); }, SEED);
      const p = await ctx.newPage();
      // The splash covers the stage for its first 2 s (by design); wait until the button is what a finger would hit.
      const reachable = async (name) => {
        const el = p.getByRole("button", { name }).first();
        for (let k = 0; k < 60; k++) {
          const hit = await el.evaluate((b) => { const r = b.getBoundingClientRect(); const at = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!at && (at === b || b.contains(at)); }).catch(() => false);
          if (hit) return;
          await p.waitForTimeout(250);
        }
      };
      const press = async (name) => {
        await reachable(name);
        const box = await p.getByRole("button", { name }).first().boundingBox();
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        if (how === "touch") await p.touchscreen.tap(x, y); else await p.mouse.click(x, y);
      };
      const check = (ok, what) => { if (!ok) { failed++; console.log(`FAIL ${engine} ${how} ${wide ? "wide" : "390"}: ${what}`); } };
      await p.goto(`${BASE}/walkthrough`);
      await p.getByRole("button", { name: /^Continue$/ }).first().waitFor({ timeout: 90_000 });
      await p.waitForTimeout(2600); // the splash hands over at 2.05 s
      // Four Continues reach Welcome in about 2 s: autoplay alone would take 13 s.
      for (const n of [2, 3, 4]) { await press(/^Continue$/); await p.waitForTimeout(500); check((await scene(p)).startsWith(`Scene ${n} of 4`), `Continue → scene ${n}`); }
      await press(/^Continue$/); await p.waitForTimeout(800); check(!(await scene(p)).startsWith("Scene"), "Continue → Welcome");
      await press("Continue with phone"); await p.waitForTimeout(1500); check(new URL(p.url()).pathname === "/sign-up", "Continue with phone → /sign-up");
      await p.goto(`${BASE}/walkthrough`);
      await p.getByRole("button", { name: "Skip" }).first().waitFor({ timeout: 90_000 });
      await p.waitForTimeout(2600);
      await press("Skip"); await p.waitForTimeout(800); check(!(await scene(p)).startsWith("Scene"), "Skip → Welcome");
      await press("I have an account"); await p.waitForTimeout(1500); check(new URL(p.url()).pathname === "/log-in", "I have an account → /log-in");
      // A swipe still scrubs between scenes: drag right to left across the stage.
      await p.goto(`${BASE}/walkthrough`);
      await p.getByRole("button", { name: "Skip" }).first().waitFor({ timeout: 90_000 });
      await p.waitForTimeout(2600);
      await reachable("Skip");
      await p.waitForTimeout(600);
      const before = await scene(p);
      const stage = await p.locator('[role="img"][aria-live]').boundingBox();
      const y = stage.y + stage.height / 2;
      if (how === "touch") {
        const cdp = engine === "chromium" ? await ctx.newCDPSession(p) : null;
        if (cdp) {
          const pt = (x) => [{ x, y }];
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: pt(stage.x + stage.width * 0.85) });
          for (let i = 1; i <= 8; i++) await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: pt(stage.x + stage.width * (0.85 - i * 0.08)) });
          await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        }
      } else {
        await p.mouse.move(stage.x + stage.width * 0.85, y); await p.mouse.down();
        for (let i = 1; i <= 8; i++) await p.mouse.move(stage.x + stage.width * (0.85 - i * 0.08), y);
        await p.mouse.up();
      }
      if (how === "mouse" || engine === "chromium") {
        let s = ""; for (let k = 0; k < 10 && !s.startsWith("Scene 2 of 4"); k++) { await p.waitForTimeout(150); s = await scene(p); }
        check(s.startsWith("Scene 2 of 4"), `swipe → scene 2 (from "${before.slice(0, 14)}", read "${s.slice(0, 14)}")`);
      }
      await ctx.close();
    }
  }
  await browser.close();
}
console.log(failed ? `${failed} walkthrough checks failed` : "walkthrough: every button answers touch and mouse; the swipe still scrubs");
process.exit(failed ? 1 : 0);
