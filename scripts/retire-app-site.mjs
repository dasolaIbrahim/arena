// Retires the old app site, arena-app-fae7.netlify.app (owner, 22 Dec 2026, 11:52: "we have too much links … delete the
// rest and consolidate into one link"). The site is kept, so links already shared still work: every path on it now
// redirects to the same path under /phone on arena-design-system.netlify.app (/home → /phone/home).
// Deleting the site itself is a separate step that needs the owner's word.
// Usage: node scripts/retire-app-site.mjs   then
//        node scripts/deploy-netlify.mjs --dir apps/mobile/dist-retired --name arena-app --site-file scripts/netlify-app-site.json --env-file <.env with NETLIFY_AUTH_TOKEN>
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "apps/mobile/dist-retired");
const target = "https://arena-design-system.netlify.app/phone";

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
writeFileSync(join(out, "_redirects"), [`/    ${target}/          301!`, `/*   ${target}/:splat    301!`, ""].join("\n"));
writeFileSync(join(out, "_headers"), ["/*", "  X-Robots-Tag: noindex, nofollow", ""].join("\n"));
// Only seen if the redirect rules are ever skipped.
writeFileSync(
  join(out, "index.html"),
  `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}/"><title>ARENA</title></head><body><a href="${target}/">ARENA has moved</a></body></html>\n`,
);
console.log(`Redirect site ready in ${out} (every path → ${target}/…)`);
