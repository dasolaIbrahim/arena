// Builds the ARENA design-system site (owner, 18 Dec 2026: "create a site where the design syetem can be accessed …
// so the whole team can access and view it and see how each componet works and interacts" · "host on netlify").
// One static folder, apps/web/out:
//   /design-system/   overview, foundations, phone components (Next.js static export)
//   /design-system/web/  every web component in every state, inside the side menu (the old /kitchen-sink/ redirects)
//   /                 the hub (owner, 22 Dec 2026, 11:52): one card per audience, each its one link, opening in a new tab
//   /phone/           the phone app (Expo web export of apps/mobile, base path /phone): players at /phone/home, arena
//                     owners at /phone/today, the Kitchen Sink at /phone/kitchen-sink; with the splash and preloads
//                     of scripts/app-shell.mjs
//   /m/               the arena owner's web dashboard
// Prototype routes that aren't for the team (/admin, /studio) are left out of the site.
// Usage: node scripts/build-design-site.mjs [--web-only]   then   node scripts/deploy-netlify.mjs --dir apps/web/out …
//   --web-only  keeps the last phone export (apps/mobile/dist) when only the web app changed; the phone build is the slow part.
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { finishAppShell } from "./app-shell.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const web = join(root, "apps/web");
const mobile = join(root, "apps/mobile");
const out = join(web, "out");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
rmSync(out, { recursive: true, force: true });
run("npx next build", web, { ARENA_EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" });
const webOnly = process.argv.includes("--web-only") && existsSync(join(mobile, "dist/index.html"));
if (webOnly) console.log("\n› keeping the last phone export (--web-only)");
else {
  rmSync(join(mobile, "dist"), { recursive: true, force: true });
  run("npx expo export --platform web --output-dir dist --source-maps", mobile, { EXPO_BASE_URL: "/phone", CI: "1", EXPO_NO_TELEMETRY: "1" });
  const shell = finishAppShell({ root, dir: join(mobile, "dist"), base: "/phone" });
  console.log(`  /phone shell: splash on ${shell.canvas}; fonts preloaded: ${shell.fonts}; first-screen chunks: ${shell.chunks}`);
}

// Keep the hub, the design system, the phone app and the web dashboard.
for (const p of ["admin", "studio", "kitchen-sink"]) rmSync(join(out, p), { recursive: true, force: true });
cpSync(join(mobile, "dist"), join(out, "phone"), { recursive: true });

writeFileSync(
  join(out, "_redirects"),
  ["/kitchen-sink    /design-system/web/   301!", "/kitchen-sink/*  /design-system/web/   301!", "/phone/*         /phone/index.html     200", ""].join("\n"),
);
// Public link, but not for search engines. The phone app's bundles, chunks and fonts carry a content hash in their
// names, so a returning visitor's browser keeps them without asking again.
writeFileSync(
  join(out, "_headers"),
  ["/*", "  X-Robots-Tag: noindex, nofollow", "/phone/_expo/static/*", "  Cache-Control: public, max-age=31536000, immutable", "/phone/assets/*", "  Cache-Control: public, max-age=31536000, immutable", ""].join("\n"),
);

for (const p of ["index.html", "hub/players.jpg", "m/index.html", "design-system/index.html", "design-system/foundations/index.html", "design-system/phone/index.html", "design-system/web/index.html", "design-system/brand/index.html", "brand-book/index.html", "brand-book/video/arena_launch_film.mp4", "phone/index.html"]) {
  if (!existsSync(join(out, p))) throw new Error(`missing ${p}`);
}
console.log(`\nDesign-system site ready in ${out}`);
