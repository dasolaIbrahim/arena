import { ICONS, ICON_STROKE, type IconName, type IconSize } from "@arena/icons";
import type { CSSProperties } from "react";

/**
 * The one Icon API (docs/04 §4). Brand rules (docs/15 §5): sizes 16 / 20 / 24 / 32 only, one colour taken from the
 * text beside it (currentColor). Stroke stays 1.75 on the 24 grid, so it scales with the size like the brand files.
 * Decorative by default; pass `label` when the icon is the only thing that names a control.
 */
export function Icon({ name, size = 24, label, className, style }: { name: IconName; size?: IconSize; label?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "block", flex: "none", ...style }}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      {ICONS[name].map((part, i) =>
        "fill" in part && part.fill ? (
          <path key={i} d={part.d} fill="currentColor" />
        ) : (
          <path
            key={i}
            d={part.d}
            fill="none"
            stroke="currentColor"
            strokeWidth={ICON_STROKE}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={"dash" in part ? part.dash : undefined}
          />
        ),
      )}
    </svg>
  );
}
