# Phase 11 · Performance pass (22 Dec 2026, read-only)

Measured on the live build (`apps/web/out` of HEAD) served locally by `python3 -m http.server` (no compression, no Netlify rewrites),
Chromium headless, CPU 4× slower, 400 ms latency, 400 kbps down; phone pages at 390×844 DPR 2, the rest at 1280×800. Two cold
loads per page, numbers agree within 1 s. Netlify serves brotli, so JS and fonts arrive about 3.5× smaller than measured here;
images and PNGs do not shrink. Runtime frame sampling and the source-map attribution were skipped at the owner's word (tokens).

## Summary
1. The phone app costs 3.7 MB raw (about 1.2 MB over Netlify) before a fresh visitor sees the walkthrough: 76.6 s here, roughly 25 s on real 3G.
2. Home then loads ten 1600-px photos (3.08 MB, up to 773 KB each) for 170-px cards; the LCP photo lands at 101 s. The single biggest fix.
3. The 486 medal PNGs (6.1 MB, a third duplicated), 84 story cards (12.1 MB PNG) and two copies of the tiles make the site 64 MB; none of it is resized or re-encoded.
4. Code is in good shape: memoised Home, thumbhash placeholders, aspect ratios everywhere, no autoplay, React Compiler on; the gaps are no FlashList, six whole-store subscriptions and one non-worklet helper in the player card.
5. The merchant web (/m) is fine on weight (474 KB gz) but loads the same full-size photos for 56-px thumbnails.

## Measured
| Page | Requests | Raw transferred | Gz estimate | DCL | load | LCP | Long tasks >50 ms |
|---|---|---|---|---|---|---|---|
| / (hub) | 14 | 899 KB | 526 KB | 4.4 s | 18.7 s | 8.9 s (hub/players.jpg) | 0–1 (67 ms) |
| /phone/ fresh → walkthrough | 13 | 3.70 MB (JS 3.51, fonts 174 KB) | 1.54 MB | 74.2 s | 74.2 s | 76.6 s; splash gone 76.6 s; first scene text 76.7 s | 3–5 (0.8–0.9 s) |
| /phone/ returning → Home | 20–22 | 6.7 MB (JS 3.47, fonts 174 KB, 10 photos 3.08 MB) | ~4.1 MB | 73.5 s | 73.5 s | "Live now" shelf 76.0–76.9 s; splash gone 75.4–75.9 s; LCP = tiles/night-run.jpg at 101 s | 7–18 (0.8–2.0 s) |
| /m/ | 61 | 1.22 MB (24 photos) | 474 KB | 14.3 s | 24.0 s | 25.1 s | 2–4 (0.1–0.4 s) |
| /m/ reload (heuristic cache) | 78 | 79 KB | – | 0.6 s | 0.7 s | 2.0 s | 0 |
| /m/start/ | 24 | 1.26 MB | 438 KB | 14.4 s | 24.2 s | 25.0 s | 2–3 (0.25 s) |
| /design-system/ | 36 | 731 KB | 406 KB | 10.9 s | 14.7 s | 11.2 s | 0–1 |
| /s/player/player_1/ | 12 | 584 KB | 219 KB | 4.3 s | 12.5 s | 4.7 s | 1 (56–88 ms) |

Weight on disk: site 63.6 MB. Phone JS 61 files, 4.10 MB raw / 1.07 MB gz: `__common` 2.24 MB (554 KB gz), `entry` 1.15 MB (303 KB gz),
`kitchen-sink` 107 KB, `walkthrough` 74 KB, `home` 37 KB, the rest under 36 KB each. Next: 9 shared chunks per page, 640 KB raw / 218 KB gz
on the hub; /m adds `3gk5moe` 231 KB (zod + mocks + ui-web), `0htunx` 100 KB and `3dezsjbjc3kra.css` 119 KB (18 KB gz). Fonts: 8 Sora TTFs
464 KB (3 loaded, 174 KB) in /phone; one woff2 of 34 KB on the Next pages. Images: `s/**/story.png` 84 × = 12.1 MB, `og.png` 84 × = 4.1 MB,
`phone/assets/assets/medals` 486 × = 6.1 MB, `tiles` 3.5 MB and an identical `phone/tiles` 3.5 MB, `brand-book` 19.3 MB (7 mp4 = 11.2 MB,
preload=metadata, opened only from the Brand tab), `hub` 334 KB, `phone/posters` 226 KB, `phone/cards` 89 KB. Over 200 KB: 67 files
(the two phone bundles, the 7 videos, 10 tiles twice, 30 story cards, 10 brand-book photos, 2 Next chunks). Nothing requested was missing on disk; no 4xx on any page.

## Findings, ranked by impact on a mid-range Android on Lagos 3G/4G
1. **Full-size photos on every card.** Fixtures point at `/tiles/*.jpg` at 1600 px (`packages/mocks/src/fixtures.core.ts`, url: "/tiles/…";
   `apps/web/public/tiles/turf-calm.jpg` 773 KB 1600×1200, `night-trophy.jpg` 530 KB) and `photoUri` has no size step (`packages/ui-native/src/arena.tsx:17`).
   Home requests 10 of them for 170–342 px cards: 3.08 MB, LCP at 101 s. Fix: write 480 and 960 px WebP variants at build (`scripts/build-design-site.mjs`,
   where tiles are copied), take a `width` in `photoUri(url, px)` and pick by `PixelRatio.getPixelSizeForLayoutSize`; keep the thumbhash first. About 3.08 MB → 0.4 MB.
2. **Phone bundle: 3.5 MB of JS on the first open.** `__common` 2.24 MB and `entry` 1.15 MB are both over the 1 MB line; all of `@arena/mocks`
   (170 KB of source, every fixture imported by features) and the 162-entry medal map (`apps/mobile/src/features/game/medal-art.ts:23-176`, eager
   `require`) sit in `__common`; the dev `kitchen-sink` chunk (107 KB) ships; `_layout-1772…js` carries all 8 Sora weights because
   `@expo-google-fonts/sora`'s index re-exports them. Fix: `import()` the medal table and the fixture client from the screens that use them
   (`apps/mobile/src/lib/api.ts` createMockClient), import weights by file path (`@expo-google-fonts/sora/400Regular/…ttf`), leave `kitchen-sink`
   out of the production export, and try `EXPO_UNSTABLE_TREE_SHAKING=1` on the web export. Expected: 300–500 KB gz less before first paint.
3. **Fonts gate the first paint.** `apps/mobile/src/app/_layout.tsx:93,98` returns null until three TTFs (174 KB) load: about 3.5 s at 400 kbps
   after the bundle. Fix: woff2 subsets (the Next build's Sora woff2 is 34 KB vs 58 KB TTF), `fontDisplay: swap`, render with the fallback and
   let Sora swap in; keep the preloads in `scripts/app-shell.mjs`.
4. **Medal PNGs: 486 files, 6.1 MB.** `scripts/build-design-site.mjs:49-57` copies every `@2x` under the plain name (1.6 MB duplicated);
   `@3x` is 3.0 MB; the web picks `@2x` at DPR ≤ 2 anyway. Fix: one WebP per size (`packages/brand/scripts/medals/render.mjs`), drop the plain
   copy by naming the export file plainly, keep `@3x` only for `hero`. About 6.1 MB → 1.5 MB on the CDN; no runtime change.
5. **Share cards as PNG.** 84 `story.png` at 1080×1920 = 12.1 MB (`s/arena/arena_21/story.png` 491 KB), 84 `og.png` = 4.1 MB; a tapped share opens
   one on cellular. Fix: JPEG q85 (or WebP) for stories and og in `scripts/build-share-images.mjs`, ≤ 120 KB each; solid grounds compress well.
6. **No FlashList.** `@shopify/flash-list ~2.3.2` is installed, 0 imports. The live feed maps every post into a ScrollView (`apps/mobile/src/features/feed/LiveFeed.tsx:46-51`,
   4:5 media each, no windowing); Tournaments (`Tournaments.tsx:62-70`) and Trophies (`Trophies.tsx:85-90`, ~40 medal Images) do the same; Explore
   and Home use FlatList with inline `renderItem` and `ItemSeparatorComponent` (`Explore.tsx:202-213`, `Home.tsx:262-267`, `gallery.tsx:51-56`).
   The React Compiler (`app.json` experiments) keeps re-renders down today, so the cost is windowing. Fix: FlashList with `estimatedItemSize`
   for the feed (420) and Explore (card height); separators as module-level components; tournaments can wait for the paged API.
7. **Player card: a non-worklet helper on the UI thread.** `packages/ui-native/src/playercard.tsx:375` `const spring = (v) => ({…})` has no
   `"worklet"` and is called from `pan.onEnd` (434-435) and `hover.onUpdate/onEnd` (446-452): Reanimated's "non-worklet function" warning and a
   thread hop per frame on native. Fix: `"worklet";` as the first line of `spring`. `tap.onEnd → runOnJS(onFlip)` (441) is right.
8. **Whole-store subscriptions.** `useApp()`, `useAccountLocal()`, `useFeedLocal()`, `useTournamentsLocal()` with no selector in
   `features/account/Profile.tsx:33-34`, `Notifications.tsx:28`, `Saved.tsx:19`, `feed/LiveFeed.tsx:28`, `tournaments/TournamentDetail.tsx:50`,
   `TournamentStats.tsx:28`: a like or a saved arena re-renders the whole screen. Fix: field selectors or `useShallow`. No selector builds a new object.
9. **Merchant web photos and tags.** `/m` loads 24 tile JPEGs (the same 270–770 KB files) for cards and 56-px thumbs: `packages/ui-web/src/arena.tsx:52,107,142`,
   `features/merchant/screens/Arenas.tsx:145`, `LiveFeed.tsx:131`; none has `width`/`height` (no CLS today: the frames have `aspect-ratio`).
   Fix: `srcset` with the 480/960 variants and `sizes`, `width`/`height` attributes, `loading="lazy"` below the fold. Hub `page.tsx:77` the same.
10. **CDN duplication and dead weight.** `tiles` and `phone/tiles` are byte-identical (3.5 MB twice); the hub carries 504 KB raw / 157 KB gz of
    Next runtime for a static page; `brand-book/index.html` is 811 KB (53 inline SVG data URIs) behind the Brand tab. Fix: one tiles folder with a
    `_redirects` rewrite; leave the rest (framework cost, opened on purpose).

## Already good
Splash from the first byte with the pin on Black (0.7 s on the 22 Dec profile); fonts and the first screen's chunks preloaded by saved state;
zod's locales cut from the phone bundle and absent from the Next one; hashed assets `immutable` for a year; thumbhash placeholders and explicit
aspect ratios on every photo card; no video autoplay on either platform (tap to play, size shown); `useNow` ticks at 30 s, mock realtime every
20–40 s; Home's sections, shelves and queries are memoised; index keys only on static skeleton rows and SVG parts.

## Not measured
Repeat visits of /phone (the local server has no Netlify rewrites, a reload of /phone/home returns 404); compressed transfer (served raw);
runtime dropped frames and the per-module bundle attribution (skipped at the owner's word); any real Android device.

## Applied (23 Dec 2026)

Done: **1 + 9** (`scripts/build-photo-variants.mjs` writes `<name>-480.webp` and `-960.webp` beside every `/tiles` jpg in both public folders and runs first in `build-design-site.mjs`; `photoUri(url, px)` picks the size by `PixelRatio` on the phone, with `useScreenPx`; Home, cards, the feed, thumbs pass their width; `photoAttrs` gives `srcset`, `sizes`, `width`, `height` and `loading="lazy"` on the merchant web and the ui-web arena cards; thumbhash first, native unchanged for absolute URLs; the hub's `(public)` page is untouched, as asked), **8** (field selectors in Profile, Notifications, Saved, LiveFeed, TournamentDetail, TournamentStats), **6** (FlashList for the Live feed and Explore's list, with `getItemType` and extraData; separators in Home, the shelves, Explore and the feed are module-level; Home keeps FlatList, its sections are few and mixed), **10** (`phone/tiles` is removed from the export and `/phone/tiles/*` rewrites to `/tiles/:splat`, placed above the `/phone/*` rule), **4** (the plain-name medal copies are gone: 162 `_redirects` rewrites point each plain name at its `@2x`; no WebP per size), **3** (`FontDisplay.SWAP`, and the web no longer waits for the fonts before it renders; native still waits), **2** (Sora weights imported by file path).

Skipped: **2's medal-table lazy load** (the table holds asset registrations, not image bytes, and six screens read it synchronously), **5** and **7** (not asked). Not measured again: no new byte counts; the build was not run (`build-design-site.mjs` was only syntax-checked, and its redirect list was dry-run on the last `dist`).
