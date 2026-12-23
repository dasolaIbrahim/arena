import { useId, type CSSProperties, type ReactNode } from "react";
import { WORDMARK } from "./wordmark";

export { WORDMARK };

/**
 * The Live Pin, drawn to the final brand book (docs/15_brand_final.md §1; ARENA_Brand_Identity_Final.pdf pp 5-13, 24-26).
 * 48-unit grid. The geometry below is the brand's construction drawing; it is for checking and for this prototype only.
 * When 07_Final_Assets/logos arrives, the SVG paths are swapped for the files and the props stay the same.
 * Keep the numbers in step with packages/brand/scripts/build-svg.mjs, which writes brand/svg from the same drawing.
 */

export type Status = "live" | "available" | "booked" | "full" | "ask" | "closed";
export type Sport = "football5" | "football11" | "basketball" | "tennis" | "volleyball" | "padel" | "track" | "swimming";

/** The mark box, dot included: x 6 to 44.75, y 1.25 to 46.5. */
export const MARK_BOX = { x: 6, y: 1.25, w: 38.75, h: 45.25 } as const;
export const PIN_VIEWBOX = `${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`;
/** Stadium head 36 × 27 (ends r 13.5) from y 4, flanks tangent from each end circle to the tip at (24, 46.5). */
export const HEAD_PATH = "M19.5 4H28.5A13.5 13.5 0 0 1 39.39 25.47L24 46.5L8.61 25.47A13.5 13.5 0 0 1 19.5 4Z";
/** Pitch cut 24 × 14, r 7, centred in the head. */
export const PITCH_CUT = { x: 12, y: 10.5, w: 24, h: 14, r: 7 } as const;
/** Centre bar 15 × 5, r 2.5, 4.5 clear of the cut all round. */
export const CENTRE_BAR = { x: 16.5, y: 15, w: 15, h: 5, r: 2.5 } as const;
/** Live dot r 4.25 at (40.5, 5.5), with a 2.25 cut ring into the head. */
export const DOT = { cx: 40.5, cy: 5.5, r: 4.25, ring: 6.5 } as const;
/** Sport pins draw the court from above in a 22 × 13 window where the pitch was, lines 1.6 units. */
export const COURT_WINDOW = { x: 13, y: 11, w: 22, h: 13 } as const;

const LIVE = "var(--color-brand-live)";
/** Badge glyphs are always Black, in both themes (brand book pp 23-24). */
const GLYPH = "var(--palette-black)";
const STATUS_DOT: Record<Status, string> = {
  live: "var(--color-status-live-dot)",
  available: "var(--color-status-available-dot)",
  booked: "var(--color-status-booked-dot)",
  full: "var(--color-status-full-dot)",
  ask: "var(--color-status-ask-dot)",
  closed: "var(--color-status-closed-dot)",
};

export const STATUS_LABEL: Record<Status, string> = {
  live: "Live",
  available: "Available",
  booked: "Booked",
  full: "Full",
  ask: "Ask",
  closed: "Closed",
};

/** How the pin's dot is coloured: Live green (the primary logo) or the pin's own colour (one-colour versions). */
export type DotMode = "live" | "mono";

/**
 * The shoulder: the live dot, or a status badge in its place (brand book p 24).
 * Each badge is a colour and a glyph, so it reads in greyscale. Glyphs are Black.
 */
export function ShoulderBadge({ status, dot = "live", pulse = false }: { status?: Status; dot?: DotMode; pulse?: boolean }) {
  const { cx, cy, r } = DOT;
  if (!status) return <circle cx={cx} cy={cy} r={r} fill={dot === "live" ? LIVE : "currentColor"} />;
  if (status === "available") {
    return <circle cx={cx} cy={cy} r={3.45} fill="none" stroke={STATUS_DOT.available} strokeWidth={1.6} />;
  }
  return (
    <g>
      {status === "live" && pulse && (
        <circle className="arena-pulse-ring" cx={cx} cy={cy} r={r} fill="none" stroke={STATUS_DOT.live} strokeWidth={1} />
      )}
      <circle className={status === "live" && pulse ? "arena-pulse-dot" : undefined} cx={cx} cy={cy} r={r} fill={STATUS_DOT[status]} />
      {status === "live" && (
        <>
          <circle cx={cx} cy={cy} r={2.3} fill="none" stroke={GLYPH} strokeWidth={1.1} />
          <circle cx={cx} cy={cy} r={0.9} fill={GLYPH} />
        </>
      )}
      {status === "booked" && <path d="M38.5 5.6L39.9 7L42.6 4.1" fill="none" stroke={GLYPH} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />}
      {status === "full" && (
        <>
          <rect x={38.65} y={6} width={1} height={1.7} rx={0.3} fill={GLYPH} />
          <rect x={40} y={5} width={1} height={2.7} rx={0.3} fill={GLYPH} />
          <rect x={41.35} y={4} width={1} height={3.7} rx={0.3} fill={GLYPH} />
        </>
      )}
      {status === "ask" && (
        <>
          <path d="M39.3 4.4C39.3 3.4 39.9 2.9 40.6 2.9C41.3 2.9 41.8 3.4 41.8 4.1C41.8 5 40.5 5.1 40.5 6.1" fill="none" stroke={GLYPH} strokeWidth={1.1} strokeLinecap="round" />
          <circle cx={40.5} cy={7.6} r={0.6} fill={GLYPH} />
        </>
      )}
      {status === "closed" && <rect x={38.3} y={4.9} width={4.4} height={1.2} rx={0.6} fill={GLYPH} />}
    </g>
  );
}

/** Court lines seen from above, inside the 22 × 13 window, 1.6 units thick. Drawn as cuts through the head (stroke = the mask). */
function CourtLines({ sport, stroke }: { sport: Sport; stroke: string }) {
  const { x, y, w, h } = COURT_WINDOW;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const p = { fill: "none", stroke, strokeWidth: 1.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const outer = <rect x={x} y={y} width={w} height={h} rx={1.5} />;
  switch (sport) {
    case "football5":
      return (
        <g {...p}>
          {outer}
          <path d={`M${cx} ${y}V${y + h}`} />
          <circle cx={cx} cy={cy} r={2.6} />
          <path d={`M${x} ${y + 3.5}H${x + 4}V${y + h - 3.5}H${x} M${x + w} ${y + 3.5}H${x + w - 4}V${y + h - 3.5}H${x + w}`} />
        </g>
      );
    case "football11":
      // The full-size pitch: wider, taller penalty boxes than the 5-a-side pin (5 × 8 against 4 × 6).
      return (
        <g {...p}>
          {outer}
          <path d={`M${cx} ${y}V${y + h}`} />
          <circle cx={cx} cy={cy} r={2.2} />
          <path d={`M${x} ${y + 2.5}H${x + 5}V${y + h - 2.5}H${x} M${x + w} ${y + 2.5}H${x + w - 5}V${y + h - 2.5}H${x + w}`} />
        </g>
      );
    case "basketball":
      return (
        <g {...p}>
          {outer}
          <path d={`M${cx} ${y}V${y + h}`} />
          <circle cx={cx} cy={cy} r={2.2} />
          <path d={`M${x} ${y + 3}H${x + 5.5}V${y + h - 3}H${x} M${x + w} ${y + 3}H${x + w - 5.5}V${y + h - 3}H${x + w}`} />
          <path d={`M${x + 5.5} ${cy - 2.4}A2.4 2.4 0 0 1 ${x + 5.5} ${cy + 2.4} M${x + w - 5.5} ${cy - 2.4}A2.4 2.4 0 0 0 ${x + w - 5.5} ${cy + 2.4}`} />
        </g>
      );
    case "tennis":
      return (
        <g {...p}>
          {outer}
          <path d={`M${cx} ${y - 1}V${y + h + 1}`} />
          <path d={`M${x + 5.5} ${y}V${y + h} M${x + w - 5.5} ${y}V${y + h}`} />
          <path d={`M${x + 5.5} ${cy}H${x + w - 5.5}`} />
        </g>
      );
    case "volleyball":
      return (
        <g {...p}>
          {outer}
          <path d={`M${cx} ${y - 1.5}V${y + h + 1.5}`} />
          <path d={`M${x + 7.5} ${y}V${y + h} M${x + w - 7.5} ${y}V${y + h}`} />
        </g>
      );
    case "padel":
      return (
        <g {...p}>
          <rect x={x} y={y} width={w} height={h} rx={2} strokeWidth={2} />
          <path d={`M${cx} ${y}V${y + h}`} />
          <path d={`M${x + 3.5} ${y}V${y + h} M${x + w - 3.5} ${y}V${y + h}`} />
          <path d={`M${x} ${cy}H${x + 3.5} M${x + w - 3.5} ${cy}H${x + w}`} />
        </g>
      );
    case "track":
      return (
        <g {...p}>
          <rect x={x} y={y} width={w} height={h} rx={h / 2} />
          <rect x={x + 4} y={y + 3.25} width={w - 8} height={h - 6.5} rx={(h - 6.5) / 2} />
        </g>
      );
    case "swimming":
      return (
        <g {...p}>
          {outer}
          <path d={`M${x} ${y + 3.25}H${x + w} M${x} ${cy}H${x + w} M${x} ${y + h - 3.25}H${x + w}`} strokeDasharray="1.6 1.4" />
        </g>
      );
  }
}

export interface PinShapeProps {
  /** A status badge takes the dot's place. No status = the live dot. */
  status?: Status;
  /** Live green dot (primary) or the pin's own colour (one-colour versions). Ignored when a status is set. */
  dot?: DotMode;
  /** A sport pin: the court replaces the pitch. */
  sport?: Sport;
  /** The live badge pulses (only while something is live). Still under reduced motion. */
  pulse?: boolean;
}

/**
 * The pin as a group in the 48-unit grid: head with the pitch cut and the dot's cut ring as true holes (a mask),
 * the centre bar, and the shoulder. `fill` is the pin colour; holes show whatever is behind.
 */
export function PinShape({ status, dot, sport, pulse, fill = "currentColor" }: PinShapeProps & { fill?: string }) {
  const id = useId();
  const maskId = `pin${id.replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <g>
      <mask id={maskId} maskUnits="userSpaceOnUse" x={0} y={-2} width={48} height={50}>
        <path d={HEAD_PATH} fill="#fff" />
        {sport ? (
          <CourtLines sport={sport} stroke="#000" />
        ) : (
          <rect x={PITCH_CUT.x} y={PITCH_CUT.y} width={PITCH_CUT.w} height={PITCH_CUT.h} rx={PITCH_CUT.r} fill="#000" />
        )}
        <circle cx={DOT.cx} cy={DOT.cy} r={DOT.ring} fill="#000" />
      </mask>
      <path d={HEAD_PATH} fill={fill} mask={`url(#${maskId})`} />
      {!sport && <rect x={CENTRE_BAR.x} y={CENTRE_BAR.y} width={CENTRE_BAR.w} height={CENTRE_BAR.h} rx={CENTRE_BAR.r} fill={fill} />}
      <ShoulderBadge status={status} dot={dot} pulse={pulse} />
    </g>
  );
}

export interface PinMarkProps extends PinShapeProps {
  /** Height in px (the width follows the mark box). Minimum 16; below 24, use the app icon tile. */
  size?: number;
  /** Pin colour. Defaults to the theme's brand pin: chalk on dark grounds, black on light ones. */
  color?: string;
  title?: string;
  className?: string;
  style?: CSSProperties;
}

/** The Live Pin mark, with an optional status badge or sport court. */
export function PinMark({ status, dot = "live", sport, pulse, size = 32, color = "var(--color-brand-pin)", title, className, style }: PinMarkProps) {
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  return (
    <svg
      viewBox={PIN_VIEWBOX}
      width={w}
      height={size}
      className={className}
      style={{ color, display: "block", overflow: "visible", flex: "none", ...style }}
      role={title ? "img" : "presentation"}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <PinShape status={status} dot={dot} sport={sport} pulse={pulse} />
    </svg>
  );
}

export interface MapPinProps extends Omit<PinMarkProps, "sport"> {
  sport: Sport;
  selected?: boolean;
}

/** A map marker: the pin with the sport's court cut through the head, plus the status badge. 32 to 48 px; below 32 use PinMark. */
export function MapPin({ sport, status, pulse, size = 40, color = "var(--color-brand-pin)", selected, title, className, style }: MapPinProps) {
  const w = (size * MARK_BOX.w) / MARK_BOX.h;
  return (
    <svg
      viewBox={PIN_VIEWBOX}
      width={w}
      height={size}
      className={className}
      style={{ color, display: "block", overflow: "visible", flex: "none", ...style }}
      role="img"
      aria-label={title ?? `${sport} ${status ? STATUS_LABEL[status] : ""}`.trim()}
    >
      {selected && <path d={HEAD_PATH} fill="none" stroke="var(--color-text-primary)" strokeWidth={2.5} strokeLinejoin="round" />}
      <PinShape status={status} sport={sport} pulse={pulse} />
    </svg>
  );
}

/** The badge alone, for StatusBadge pills in lists and text (brand book p 24: "the badge leads a pill"). */
export function StatusSymbol({ status, size = 16, pulse, className, style }: { status: Status; size?: number; pulse?: boolean; className?: string; style?: CSSProperties }) {
  const r = DOT.r;
  return (
    <svg viewBox={`${DOT.cx - r} ${DOT.cy - r} ${2 * r} ${2 * r}`} width={size} height={size} className={className} style={{ display: "block", overflow: "visible", flex: "none", ...style }} aria-hidden="true">
      <ShoulderBadge status={status} pulse={pulse} />
    </svg>
  );
}

/**
 * The app icon master: Night ground, chalk pin at 59.5% of the height, live dot, in a 76-unit square. The system crops the
 * corners; pass a radius to preview one. `outline` adds the hairline the brand's posters draw round the tile on dark grounds.
 */
export function AppIcon({ size = 64, radius = 0, outline = false, className, style }: { size?: number; radius?: number; outline?: boolean; className?: string; style?: CSSProperties }) {
  const tx = (76 - MARK_BOX.w) / 2 - MARK_BOX.x;
  const ty = (76 - MARK_BOX.h) / 2 - MARK_BOX.y;
  return (
    <svg viewBox="0 0 76 76" width={size} height={size} className={className} style={{ display: "block", flex: "none", ...style }} role="img" aria-label="ARENA app icon">
      <rect width={76} height={76} rx={radius} fill="var(--color-brand-night)" />
      {outline && <rect x={0.5} y={0.5} width={75} height={75} rx={Math.max(radius - 0.5, 0)} fill="none" stroke="var(--color-line-strong)" strokeWidth={1} />}
      <g transform={`translate(${tx} ${ty})`}>
        <PinShape fill="var(--palette-chalk)" dot="live" />
      </g>
    </svg>
  );
}

export interface LogoProps {
  variant?: "mark" | "wordmark" | "lockup" | "stacked";
  status?: Status;
  /** The mark's height in px. Lockup geometry follows from it (mark = 1.75 C; stacked mark = 2.2 C). */
  size?: number;
  color?: string;
  dot?: DotMode;
  pulse?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * The lockup geometry, in C (the cap height), from the book (ed. 2, p 13): the mark is 1.75 C tall beside the wordmark,
 * centred on the capitals (0.37 C above them, 0.37 C below the baseline); the wordmark is 5.4 C wide. Stacked: the mark
 * is 2.2 C tall, 1 C above the caps. The gap from the dot to the A was the book's 0.56 C until the team tightened it to
 * 0.36 C (meeting, 20 Dec 2026: "tighten the spacing between the logo and wordmark"; applied 22 Dec after five options).
 */
export const LOCKUP = { markC: 1.75, gapC: 0.36, stackedMarkC: 2.2, stackedGapC: 1 } as const;

/** The wordmark: ARENA in Sora ExtraBold, drawn as outlines (never live text), one cap height tall. */
export function Wordmark({ cap, color = "var(--color-brand-pin)", title, className, style }: { cap: number; color?: string; title?: string; className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox={WORDMARK.viewBox} width={WORDMARK.widthC * cap} height={cap} className={className}
      style={{ color, display: "block", overflow: "visible", flex: "none", ...style }}
      role={title ? "img" : "presentation"} aria-label={title} aria-hidden={title ? undefined : true}>
      <path d={WORDMARK.d} fill="currentColor" />
    </svg>
  );
}

/**
 * The logo. `size` is the mark's height: in the horizontal lockup the whole lockup is that tall and 7.26 × C wide.
 * The wordmark is Sora ExtraBold (book ed. 2); the brand's own outline files replace it when 07_Final_Assets arrives.
 */
export function Logo({ variant = "lockup", status, size = 28, color = "var(--color-brand-pin)", dot = "live", pulse, className, style }: LogoProps) {
  const stacked = variant === "stacked";
  const C = size / (stacked ? LOCKUP.stackedMarkC : LOCKUP.markC);
  if (variant === "wordmark") return <Wordmark cap={C} color={color} title="ARENA" className={className} style={style} />;
  if (variant === "mark") return <PinMark status={status} size={size} color={color} dot={dot} pulse={pulse} className={className} style={style} title="ARENA" />;
  return (
    <span className={className} role="img" aria-label="ARENA"
      style={{ display: "inline-flex", flexDirection: stacked ? "column" : "row", alignItems: "center", gap: (stacked ? LOCKUP.stackedGapC : LOCKUP.gapC) * C, ...style }}>
      <PinMark status={status} size={size} color={color} dot={dot} pulse={pulse} />
      <Wordmark cap={C} color={color} />
    </span>
  );
}
