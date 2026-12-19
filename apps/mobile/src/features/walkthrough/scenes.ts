// The walkthrough's world (docs/06b): one night map in design units (390 wide, 844 tall, the top 528 in view), seven
// pins, the streets that draw on, the path the player walks in scene 3, and the demo moments each scene proves.
// Data only; WalkthroughStage interpolates all of it from one `progress` value (0 → 4).
import type { Sport, Status } from "@arena/brand/native";
import { ARENAS, ME, showcase } from "@arena/mocks";

export const DESIGN_W = 390;
export const MAP_H = 844;
/** The glass panel with the copy and the buttons, over the bottom of the stage (plus the bottom inset). */
export const PANEL_H = 316;

export const SCENES = 4;
/** Autoplay per scene in ms, about 3.2 s; Share carries the settle into Welcome. */
export const SCENE_MS: readonly number[] = [3200, 3200, 3400, 4200];
/** Where the copy block switches to the next scene on the timeline. */
export const COPY_AT: readonly number[] = [1, 2, 3, 3.85];
/** Each scene's finished frame: what reduce motion shows, and where a jump lands. */
export const END_FRAME: readonly number[] = [0.8, 1.72, 2.82, 3.62, 4];

/** 0 Find · 1 Book · 2 Play · 3 Share · 4 Welcome, for the copy block. */
export function sceneAt(p: number): number {
  "worklet";
  let i = 0;
  while (i < COPY_AT.length && p >= (COPY_AT[i] ?? Infinity)) i++;
  return i;
}

export type StagePin = { id: string; x: number; y: number; sport: Sport; status: Status; size: number };

/** The protagonist: Pitch A at Legends Court, live. (x, y) is the pin's tip. */
export const HERO: StagePin = { id: "legends", x: 196, y: 232, sport: "football5", status: "live", size: 48 };
/** Six more pins: two more Live, three Available, one Full, so the status system is taught without words. */
export const PINS: readonly StagePin[] = [
  { id: "yaba", x: 296, y: 128, sport: "basketball", status: "live", size: 36 },
  { id: "ikeja", x: 84, y: 126, sport: "football5", status: "available", size: 36 },
  { id: "ilupeju", x: 66, y: 262, sport: "basketball", status: "live", size: 36 },
  { id: "lekki", x: 318, y: 322, sport: "padel", status: "available", size: 36 },
  { id: "unity", x: 96, y: 390, sport: "tennis", status: "full", size: 36 },
  { id: "tafawa", x: 246, y: 438, sport: "track", status: "available", size: 36 },
];
/** You, with the 200 m ring. */
export const HERE = { x: 150, y: 468, r: 44 } as const;
/** The check-in radar round the hero: the ring closes from r0 to r1 as you walk in. */
export const RADAR = { r0: 100, r1: 84 } as const;

type Pt = readonly [number, number];
type Curve = { a: Pt; b: Pt; c: Pt; d: Pt; thick?: boolean };

/** Eighteen streets (the budget is 24): soft curves after poster 02, three of them wide. */
const CURVES: readonly Curve[] = [
  { a: [-20, 52], b: [140, 70], c: [260, 40], d: [410, 62] },
  { a: [-20, 118], b: [110, 100], c: [250, 140], d: [410, 112] },
  { a: [-20, 262], b: [100, 240], c: [260, 252], d: [410, 226], thick: true },
  { a: [-20, 392], b: [120, 372], c: [240, 404], d: [410, 376] },
  { a: [-20, 506], b: [130, 490], c: [270, 520], d: [410, 498] },
  { a: [-20, 612], b: [120, 596], c: [260, 626], d: [410, 600] },
  { a: [-20, 706], b: [160, 696], c: [300, 730], d: [410, 700], thick: true },
  { a: [-20, 790], b: [120, 804], c: [280, 780], d: [410, 798] },
  { a: [176, -20], b: [166, 220], c: [206, 520], d: [182, 864], thick: true },
  { a: [50, -20], b: [70, 300], c: [30, 600], d: [56, 864] },
  { a: [126, -20], b: [110, 240], c: [146, 520], d: [118, 864] },
  { a: [258, -20], b: [250, 260], c: [288, 560], d: [262, 864] },
  { a: [336, -20], b: [326, 300], c: [350, 520], d: [334, 864] },
  { a: [386, -20], b: [372, 260], c: [396, 600], d: [382, 864] },
  { a: [-20, 330], b: [120, 300], c: [230, 180], d: [410, 150] },
  { a: [-20, 460], b: [140, 430], c: [260, 560], d: [410, 540] },
  { a: [20, -20], b: [90, 150], c: [240, 290], d: [410, 330] },
  { a: [-20, 180], b: [80, 230], c: [220, 450], d: [300, 864] },
];

const STEPS = 32;
function point(k: Curve, t: number): [number, number] {
  const u = 1 - t;
  const w0 = u * u * u, w1 = 3 * u * u * t, w2 = 3 * u * t * t, w3 = t * t * t;
  return [w0 * k.a[0] + w1 * k.b[0] + w2 * k.c[0] + w3 * k.d[0], w0 * k.a[1] + w1 * k.b[1] + w2 * k.c[1] + w3 * k.d[1]];
}
function measure(k: Curve): { length: number; nearest: number } {
  let length = 0;
  let nearest = Infinity;
  let prev = point(k, 0);
  for (let i = 0; i <= STEPS; i++) {
    const q = point(k, i / STEPS);
    if (i) length += Math.hypot(q[0] - prev[0], q[1] - prev[1]);
    nearest = Math.min(nearest, Math.hypot(q[0] - HERO.x, q[1] - HERO.y));
    prev = q;
  }
  return { length, nearest };
}

export type Street = { d: string; length: number; thick: boolean; from: number; to: number };

/** Streets with their lengths pre-computed (for the dash draw-on), ordered so the ones nearest the hero draw first. */
export const STREETS: readonly Street[] = CURVES.map((k) => ({ k, ...measure(k) }))
  .sort((p, q) => p.nearest - q.nearest)
  .map(({ k, length }, i, all) => {
    const from = 0.04 + 0.3 * (i / (all.length - 1));
    return {
      d: `M${k.a[0]} ${k.a[1]}C${k.b[0]} ${k.b[1]} ${k.c[0]} ${k.c[1]} ${k.d[0]} ${k.d[1]}`,
      length: Math.ceil(length * 1.02) + 2,
      thick: !!k.thick,
      from,
      to: from + 0.24,
    };
  });

/** Scene 3: you walk in from where you were to inside the ring, along a street. Sampled for interpolate(). */
const WALK_CURVE: Curve = { a: [HERE.x, HERE.y], b: [126, 400], c: [238, 322], d: [184, 268] };
const WALK_N = 24;
export const WALK = {
  ts: Array.from({ length: WALK_N + 1 }, (_, i) => i / WALK_N),
  xs: Array.from({ length: WALK_N + 1 }, (_, i) => point(WALK_CURVE, i / WALK_N)[0]),
  ys: Array.from({ length: WALK_N + 1 }, (_, i) => point(WALK_CURVE, i / WALK_N)[1]),
};

const live = ARENAS[0]!;

/** What the scenes show, from the same fixtures the mock API serves (Pitch A · Legends Court, tonight at 7 pm). */
export const DEMO = {
  arena: live,
  booking: showcase.TONIGHT,
  /** Scene 2's lane: four hours, the status each carries, and the one that gets picked. */
  lane: [
    { hhmm: "18:00", status: "available" as const, picked: false },
    { hhmm: "19:00", status: undefined, picked: true },
    { hhmm: "20:00", status: "available" as const, picked: false },
    { hhmm: "21:00", status: "full" as const, picked: false },
  ],
  /** Scene 3: how far you are when check-in opens, and when you are inside the ring. */
  walkFromM: 640,
  walkToM: 120,
  /** Welcome's ticker. */
  liveInLagos: 23,
  /** Scene 4: the result card from the launch film, and the team it goes to. */
  result: { score: "7–5", line: "Bibs win at Yaba Court", photo: "/tiles/night-trophy.jpg" },
  team: ME.teams[0]!,
  players: [{ name: ME.name, src: ME.avatarUrl }, { name: "Kunle Bello" }, { name: "Ada Okafor" }, { name: "Femi Sule" }] as ReadonlyArray<{ name: string; src?: string }>,
} as const;
