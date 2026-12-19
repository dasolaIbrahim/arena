// Builds the ARENA design-system site (owner, 18 Dec 2026: "create a site where the design syetem can be accessed …
// so the whole team can access and view it and see how each componet works and interacts" · "host on netlify").
// One static folder, apps/web/out:
//   /design-system/   overview, foundations, phone components (Next.js static export)
//   /design-system/web/  every web component in every state, inside the side menu (the old /kitchen-sink/ redirects)
//   /phone/           the phone Kitchen Sink (Expo web export of apps/mobile, base path /phone)
// Prototype routes that aren't part of the design system (/, /admin, /m, /studio) are left out of the site.
// Usage: node scripts/build-design-site.mjs [--web-only]   then   node scripts/deploy-netlify.mjs --dir apps/web/out …
//   --web-only  keeps the last phone export (apps/mobile/dist) when only the web app changed; the phone build is the slow part.
import { execSync } from "node:child_process";
import { cpSync, existsSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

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
  run("npx expo export --platform web --output-dir dist", mobile, { EXPO_BASE_URL: "/phone", CI: "1", EXPO_NO_TELEMETRY: "1" });
}

// Keep only the design system.
for (const p of ["index.html", "index.txt", "admin", "m", "studio", "kitchen-sink"]) rmSync(join(out, p), { recursive: true, force: true });
cpSync(join(mobile, "dist"), join(out, "phone"), { recursive: true });

writeFileSync(
  join(out, "_redirects"),
  ["/                /design-system/       302!", "/kitchen-sink    /design-system/web/   301!", "/kitchen-sink/*  /design-system/web/   301!", "/phone/*         /phone/index.html     200", ""].join("\n"),
);
// Public link, but not for search engines.
writeFileSync(join(out, "_headers"), ["/*", "  X-Robots-Tag: noindex, nofollow", ""].join("\n"));

for (const p of ["design-system/index.html", "design-system/foundations/index.html", "design-system/phone/index.html", "design-system/web/index.html", "design-system/brand/index.html", "brand-book/index.html", "brand-book/video/arena_launch_film.mp4", "phone/index.html"]) {
  if (!existsSync(join(out, p))) throw new Error(`missing ${p}`);
}
console.log(`\nDesign-system site ready in ${out}`);
