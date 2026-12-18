// app.json holds the config; this only adds a base path when the web build is hosted under a sub-path
// (EXPO_BASE_URL=/phone for the design-system site, scripts/build-design-site.mjs). Dev and native are unchanged.
import type { ConfigContext, ExpoConfig } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => {
  const base = process.env.EXPO_BASE_URL;
  return {
    ...(config as ExpoConfig),
    experiments: { ...config.experiments, ...(base ? { baseUrl: base } : {}) },
  };
};
