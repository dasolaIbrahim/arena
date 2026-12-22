// Builds the ARENA app site: the phone app's web build, served at the root of its own Netlify site (owner, 19 Dec 2026:
// "how about arena itself" → "yes," a second site; "deploy all in … netlify"). On a wide browser the app shows in a
// phone-sized frame (apps/mobile/src/app/_layout.tsx); on a phone it fills the screen.
//
// After the export, the HTML shell gets the splash and preloads in scripts/app-shell.mjs.
//
// Retired 22 Dec 2026 (owner, 11:52: one link per audience, on arena-design-system.netlify.app): the app is served
// under /phone by build-design-site.mjs, and arena-app-fae7 now only redirects there (scripts/retire-app-site.mjs).
// This script stays for a standalone build of the app at a site root.
// Usage: node scripts/build-app-site.mjs   then
//        node scripts/deploy-netlify.mjs --dir apps/mobile/dist-app --name arena-app --site-file scripts/netlify-app-site.json --env-file <.env with NETLIFY_AUTH_TOKEN>
import { execSync } from "node:child_process";
import { rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { finishAppShell } from "./app-shell.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mobile = join(root, "apps/mobile");
const out = join(mobile, "dist-app");

const run = (cmd, cwd, env = {}) => {
  console.log(`\n› ${cmd}`);
  execSync(cmd, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
};

run("pnpm --filter @arena/tokens build", root);
rmSync(out, { recursive: true, force: true });
// No base URL: the app lives at the site root. (The design-system site exports the same app under /phone separately.)
// Source maps only so the route chunks can be told apart below; they are removed before the site ships.
run("npx expo export --platform web --output-dir dist-app --source-maps", mobile, { CI: "1", EXPO_NO_TELEMETRY: "1" });

const shell = finishAppShell({ root, dir: out });

// Expo Router handles every path on the client (web.output "single"), so every URL serves index.html.
writeFileSync(join(out, "_redirects"), ["/*  /index.html  200", ""].join("\n"));
// A link for the team, not for search engines. Bundles, chunks and fonts carry a content hash in their names, so a
// returning visitor's browser keeps them without asking again.
writeFileSync(
  join(out, "_headers"),
  [
    "/*",
    "  X-Robots-Tag: noindex, nofollow",
    "/_expo/static/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "/assets/*",
    "  Cache-Control: public, max-age=31536000, immutable",
    "",
  ].join("\n"),
);

console.log(`\nApp site ready in ${out}`);
console.log(`  splash: Live Pin on ${shell.canvas}; fonts preloaded: ${shell.fonts}; first-screen chunks: ${shell.chunks}`);
