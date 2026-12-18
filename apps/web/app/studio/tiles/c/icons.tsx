import type { CSSProperties } from "react";

/** Navigation icons on the brand's 24-unit grid: drawn inside 2 to 22, stroke 1.75, round caps and joins (docs/15 §5). */
export type IconName = "home" | "explore" | "bookings" | "live" | "profile" | "search" | "back" | "star" | "pitch" | "hoop" | "racket" | "ball" | "chevron" | "menu" | "close" | "plus" | "team" | "scan" | "share";

const STROKE: CSSProperties = { strokeWidth: "var(--icon-stroke)" };

export function Icon({ name, size = 24, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  const common = { fill: "none", stroke: "currentColor", strokeLinecap: "round" as const, strokeLinejoin: "round" as const, style: STROKE };
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} style={{ display: "block", flex: "none", ...style }} aria-hidden="true">
      {name === "home" && (
        <>
          <path {...common} d="M4 11.5 12 4.5l8 7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z" />
          <path {...common} d="M9.5 20.5v-5.5h5v5.5" />
        </>
      )}
      {name === "explore" && (
        <>
          <circle {...common} cx={12} cy={12} r={8.5} />
          <path {...common} d="M15.3 8.7l-2 5.5-5.6 2.1 2-5.5z" />
        </>
      )}
      {name === "bookings" && (
        <>
          <path {...common} d="M3.5 8.5A1.5 1.5 0 0 1 5 7h14a1.5 1.5 0 0 1 1.5 1.5v2a2.5 2.5 0 0 0 0 5v2A1.5 1.5 0 0 1 19 19H5a1.5 1.5 0 0 1-1.5-1.5v-2a2.5 2.5 0 0 0 0-5z" />
          <path {...common} d="M9.5 7v12" strokeDasharray="2 2.6" />
        </>
      )}
      {name === "live" && (
        <>
          <circle {...common} cx={12} cy={12} r={8.5} />
          <circle cx={12} cy={12} r={3} fill="currentColor" />
        </>
      )}
      {name === "profile" && (
        <>
          <circle {...common} cx={12} cy={8.5} r={4} />
          <path {...common} d="M4.5 20.5c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7" />
        </>
      )}
      {name === "search" && (
        <>
          <circle {...common} cx={11} cy={11} r={6.5} />
          <path {...common} d="M16 16l4.5 4.5" />
        </>
      )}
      {name === "back" && <path {...common} d="M14.5 5.5 8 12l6.5 6.5" />}
      {name === "pitch" && (
        <>
          <rect {...common} x={2.5} y={5.5} width={19} height={13} rx={2} />
          <path {...common} d="M12 5.5v13M2.5 9h3.5v6H2.5M21.5 9H18v6h3.5" />
          <circle {...common} cx={12} cy={12} r={2.2} />
        </>
      )}
      {name === "hoop" && (
        <>
          <circle {...common} cx={12} cy={12} r={8.5} />
          <path {...common} d="M3.5 12h17M12 3.5v17M6 6c2.2 1.8 3.3 3.8 3.3 6S8.2 16.2 6 18M18 6c-2.2 1.8-3.3 3.8-3.3 6s1.1 4.2 3.3 6" />
        </>
      )}
      {name === "racket" && (
        <>
          <path {...common} d="M10.5 3c3.6 0 6 2.6 6 5.8 0 2.4-1.3 4.2-3.3 5.2l-1 2.5h-3.4l-1-2.5c-2-1-3.3-2.8-3.3-5.2C4.5 5.6 6.9 3 10.5 3zM9.3 16.5l-.8 4.5h4l-.8-4.5" />
          <circle cx={8.5} cy={7.5} r={0.9} fill="currentColor" />
          <circle cx={12.5} cy={7.5} r={0.9} fill="currentColor" />
          <circle cx={10.5} cy={10.5} r={0.9} fill="currentColor" />
        </>
      )}
      {name === "ball" && (
        <>
          <circle {...common} cx={12} cy={12} r={8.5} />
          <path {...common} d="M4.5 8.5c3.6.6 6 3.6 6 7.2 0 1.3-.3 2.6-.8 3.7M19.5 15.5c-3.6-.6-6-3.6-6-7.2 0-1.3.3-2.6.8-3.7" />
        </>
      )}
      {name === "menu" && (
        <>
          {[[8.5, 8.5], [15.5, 8.5], [8.5, 15.5], [15.5, 15.5]].map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2} fill="currentColor" />)}
        </>
      )}
      {name === "close" && <path {...common} d="M6.5 6.5l11 11M17.5 6.5l-11 11" />}
      {name === "plus" && <path {...common} d="M12 5v14M5 12h14" />}
      {name === "team" && (
        <>
          <circle {...common} cx={9} cy={8.5} r={3} />
          <path {...common} d="M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8M15.5 5.8a3 3 0 010 5.4M17 14.4c1.8.6 3 2.2 3.5 4.6" />
        </>
      )}
      {name === "scan" && <path {...common} d="M4 9V6.5A2.5 2.5 0 016.5 4H9M15 4h2.5A2.5 2.5 0 0120 6.5V9M20 15v2.5a2.5 2.5 0 01-2.5 2.5H15M9 20H6.5A2.5 2.5 0 014 17.5V15M8 12h8" />}
      {name === "share" && <path {...common} d="M12 4v11M7.5 8.5L12 4l4.5 4.5M5 13v4.5A2.5 2.5 0 007.5 20h9a2.5 2.5 0 002.5-2.5V13" />}
      {name === "chevron" && <path {...common} d="M9.5 6l6 6-6 6" />}
      {name === "star" && <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z" fill="currentColor" />}
    </svg>
  );
}
