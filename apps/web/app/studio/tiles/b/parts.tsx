import { useId, type CSSProperties, type ReactNode } from "react";
import { HEAD_PATH } from "@arena/brand";
import s from "./tile.module.css";

/* Small shared parts for tile B: drawn icons (24 grid, stroke 1.75), the pin as a photo container, the Night map's streets, glass. */

export type IconName = "home" | "explore" | "bookings" | "live" | "profile" | "search" | "back" | "star" | "court5";

const PATHS: Record<IconName, ReactNode> = {
  home: <path d="M4 11.5 12 4.5l8 7V20h-5.5v-5h-5v5H4z" />,
  explore: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.2 8.8 13.6 13.6 8.8 15.2l1.6-4.8z" />
    </>
  ),
  bookings: <path d="M3.5 8.5V6a1 1 0 0 1 1-1h15a1 1 0 0 1 1 1v2.5a3.5 3.5 0 0 0 0 7V18a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1v-2.5a3.5 3.5 0 0 0 0-7z" />,
  live: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none" />
    </>
  ),
  profile: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4.4 3.6-7 8-7s8 2.6 8 7" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </>
  ),
  back: <path d="M15 5l-7 7 7 7" />,
  star: <path fill="currentColor" stroke="none" d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z" />,
  court5: (
    <>
      <rect x="3" y="6" width="18" height="12" rx="1.5" />
      <path d="M12 6v12" />
      <circle cx="12" cy="12" r="2.2" />
      <path d="M3 9.5h3v5H3M21 9.5h-3v5h3" />
    </>
  ),
};

export function Icon({ name, size = 24, className, style }: { name: IconName; size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      style={{ display: "block", flex: "none", ...style }}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

/* The pin as a photo container (poster 01): the picture cut into the head's own outline, the Signal dot large in its cut at the shoulder. */
export const PIN_BOX = { x: 6, y: -1, w: 42, h: 47.5 } as const;
const BIG_DOT = { cx: 39.5, cy: 7, r: 6.25, ring: 8.75 } as const;

export function PinPhoto({
  src,
  alt,
  height,
  pulse = true,
  scrim = false,
  zoom = 1,
  shift = [0, 0],
}: {
  src: string;
  alt: string;
  height: number;
  pulse?: boolean;
  scrim?: boolean;
  /** Enlarge the picture inside the pin (1 = cover). */
  zoom?: number;
  /** Move the picture, as a share of the pin box: [x, y]; negative moves it left or up. */
  shift?: [number, number];
}) {
  const id = `pp${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const w = (height * PIN_BOX.w) / PIN_BOX.h;
  const ih = PIN_BOX.h * zoom;
  const iw = PIN_BOX.w * zoom;
  const ix = PIN_BOX.x - (iw - PIN_BOX.w) / 2 + shift[0] * PIN_BOX.w;
  const iy = PIN_BOX.y - (ih - PIN_BOX.h) / 2 + shift[1] * PIN_BOX.h;
  return (
    <svg viewBox={`${PIN_BOX.x} ${PIN_BOX.y} ${PIN_BOX.w} ${PIN_BOX.h}`} width={w} height={height} role="img" aria-label={alt} style={{ display: "block", flex: "none", overflow: "visible" }}>
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x={-10} y={-12} width={70} height={70}>
          <path d={HEAD_PATH} fill="#fff" />
          <circle cx={BIG_DOT.cx} cy={BIG_DOT.cy} r={BIG_DOT.ring} fill="#000" />
        </mask>
        {/* The brand's scrim for type over a picture: Black 0 → 72% over the lower 55%, flat for the last 15% (brand book p 11). */}
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0.45" style={{ stopColor: "var(--scrim-color)", stopOpacity: 0 }} />
          <stop offset="0.85" style={{ stopColor: "var(--scrim-color)", stopOpacity: "var(--scrim-to)" }} />
          <stop offset="1" style={{ stopColor: "var(--scrim-color)", stopOpacity: "var(--scrim-to)" }} />
        </linearGradient>
      </defs>
      <g mask={`url(#${id})`}>
        <image href={src} x={ix} y={iy} width={iw} height={ih} preserveAspectRatio="xMidYMid slice" />
        {scrim && <rect x={PIN_BOX.x} y={PIN_BOX.y} width={PIN_BOX.w} height={PIN_BOX.h} fill={`url(#${id}g)`} />}
      </g>
      {pulse && <circle className="arena-pulse-ring" cx={BIG_DOT.cx} cy={BIG_DOT.cy} r={BIG_DOT.r} fill="none" stroke="var(--color-brand-live)" strokeWidth={0.6} />}
      <circle className={pulse ? "arena-pulse-dot" : undefined} cx={BIG_DOT.cx} cy={BIG_DOT.cy} r={BIG_DOT.r} fill="var(--color-brand-live)" />
    </svg>
  );
}

/* Night map, poster 02: soft curved streets in a lighter green at two weights. No tiles, no labels. 390 × 520 space. */
export function Streets() {
  const thick = { fill: "none", stroke: "var(--palette-green-700)", strokeWidth: 9, strokeLinecap: "round" as const };
  const thin = { fill: "none", stroke: "var(--palette-green-700)", strokeWidth: 2, strokeLinecap: "round" as const };
  return (
    <svg className={s.streets} viewBox="0 0 390 520" width={390} height={520} aria-hidden="true" preserveAspectRatio="none">
      <path {...thin} d="M-20 224C90 204 210 248 420 214" />
      <path {...thin} d="M214 -20C200 130 236 280 206 540" />
      <path {...thin} d="M-20 430C130 410 250 452 420 420" />
      <path {...thin} d="M352 -20C330 160 372 320 346 540" />
      <path {...thick} d="M-20 132C70 112 170 166 262 142S380 104 420 122" />
      <path {...thick} d="M-20 326C100 306 180 356 274 334S372 304 420 322" />
      <path {...thick} d="M84 -20C66 100 126 210 100 310S70 460 96 540" />
      <path {...thick} d="M300 -20C282 90 336 190 312 290S292 440 322 540" />
    </svg>
  );
}

export function Glass({ className, children, style }: { className?: string; children?: ReactNode; style?: CSSProperties }) {
  return (
    <div className={`${s.glass} ${className ?? ""}`} style={style}>
      {children}
    </div>
  );
}
