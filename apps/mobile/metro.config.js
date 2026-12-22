// Expo configures Metro for monorepos automatically (SDK 52+) as long as the
// config starts from expo/metro-config. Do not add watchFolders, nodeModulesPaths
// or extraNodeModules by hand: docs.expo.dev/guides/monorepos
const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const config = getDefaultConfig(__dirname);

// Web only: zod 4 re-exports every locale (`export * as locales from "../locales/index.js"`, 60 files, 270 KB raw in the
// shared bundle) and Metro cannot shake them out. The app speaks English, so that barrel becomes metro/zod-locales-en.js.
// zod registers English from ./locales/en.js directly, so parsing and messages are unchanged (measured 22 Dec 2026).
const zodLocales = path.resolve(__dirname, "metro/zod-locales-en.js");
const resolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === "web" && moduleName === "../locales/index.js" && /[\\/]node_modules[\\/]zod[\\/]v4[\\/]/.test(context.originModulePath)) {
    return { type: "sourceFile", filePath: zodLocales };
  }
  return (resolveRequest ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
