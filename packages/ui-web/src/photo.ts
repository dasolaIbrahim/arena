// A mock photo as the browser should fetch it (perf pass, 22 Dec 2026): scripts/build-photo-variants.mjs writes a 480 and a 960 px
// WebP beside every /tiles/<name>.jpg (1600 px, up to 770 KB), so a 56 px thumb no longer pulls the original. Spread the result
// on an <img>: src stays the original (the fallback), srcSet lets the browser pick by size and pixel density. Any other address
// (the real API's absolute URLs) is returned as it is.
const TILE = /^\/tiles\/([\w-]+)\.jpg$/;

export function photoAttrs(url: string, sizes: string): { src: string; srcSet?: string; sizes?: string } {
  const m = TILE.exec(url);
  if (!m) return { src: url };
  return { src: url, srcSet: `/tiles/${m[1]}-480.webp 480w, /tiles/${m[1]}-960.webp 960w, ${url} 1600w`, sizes };
}
