// Finishes the phone app's web export for a first visit on a phone (22 Dec 2026: the live app was blank for 8-16 s on a
// first visit). Used by build-design-site.mjs, which serves the app under /phone.
//   1. the splash from scripts/app-splash.html (the Live Pin on Black, dot pulsing), which the root layout fades out;
//   2. <link rel="preload"> for the three Sora files, so the fonts download beside the bundles, not after them;
//   3. <link rel="preload"> for the first screen's route chunks, picked in the shell from the address (/home, /today)
//      or else from the saved app state (the walkthrough on a first visit, Home after it, Today in merchant mode).
// The export must be made with --source-maps: a chunk's map names the route file it was split from. The maps are
// removed here once read.
import { existsSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";

/** @param {{ root: string, dir: string, base?: string }} o  dir: the export folder; base: the URL it is served at ("" or "/phone"). */
export function finishAppShell({ root, dir, base = "" }) {
  const web = join(dir, "_expo/static/js/web");
  const indexPath = join(dir, "index.html");
  if (!existsSync(indexPath)) throw new Error(`missing ${indexPath}`);
  let html = readFileSync(indexPath, "utf8");

  // 1. The splash, filled from the token source (tokens/tokens.json, what @arena/tokens is built from).
  const tokens = JSON.parse(readFileSync(join(root, "tokens/tokens.json"), "utf8"));
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), tokens);
  const token = (path) => {
    let v = get(path);
    while (typeof v === "string" && /^\{[^}]+\}$/.test(v)) v = get(v.slice(1, -1));
    if (v === undefined) throw new Error(`tokens.json: no value at ${path}`);
    return v;
  };
  const { duration, easing } = tokens.motion;
  const values = {
    canvas: token("themes.floodlight.surface.canvas"),
    pin: token("palette.chalk"),
    dot: token("palette.signal"),
    easing: `cubic-bezier(${easing.brand.join(", ")})`,
    change: duration.change,
    pulseEvery: duration.pulseEvery,
    // The pulse is 1 → 1.3 and back inside `pulse` ms, then rest until the next `pulseEvery` mark.
    pulseUp: (duration.pulse / 2 / duration.pulseEvery) * 100,
    pulseEnd: (duration.pulse / duration.pulseEvery) * 100,
  };
  const splash = readFileSync(join(root, "scripts/app-splash.html"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => {
    if (!(k in values)) throw new Error(`app-splash.html: no value for {{${k}}}`);
    return String(values[k]);
  });
  const rootTag = '<div id="root"></div>';
  if (!html.includes(rootTag)) throw new Error('index.html: no <div id="root"></div> to put the splash after');
  html = html.replace(rootTag, `${rootTag}\n${splash}`);

  // 2. Font preloads: the three Sora weights the root layout waits for, by their hashed paths.
  const soraDir = "assets/__node_modules/@expo-google-fonts/sora";
  const fontLinks = ["400Regular", "600SemiBold", "800ExtraBold"].map((weight) => {
    const file = readdirSync(join(dir, soraDir, weight)).find((f) => f.endsWith(".ttf"));
    if (!file) throw new Error(`no Sora ${weight} in the export`);
    return `<link rel="preload" href="${base}/${soraDir}/${weight}/${file}" as="font" type="font/ttf" crossorigin>`;
  });

  // 3. Route chunk preloads.
  const chunkFiles = readdirSync(web).filter((f) => f.endsWith(".js") && !f.startsWith("__") && !f.startsWith("entry-"));
  const sourcesOf = (file) => {
    const map = JSON.parse(readFileSync(join(web, `${file}.map`), "utf8"));
    return (map.sections ?? [{ map }]).flatMap((s) => s.map.sources ?? []);
  };
  const chunkSources = new Map(chunkFiles.map((f) => [f, sourcesOf(f)]));
  const chunkFor = (routeFile) => {
    const hit = chunkFiles.find((f) => chunkSources.get(f).some((s) => s.endsWith(`/apps/mobile/src/app/${routeFile}`)));
    if (!hit) throw new Error(`no route chunk for src/app/${routeFile}`);
    return `${base}/_expo/static/js/web/${hit}`;
  };
  // What apps/mobile/src/app/index.tsx sends a visitor to, by the state apps/mobile/src/lib/store.ts keeps in localStorage;
  // a deep link (the hub's /phone/home and /phone/today) names its screen itself.
  const firstScreen = {
    index: [chunkFor("index.tsx")],
    onboarding: [chunkFor("(onboarding)/_layout.tsx"), chunkFor("(onboarding)/walkthrough.tsx")],
    player: [chunkFor("(player)/_layout.tsx"), chunkFor("(player)/home.tsx")],
    merchant: [chunkFor("(merchant)/_layout.tsx"), chunkFor("(merchant)/(tabs)/_layout.tsx"), chunkFor("(merchant)/(tabs)/today.tsx")],
  };
  const chunkPreload = `<script>(function(){var m=${JSON.stringify(firstScreen)},b=${JSON.stringify(base)},s={};try{s=JSON.parse(localStorage.getItem("arena.app.v1")||"{}")||{}}catch(e){}var p=location.pathname.slice(b.length).replace(/\\/+$/,""),k=p==="/home"?"player":p==="/today"?"merchant":s.seenWalkthrough?(s.mode==="merchant"?"merchant":"player"):"onboarding";var l0=p===""||p==="/"?m.index:[];l0.concat(m[k]).forEach(function(h){var l=document.createElement("link");l.rel="preload";l.as="script";l.href=h;l.fetchPriority="low";document.head.appendChild(l)})})();</script>`;

  if (!html.includes("</head>")) throw new Error("index.html: no </head>");
  // ?fresh opens the app as a brand-new user (owner, 22 Dec 2026, 13:11: "this flow should start from the very begining,
  // fresh user, walkthrough screen then onboarding flow"): every saved arena.* key goes, once, before the preload reads
  // the saved state or the bundle starts; the address drops ?fresh so a reload mid-flow keeps the user's progress.
  const freshStart = `<script>(function(){try{var u=new URL(location.href);if(!u.searchParams.has("fresh"))return;Object.keys(localStorage).forEach(function(k){if(k.indexOf("arena.")===0)localStorage.removeItem(k)});u.searchParams.delete("fresh");history.replaceState(history.state,"",u.pathname+u.search+u.hash)}catch(e){}})();</script>`;
  html = html.replace("</head>", `  ${fontLinks.join("\n  ")}\n  ${freshStart}\n  ${chunkPreload}\n</head>`);
  if (!html.includes('id="arena-splash"')) throw new Error("the splash did not make it into index.html");
  writeFileSync(indexPath, html);

  // The maps have done their job; the comment that points at them goes too, so DevTools doesn't ask for them.
  for (const f of readdirSync(web)) {
    const p = join(web, f);
    if (f.endsWith(".map")) unlinkSync(p);
    else if (f.endsWith(".js")) {
      const js = readFileSync(p, "utf8");
      const stripped = js.replace(/^\/\/# sourceMappingURL=.*$\n?/m, "");
      if (stripped !== js) writeFileSync(p, stripped);
    }
  }
  return { canvas: values.canvas, fonts: fontLinks.length, chunks: Object.values(firstScreen).flat().length };
}
