// @arena/icons: one icon set for web and React Native, as path data, drawn by the brand rules (docs/15 §5;
// owner, 18 Dec 2026: "use the icon rules in the brand document to build and use any icon where needed"):
// 24-unit grid, drawn inside 2 to 22 · stroke 1.75 (--icon-stroke), round caps and joins · radius 2 on rectangles ·
// dots r ≥ 1.25 · sizes 16 / 20 / 24 / 32 only (bigger goes in a tile) · one colour, taken from the text beside it.
// The brand set: 8 sports (courts seen from above, never a ball or a player), 9 amenities, 10 navigation; the 6 status
// symbols live in @arena/brand. Utility icons (back, close, check…) are drawn the same way.
// ui-web renders the parts with <svg>, ui-native with react-native-svg. A part is stroked unless `fill` is set.
import type { Amenity, Sport } from "@arena/api";

export interface IconPart { d: string; fill?: true; dash?: string }
export type IconSize = 16 | 20 | 24 | 32;
export const ICON_STROKE = 1.75;

const circle = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rect = (x: number, y: number, w: number, h: number, r = 2) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h - 2 * r)}a${r} ${r} 0 0 1 ${r} ${-r}z`;
const p = (d: string): IconPart => ({ d });
const dot = (cx: number, cy: number, r = 1.25): IconPart => ({ d: circle(cx, cy, Math.max(r, 1.25)), fill: true });
const ring = circle(12, 12, 8.5);
// Every court shares one outline: 19 × 13, radius 2, centred.
const court = rect(2.5, 5.5, 19, 13);

export const ICONS = {
  // ── Navigation (10)
  home: [p("M4 11.5 12 4.5l8 7v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"), p("M9.5 20.5v-5.5h5v5.5")],
  search: [p(circle(11, 11, 6.5)), p("M16 16l4.5 4.5")],
  map: [p("M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"), p("M9 4.5v13M15 6.5v13")],
  list: [p("M9 7h11.5M9 12h11.5M9 17h11.5"), dot(4.75, 7), dot(4.75, 12), dot(4.75, 17)],
  filter: [p("M4 7h16M7 12h10M10 17h4")],
  tournaments: [
    p("M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"),
    p("M7.5 6H5.5a2 2 0 0 0 2.3 3.3M16.5 6h2a2 2 0 0 1-2.3 3.3M12 13.5V17M8.5 20.5h7M9.5 20.5c0-2 1.1-3.5 2.5-3.5s2.5 1.5 2.5 3.5"),
  ],
  live: [p(ring), dot(12, 12, 3)],
  notifications: [p("M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"), p("M10 20.5a2 2 0 0 0 4 0")],
  profile: [p(circle(12, 8.5, 4)), p("M4.5 20.5c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7")],
  bookings: [
    p("M3.5 9a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v1.5a2.5 2.5 0 0 0 0 5V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2v-1.5a2.5 2.5 0 0 0 0-5z"),
    { d: "M9.5 7v12", dash: "2 2.6" },
  ],

  // ── Sports (8): courts from above, each told apart by its lines.
  pitch: [p(court), p("M12 5.5v13M2.5 9h3.5v6H2.5M21.5 9H18v6h3.5"), p(circle(12, 12, 2.2))],
  // 11-a-side (owner, 23 Dec 2026): the full-size pitch. Same outline and centre circle as the 5-a-side pitch, but the
  // penalty boxes are wider and taller (5 × 8, against 3.5 × 6), so the two read apart at 16 and 20.
  pitch11: [p(court), p("M12 5.5v13M2.5 8h5v8h-5M21.5 8h-5v8h5"), p(circle(12, 12, 2.2))],
  basketball: [p(court), p("M12 5.5v13M2.5 8c3.6 0 5.5 1.8 5.5 4s-1.9 4-5.5 4M21.5 8c-3.6 0-5.5 1.8-5.5 4s1.9 4 5.5 4"), p(circle(12, 12, 1.75))],
  tennis: [p(court), p("M2.5 8.5h19M2.5 15.5h19M7 8.5v7M17 8.5v7M12 3.5v17")],
  volleyball: [p(court), p("M12 3.5v17M8.5 5.5v13M15.5 5.5v13")],
  // Padel: the walls open at the net, where the doors are.
  padel: [p("M10.5 5.5h-6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h6M13.5 5.5h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-6"), p("M12 7.5v9M7 5.5v13M17 5.5v13M7 12h10")],
  track: [p("M8 6h8a6 6 0 0 1 0 12H8A6 6 0 0 1 8 6z"), p("M8 9.5h8a2.5 2.5 0 0 1 0 5H8a2.5 2.5 0 0 1 0-5z")],
  pool: [p(court), { d: "M2.5 9.8h19M2.5 14.2h19", dash: "1.5 2.5" }],

  // ── Amenities (the brand's 9, plus changing rooms and water)
  floodlights: [p(rect(5.5, 3, 13, 7)), dot(9, 6.5), dot(15, 6.5), p("M12 10v10.5M8.5 20.5h7")],
  showers: [p("M12 3v3M6 10.5a6 6 0 0 1 12 0z"), dot(8.5, 14), dot(12, 14), dot(15.5, 14), dot(10.25, 18), dot(13.75, 18)],
  parking: [p(rect(3.5, 3.5, 17, 17)), p("M9.5 16.5v-9H13a2.75 2.75 0 0 1 0 5.5H9.5")],
  tuck_shop: [
    p("M4 9.5 5.5 4.5h13L20 9.5M4 9.5a2.67 2.67 0 0 0 5.33 0 2.67 2.67 0 0 0 5.34 0A2.67 2.67 0 0 0 20 9.5"),
    p("M5.5 12v8.5h13V12M10 20.5v-5h4v5"),
  ],
  seating: [p("M3.5 19.5h17M3.5 19.5v-4H9v-4h5.5v-4h6v12")],
  cctv: [p("M3.5 8 16.5 4.5l1.5 5.5L5 13.5z"), p("M12 12.3l1.3 4.2h5M18.3 14v5.5")],
  accessible: [dot(11, 4.5, 1.5), p("M11 7.5v6h5l2 5M11 10h4M8.5 11.5a5 5 0 1 0 6.6 7.2")],
  verified: [p("M12 3.5 19 6v5.5c0 4.2-3 7.3-7 9-4-1.7-7-4.8-7-9V6z"), p("M9 12l2.2 2.2L15.5 10")],
  location: [p("M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"), p(circle(12, 10, 2.3))],
  changing_rooms: [p("M10.25 6.25A1.75 1.75 0 1 1 12 8c0 .4 0 .7 0 1M12 9l-8.4 6.3a1 1 0 0 0 .6 1.8h15.6a1 1 0 0 0 .6-1.8z")],
  water: [p("M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z")],

  // ── Utility, drawn by the same rules
  // Four dots, 2 × 2 (owner, 19 Dec 2026: "replace the hamburger icon on the homepage to the 4 dots menu icon").
  menu: [dot(7.5, 7.5, 2.25), dot(16.5, 7.5, 2.25), dot(7.5, 16.5, 2.25), dot(16.5, 16.5, 2.25)],
  back: [p("M14.5 5.5 8 12l6.5 6.5")],
  chevron: [p("M9.5 6l6 6-6 6")],
  // Stop and start what moves by itself (the Sponsored board, 23 Dec 2026): two bars, and a triangle with its point to the right.
  pause: [p("M9 5.5v13M15 5.5v13")],
  play: [p("M8.5 5.5v13l10-6.5z")],
  // Opens the thing the card is about (the next game on Home).
  open: [p("M7 17 17 7M9 7h8v8")],
  down: [p("M6 9.5l6 6 6-6")],
  close: [p("M6.5 6.5l11 11M17.5 6.5l-11 11")],
  plus: [p("M12 5v14M5 12h14")],
  minus: [p("M5 12h14")],
  check: [p("M5 12.5l4.5 4.5L19 7.5")],
  share: [p("M12 4v11M7.5 8.5L12 4l4.5 4.5M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5")],
  scan: [p("M4 9V6a2 2 0 0 1 2-2h3M15 4h3a2 2 0 0 1 2 2v3M20 15v3a2 2 0 0 1-2 2h-3M9 20H6a2 2 0 0 1-2-2v-3M8 12h8")],
  heart: [p("M12 19.5s-7.5-4.4-7.5-9.6A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z")],
  team: [p(circle(9, 8.5, 3)), p("M3.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8M15.5 5.8a3 3 0 010 5.4M17 14.4c1.8.6 3 2.2 3.5 4.6")],
  info: [p(ring), p("M12 11v5.5"), dot(12, 7.75)],
  alert: [p(ring), p("M12 7.5V13"), dot(12, 16.25)],
  clock: [p(ring), p("M12 7.5V12l3 2")],
  calendar: [p(rect(3.5, 5, 17, 15.5)), p("M3.5 10h17M8 3v4M16 3v4")],
  camera: [p("M4 9a2 2 0 0 1 2-2h1.8l1.5-2h5.4l1.5 2H18a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"), p(circle(12, 12.75, 3.25))],
  offline: [p("M3.5 9a13 13 0 0 1 17 0M6.5 12.5a8.5 8.5 0 0 1 11 0M9.5 16a4 4 0 0 1 5 0"), p("M4 4l16 16")],
  star: [{ d: "M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z", fill: true }],
  starOutline: [p("M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 16.9l-5.3 2.8 1.1-5.9-4.3-4.1 5.9-.8z")],
  // Merchant mode (Phase 7): three bars for Earnings, a handset for phone bookings, three dots for a row's own menu.
  chart: [p("M4 20h16"), p("M7.5 16.5v-5M12 16.5v-9M16.5 16.5v-3")],
  phone: [p("M6 4.5h3l1.6 4-2 1.5a11.5 11.5 0 0 0 5.4 5.4l1.5-2 4 1.6v3a1.5 1.5 0 0 1-1.6 1.5A15 15 0 0 1 4.5 6.1 1.5 1.5 0 0 1 6 4.5z")],
  more: [dot(5.5, 12, 1.75), dot(12, 12, 1.75), dot(18.5, 12, 1.75)],
  // The player's bookings, feed and account (P14–P27, 19 Dec 2026): a chat bubble, a gear, a bin, a gallery, a card, a door, a page.
  chat: [p("M5.5 4.5h13a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4.5 3.5v-3.5h-1a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z")],
  settings: [p(circle(12, 12, 3)), p(circle(12, 12, 7)), p("M12 2.5V5M12 19v2.5M2.5 12H5M19 12h2.5M5.28 5.28l1.77 1.77M16.95 16.95l1.77 1.77M5.28 18.72l1.77-1.77M16.95 7.05l1.77-1.77")],
  trash: [p("M4.5 6.5h15M9.5 6.5v-2h5v2M6.5 6.5l.9 13a1 1 0 0 0 1 .9h7.2a1 1 0 0 0 1-.9l.9-13"), p("M10 10.5v6M14 10.5v6")],
  gallery: [p(rect(3.5, 4.5, 17, 15)), p("M3.5 16l4.5-4.5 4 4 2.5-2.5 6 6"), dot(15.5, 9, 1.5)],
  card: [p(rect(2.5, 5.5, 19, 13)), p("M2.5 10h19M6.5 15h4")],
  logout: [p("M10 4.5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h4"), p("M15 16l4-4-4-4M19 12H9.5")],
  document: [p("M6.5 3.5h7l5 5v11a2 2 0 0 1-2 2h-10a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-2z"), p("M13.5 3.5v5h5M8.5 13h7M8.5 17h5")],
  // Passwords (owner, 22 Dec 2026, 14:10: every account uses a password, no codes): show and hide what you typed.
  eye: [p("M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"), p(circle(12, 12, 3))],
  eye_off: [
    p("M9.9 5.75A9.5 9.5 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.55 3.4M15.4 17.7a9.4 9.4 0 0 1-3.4.8C6 18.5 2.5 12 2.5 12a16.8 16.8 0 0 1 3.95-4.45"),
    p("M9.9 9.9a3 3 0 0 0 4.2 4.2"),
    p("M4.5 4.5l15 15"),
  ],
} satisfies Record<string, IconPart[]>;

export type IconName = keyof typeof ICONS;

export const SPORT_ICON: Record<Sport, IconName> = {
  football5: "pitch",
  football11: "pitch11",
  basketball: "basketball",
  tennis: "tennis",
  volleyball: "volleyball",
  padel: "padel",
  track: "track",
  swimming: "pool",
};

export const AMENITY_ICON: Record<Amenity, IconName> = {
  floodlights: "floodlights",
  showers: "showers",
  parking: "parking",
  tuck_shop: "tuck_shop",
  seating: "seating",
  cctv: "cctv",
  accessible: "accessible",
  changing_rooms: "changing_rooms",
  water: "water",
};

/** The four tabs (owner, 18 Dec: icon only). Explore takes the brand's Map icon. */
export const TAB_ICON = { home: "home", explore: "map", tournaments: "tournaments", bookings: "bookings", live: "live" } as const satisfies Record<string, IconName>;

// The empty-state drawings, shared by ui-web and ui-native.
export * from "./empty";

// The sign-in marks (Apple, Google, Facebook), drawn as their owners publish them.
export * from "./providers";

// The team badge shapes.
export * from "./badges";
