// Expo configures Metro for monorepos automatically (SDK 52+) as long as the
// config starts from expo/metro-config. Do not add watchFolders, nodeModulesPaths
// or extraNodeModules by hand: docs.expo.dev/guides/monorepos
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

module.exports = config;
