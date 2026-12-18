// @arena/tokens: tokens/tokens.json compiled to TS objects (src/generated.ts) and CSS variables (dist/tokens.css).
// Rebuild with `pnpm --filter @arena/tokens build` whenever tokens.json changes. Components never hard-code a value.
export * from "./generated";

export type ThemeName = "floodlight" | "chalk";
export type StatusName = "live" | "available" | "booked" | "full" | "ask" | "closed";

/** A CSS variable reference, e.g. cssVar("color-surface-canvas") → "var(--color-surface-canvas)". */
export const cssVar = (name: string) => `var(--${name})`;
