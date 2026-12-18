"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import type { ThemeName } from "@arena/tokens";

/**
 * A themed frame for the studio pages: reads ?theme=floodlight|chalk, keeps a toggle, and scopes the tokens with
 * data-theme on its own element (tokens.css defines both themes on any [data-theme]). Wrap in <Suspense> on the page.
 */
export function ThemeFrame({ children, toggle = true }: { children: ReactNode; toggle?: boolean }) {
  const params = useSearchParams();
  const initial = (params.get("theme") === "chalk" ? "chalk" : "floodlight") as ThemeName;
  const [theme, setTheme] = useState<ThemeName>(initial);
  useEffect(() => setTheme(initial), [initial]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return (
    <div data-theme={theme} style={{ minHeight: "100dvh" }}>
      {toggle && (
        <button
          type="button"
          onClick={() => setTheme(theme === "floodlight" ? "chalk" : "floodlight")}
          className="t-label"
          style={{
            position: "fixed",
            top: "var(--space-4)",
            right: "var(--space-4)",
            zIndex: "var(--z-toast)" as unknown as number,
            padding: "var(--space-2) var(--space-4)",
            borderRadius: "var(--radius-pill)",
            border: "1px solid var(--color-line-strong)",
            background: "var(--color-surface-inverse)",
            color: "var(--color-text-inverse)",
            cursor: "pointer",
          }}
          aria-label={theme === "floodlight" ? "Switch to the light theme" : "Switch to the dark theme"}
        >
          {theme === "floodlight" ? "Light" : "Dark"}
        </button>
      )}
      {children}
    </div>
  );
}
