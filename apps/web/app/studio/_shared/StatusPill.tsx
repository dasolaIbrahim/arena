import { StatusSymbol, type Status } from "@arena/brand";
import type { CSSProperties, ReactNode } from "react";

/**
 * The brand's pill (posters 02, 06, 07, 10, 12): an inverse surface, the badge first, Inter Tight 500 text, fully round.
 * `tone="inverse"` is the poster pill (Chalk on dark grounds, Black on light); `tone="surface"` is the quiet in-list pill.
 */
export function StatusPill({ status, children, tone = "inverse", size = "m", pulse, className, style }: { status: Status; children: ReactNode; tone?: "inverse" | "surface"; size?: "s" | "m"; pulse?: boolean; className?: string; style?: CSSProperties }) {
  const inverse = tone === "inverse";
  return (
    <span
      className={[size === "s" ? "t-label" : "t-button", className].filter(Boolean).join(" ")}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: size === "s" ? "var(--space-2)" : "var(--space-3)",
        padding: size === "s" ? "var(--space-1) var(--space-3) var(--space-1) var(--space-2)" : "var(--space-2) var(--space-4) var(--space-2) var(--space-3)",
        borderRadius: "var(--radius-pill)",
        background: inverse ? "var(--color-surface-inverse)" : "var(--color-surface-raised)",
        color: inverse ? "var(--color-text-inverse)" : "var(--color-text-primary)",
        whiteSpace: "nowrap",
        ...style,
      }}
    >
      <StatusSymbol status={status} size={size === "s" ? 16 : 20} pulse={pulse} />
      {children}
    </span>
  );
}
