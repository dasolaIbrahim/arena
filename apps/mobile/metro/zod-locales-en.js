// Stands in for zod/v4/locales/index.js on the web (see metro.config.js): English only, so the other 60 locales stay
// out of the shared bundle. zod sets its default messages from ./en.js itself; this only shapes `z.locales`.
export { default as en } from "zod/v4/locales/en.js";
