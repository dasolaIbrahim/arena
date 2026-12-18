import type { CSSProperties, ReactNode } from "react";

/** A 390 × 844 phone composition. The status bar is part of the picture: 9:41, the way every brand poster shows it. */
export function PhoneFrame({ children, ground = "var(--color-surface-canvas)", style }: { children: ReactNode; ground?: string; style?: CSSProperties }) {
  return (
    <div
      style={{
        position: "relative",
        width: 390,
        height: 844,
        flex: "none",
        borderRadius: 48,
        overflow: "hidden",
        background: ground,
        color: "var(--color-text-primary)",
        boxShadow: "0 0 0 1px var(--color-line-default)",
        isolation: "isolate",
        ...style,
      }}
    >
      <div
        className="t-label tnum"
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 54, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 32px 10px", zIndex: 2, pointerEvents: "none" }}
      >
        <span style={{ fontWeight: 600 }}>9:41</span>
        <span aria-hidden="true" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
          <svg width="18" height="12" viewBox="0 0 18 12" fill="currentColor" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="0.75" /><rect x="5" y="5.5" width="3" height="6.5" rx="0.75" /><rect x="10" y="3" width="3" height="9" rx="0.75" /><rect x="15" y="0" width="3" height="12" rx="0.75" /></svg>
          <svg width="26" height="12" viewBox="0 0 26 12" fill="none" aria-hidden="true"><rect x="0.5" y="0.5" width="22" height="11" rx="3" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="19" height="8" rx="1.5" fill="currentColor" /><path d="M24 4.5v3a1.5 1.5 0 0 0 0-3Z" fill="currentColor" opacity="0.4" /></svg>
        </span>
      </div>
      {children}
    </div>
  );
}
