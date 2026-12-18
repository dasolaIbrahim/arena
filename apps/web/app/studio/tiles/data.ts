import type { Sport, Status } from "@arena/brand";

/** The frozen content every tile shows (studio/tiles/brief.md). Money in kobo, times "HH:MM". One export, used by A, B and C. */

export type SlotState = "past" | "live" | "taken" | "free";

export interface Slot {
  start: string;
  state: SlotState;
}

export interface NearbyArena {
  name: string;
  venue: string;
  sport: Sport;
  status: Status;
  playing?: number;
  /** Position on the 390 × 520 map, in px. */
  x: number;
  y: number;
}

export const tileData = {
  headline: "Tap the green dot",
  support: "Someone's playing there right now. Go and join them",
  arena: {
    name: "Pitch A",
    venue: "Legends Court",
    area: "Surulere",
    distanceKm: 2.1,
    sport: "football5" as Sport,
    rating: 4.7,
    ratingCount: 82,
    priceFromKobo: 1250000,
    status: "live" as Status,
    playing: 8,
    // 18 Dec: pitch-lights.jpg dropped (purple sky, on the brand's no list); pitch-player.jpg dropped
    // (European club boards). The brand asks for warm, real players, so a 5-a-side night game it is.
    photo: "/tiles/night-run.jpg",
    photoAlt: "A player running across a floodlit pitch at night",
    /** Intrinsic size, so every tile can set width and height without guessing. Portrait. */
    photoSize: [1200, 1800] as const,
    openTill: "23:00",
  },
  /** Today, 4 pm to 11 pm. 7 pm and 8 pm are the selection: start 7 pm, end 8 pm, one hour. */
  slots: [
    { start: "16:00", state: "past" },
    { start: "17:00", state: "live" },
    { start: "18:00", state: "taken" },
    { start: "19:00", state: "free" },
    { start: "20:00", state: "free" },
    { start: "21:00", state: "taken" },
    { start: "22:00", state: "free" },
    { start: "23:00", state: "free" },
  ] as Slot[],
  selected: { start: "19:00", end: "20:00" },
  dates: [
    new Date(2026, 11, 18),
    new Date(2026, 11, 19),
    new Date(2026, 11, 20),
    new Date(2026, 11, 21),
    new Date(2026, 11, 22),
  ],
  booking: {
    code: "ARN-7Q2K",
    date: new Date(2026, 11, 18),
    start: "19:00",
    end: "20:00",
    players: 4,
    slotKobo: 1250000,
    feeKobo: 37500,
    totalKobo: 1287500,
    holdSeconds: 581,
    checkInOpens: "18:45",
  },
  nearby: [
    { name: "Pitch A", venue: "Legends Court", sport: "football5", status: "live", playing: 8, x: 196, y: 236 },
    { name: "Court 1", venue: "Yaba Hoops", sport: "basketball", status: "available", x: 96, y: 150 },
    { name: "Padel 2", venue: "Ikoyi Club", sport: "padel", status: "full", x: 292, y: 352 },
  ] as NearbyArena[],
  tabs: ["Home", "Explore", "Bookings", "Live", "Profile"] as const,
} as const;

export type TileData = typeof tileData;
