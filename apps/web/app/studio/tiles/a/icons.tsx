import type { SVGProps } from "react";

/**
 * Tile A's few icons, drawn to the brand's icon rules (docs/15 §5): 24-unit grid, inside 2 to 22, stroke 1.75 with
 * round caps and joins, radius 2 on rectangles. One colour from the text beside them (currentColor).
 * Placeholders for the @arena/icons set; same grid, so they swap without a layout change.
 */

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Svg({ size = 24, children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ display: "block", flex: "none" }}
      {...rest}
    >
      {children}
    </svg>
  );
}

export type Tab = "Home" | "Explore" | "Bookings" | "Live" | "Profile";

export function TabIcon({ tab, size }: { tab: Tab; size?: number }) {
  switch (tab) {
    case "Home":
      return (
        <Svg size={size}>
          <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z" />
          <path d="M9.5 20v-5.5h5V20" />
        </Svg>
      );
    case "Explore":
      return (
        <Svg size={size}>
          <circle cx={12} cy={12} r={9} />
          <path d="m15.2 8.8-1.9 4.5-4.5 1.9 1.9-4.5z" />
        </Svg>
      );
    case "Bookings":
      return (
        <Svg size={size}>
          <path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V16a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5z" />
          <path d="M14.5 6v12" strokeDasharray="1.75 2.5" />
        </Svg>
      );
    case "Live":
      return (
        <Svg size={size}>
          <circle cx={12} cy={12} r={8.5} />
          <circle cx={12} cy={12} r={2.75} fill="currentColor" stroke="none" />
        </Svg>
      );
    case "Profile":
      return (
        <Svg size={size}>
          <circle cx={12} cy={8.5} r={3.75} />
          <path d="M4.5 20.5c0-3.9 3.4-6.5 7.5-6.5s7.5 2.6 7.5 6.5" />
        </Svg>
      );
  }
}

export function SearchIcon({ size }: { size?: number }) {
  return (
    <Svg size={size}>
      <circle cx={11} cy={11} r={6.5} />
      <path d="m15.75 15.75 4.5 4.5" />
    </Svg>
  );
}

export function BackIcon({ size }: { size?: number }) {
  return (
    <Svg size={size}>
      <path d="M14.5 5.5 8 12l6.5 6.5" />
    </Svg>
  );
}

/** The rating star, filled, from the same grid. */
export function StarIcon({ size = 16 }: { size?: number }) {
  return (
    <Svg size={size} fill="currentColor" stroke="none">
      <path d="M12 3.2l2.6 5.5 6 .8-4.4 4.2 1.1 6-5.3-2.9-5.3 2.9 1.1-6L3.4 9.5l6-.8z" />
    </Svg>
  );
}

/** The 5-a-side court from above: the sport glyph beside a pitch's name. */
export function SportGlyph({ size = 20 }: { size?: number }) {
  return (
    <Svg size={size}>
      <rect x={2} y={5} width={20} height={14} rx={2} />
      <path d="M12 5v14" />
      <circle cx={12} cy={12} r={2.5} />
      <path d="M2 9h3.5v6H2M22 9h-3.5v6H22" />
    </Svg>
  );
}
