import path from "node:path";
import type { NextConfig } from "next";

// The repo root, so Next traces files from workspace packages correctly.
const repoRoot = path.resolve(__dirname, "../..");

const nextConfig: NextConfig = {
  cacheComponents: true,
  // No floating dev badge in the studio screenshots.
  devIndicators: false,
  partialPrefetching: true,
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
