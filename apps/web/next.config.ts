import path from "node:path";
import type { NextConfig } from "next";

// The repo root, so Next traces files from workspace packages correctly.
const repoRoot = path.resolve(__dirname, "../..");

// ARENA_EXPORT=1 builds the static design-system site for Netlify (scripts/build-design-site.mjs); dev is unchanged.
const exporting = process.env.ARENA_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(exporting ? { output: "export" as const, trailingSlash: true, images: { unoptimized: true } } : {}),
  // Static export can't use cache components or partial prefetching yet; the dev server keeps both.
  cacheComponents: !exporting,
  // No floating dev badge in the studio screenshots.
  devIndicators: false,
  partialPrefetching: !exporting,
  // Workspace packages ship TypeScript source (main: src/index.ts).
  transpilePackages: [
    "@arena/api",
    "@arena/brand",
    "@arena/copy",
    "@arena/format",
    "@arena/icons",
    "@arena/mocks",
    "@arena/tokens",
    "@arena/ui-web",
  ],
  outputFileTracingRoot: repoRoot,
  turbopack: {
    root: repoRoot,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
