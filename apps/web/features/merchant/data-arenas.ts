// W03 Add / edit arena (with W04 folded in, docs/14): the arena as the owner's form edits it.
// TODO(api): the ApiClient has no owner arena endpoints yet. The backend must add these (HANDOFF.md §3 should list them):
//   GET    /merchant/arenas/:id                 arenaForEdit(id): the arena plus the fields the public Arena lacks today
//                                                (description, surface, shortest and longest booking)
//   PUT    /merchant/arenas/:id                 saveArena(id, values)       edits go live at once
//   PUT    /merchant/arenas/draft               saveDraft(values)           the one autosaved draft of a new arena
//   DELETE /merchant/arenas/draft               clearDraft()
//   POST   /merchant/arenas                     publishArena(values)        a new arena, live at once (owner, 22 Dec 2026, 13:33:
//                                                nothing an owner creates waits for ARENA's review)
//   POST   /merchant/uploads/photos             uploadPhoto(file)           the server compresses to WebP and returns a Photo
//   GET    /merchant/arenas/:id/bookings?from=now&count=1   futureBookings(id)   for the remove warning
//   DELETE /merchant/arenas/:id                 removeArena(id)             refused while bookings remain
// Money is kobo both ways. Until then this module keeps the owner's edits in memory for the session, with the mock
// client's latency and network scenarios (as data.ts does). Mock only: a saved edit is written onto the fixture record,
// so the switcher, the arena list and Policies show the new name and prices at once. A published arena is kept in
// localStorage (see "New arenas published from this browser" below) until GET /merchant/arenas returns it.
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { ApiError, type Amenity, type Arena, type CancellationPreset, type Photo, type Sport } from "@arena/api";
import { OWNER, OWNER_ARENAS, arenaLinkFor, bookingsOn, dayFrom, is, priceBreakdown } from "@arena/mocks";
import type { OwnerArena } from "./data";
import { readLocal, thumbOf, useLocalRaw, writeLocal } from "./local-store";

export type Surface = "turf" | "grass" | "hard" | "wood" | "clay" | "sand" | "tartan" | "pool";
/** The grounds each sport is played on; the first is the default. */
export const SURFACES: Record<Sport, Surface[]> = {
  football5: ["turf", "grass", "hard"],
  football11: ["grass", "turf"],
  basketball: ["hard", "wood"],
  tennis: ["hard", "clay", "grass"],
  volleyball: ["sand", "wood", "hard"],
  padel: ["turf", "hard"],
  track: ["tartan", "grass"],
  swimming: ["pool"],
};
export const SPORTS: Sport[] = ["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"];
export const AMENITIES: Amenity[] = ["floodlights", "changing_rooms", "parking", "showers", "water", "seating", "tuck_shop", "cctv", "accessible"];
export const BUFFERS = [0, 10, 15, 30] as const;
export const SHORTEST = [60, 90, 120] as const;
export const LONGEST = [60, 90, 120, 180, 240] as const;
export const MAX_PHOTOS = 10;
export const NAME_MAX = 40;
export const DESCRIPTION_MAX = 160;
export const PRICE_MIN = 100_000; // ₦1,000 in kobo
/** What a player pays and what the owner gets for one weekday hour at this price (₦12,500 until one is set). Kobo. Mock: the BRD rules in @arena/mocks. */
export function payExample(priceKobo: number) {
  const p = priceBreakdown(priceKobo >= PRICE_MIN ? priceKobo : 1_250_000, { online: true });
  return { pays: p.total.amount, net: p.ownerNet?.amount ?? p.slot.amount };
}

export interface DraftPhoto { id: string; url: string; alt: string; state: "ready" | "uploading" | "failed"; progress: number }
export interface LatLng { lat: number; lng: number }
export interface ArenaValues {
  name: string;
  venueName: string;
  description: string;
  sport: Sport;
  surface: Surface;
  indoor: boolean;
  address: string;
  area: string;
  location: LatLng;
  amenities: Amenity[];
  photos: DraftPhoto[];
  /** Kobo. 0 means not set yet. */
  priceWeekday: number;
  priceWeekend: number;
  bufferMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  /** Chosen when the arena is created; after that it lives on Policies (W06), which keeps its change log. */
  cancellationPreset: CancellationPreset;
}
export interface EditableArena { id: string; values: ArenaValues; rating: Arena["rating"] }

// ── Session state (the mock's database)
interface Extras { description: string; surface: Surface; minMinutes: number; maxMinutes: number }
// First drafted by qwen2.5:14b, edited by hand.
const DESCRIPTIONS: Record<string, string> = {
  "Pitch A": "The main floodlit pitch, five minutes from the National Stadium. Changing rooms and parking on site.",
  "Pitch B": "Beside Pitch A and a little quieter. Same turf, same lights, easy parking.",
  "Pitch C": "The smaller pitch at the back. Good for training and short games.",
};
const state = {
  extras: new Map<string, Extras>(OWNER_ARENAS.map((a) => [a.id, { description: DESCRIPTIONS[a.name] ?? "", surface: SURFACES[a.sport][0]!, minMinutes: 60, maxMinutes: 180 }])),
  draft: null as ArenaValues | null,
  submitted: [] as { id: string; values: ArenaValues; at: string }[],
  removed: new Set<string>(),
};

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Latency and the network scenarios, as the mock client does them. Writes still land while offline, marked `queued`. */
async function net<T>(fn: () => T, write = false): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  if (is("offline") && !write) throw new ApiError("offline");
  return fn();
}
const queued = () => is("offline");
const copy = (v: ArenaValues): ArenaValues => ({ ...v, location: { ...v.location }, amenities: [...v.amenities], photos: v.photos.map((p) => ({ ...p })) });

const arenaOf = (id: string) => {
  const a = OWNER_ARENAS.find((x) => x.id === id);
  if (!a || state.removed.has(id) || is("empty_everything")) throw new ApiError("not_found");
  return a;
};
let seq = 0;
export const newId = (p: string) => `${p}_${Date.now().toString(36)}_${++seq}`;

function valuesOf(a: Arena): ArenaValues {
  const x = state.extras.get(a.id)!;
  return {
    name: a.name,
    venueName: a.venueName ?? "",
    description: x.description,
    sport: a.sport,
    surface: x.surface,
    indoor: a.indoor,
    address: a.address,
    area: a.area,
    location: { ...a.location },
    amenities: [...a.amenities],
    photos: a.photos.map((p, i) => ({ id: `${a.id}_ph_${i}`, url: p.url, alt: p.alt, state: "ready" as const, progress: 100 })),
    priceWeekday: a.priceWeekday.amount,
    priceWeekend: a.priceWeekend.amount,
    bufferMinutes: a.bufferMinutes,
    minMinutes: x.minMinutes,
    maxMinutes: x.maxMinutes,
    cancellationPreset: a.cancellationPreset,
  };
}

/** A blank new arena: 5-a-side on turf, outdoors, the price unset, a 15-minute buffer, 1 to 3 hours, moderate refunds. */
export function blankValues(): ArenaValues {
  return {
    name: "", venueName: "", description: "", sport: "football5", surface: "turf", indoor: false,
    address: "", area: "", location: { ...centreOf("") }, amenities: [], photos: [],
    priceWeekday: 0, priceWeekend: 0, bufferMinutes: 15, minMinutes: 60, maxMinutes: 180,
    cancellationPreset: "moderate",
  };
}

/** Where the map opens for an area: the first arena there, else central Surulere. */
export function centreOf(area: string): LatLng {
  const a = OWNER_ARENAS.find((x) => x.area === area);
  return a ? { ...a.location } : { lat: 6.4969, lng: 3.3488 };
}

/** The venue a new arena can copy (docs/14: "Add another arena at this venue" duplicates the venue details). */
export function venueTemplate(fromId?: string | null): { from: string; venue: string; values: Partial<ArenaValues> } | null {
  if (is("empty_everything")) return null;
  const a = OWNER_ARENAS.find((x) => x.id === fromId && !state.removed.has(x.id)) ?? OWNER_ARENAS.find((x) => !state.removed.has(x.id));
  if (!a) return null;
  const v = valuesOf(a);
  const siblings = OWNER_ARENAS.filter((x) => x.address === a.address).length;
  return {
    from: a.id,
    venue: a.venueName ?? OWNER.name,
    values: {
      venueName: a.venueName ?? OWNER.name, address: v.address, area: v.area,
      // Siblings sit a few metres apart, as the fixtures place them.
      location: { lat: v.location.lat + siblings * 0.0004, lng: v.location.lng + siblings * 0.0004 },
      amenities: v.amenities, indoor: v.indoor, sport: v.sport, surface: v.surface,
      priceWeekday: v.priceWeekday, priceWeekend: v.priceWeekend, bufferMinutes: v.bufferMinutes, minMinutes: v.minMinutes, maxMinutes: v.maxMinutes,
      cancellationPreset: v.cancellationPreset,
    },
  };
}

/** The autosaved draft of a new arena, if there is one (read straight from the session; no request). */
export const savedDraft = (): ArenaValues | null => (state.draft ? copy(state.draft) : null);

// ── Reads
export const arenaForEdit = (id: string): Promise<EditableArena> => net(() => {
  if (isLocalArena(id)) {
    const l = localArenaOf(id);
    return { id, values: localValues(l), rating: { avg: 0, count: 0 } };
  }
  const a = arenaOf(id);
  return { id: a.id, values: valuesOf(a), rating: { ...a.rating } };
});

/** Bookings still to come on this arena in the next four weeks (the remove warning). */
export const futureBookings = (id: string, now: number): Promise<number> => net(() => {
  let n = 0;
  for (let d = 0; d < 28; d++) {
    n += bookingsOn(dayFrom(d)).filter((b) => b.arena.id === id && Date.parse(b.start) > now && !["cancelled", "released", "no_show", "completed"].includes(b.status)).length;
  }
  return n;
});

// ── Writes
const photo = (p: DraftPhoto): Photo => ({ url: p.url, alt: p.alt });
const kobo = (amount: number) => ({ amount, currency: "NGN" as const });

export async function saveArena(id: string, values: ArenaValues): Promise<{ queued: boolean }> {
  if (isLocalArena(id)) {
    const r = await net(() => { localArenaOf(id); return { queued: queued() }; }, true);
    const photo = await firstPhoto(values);
    writeLocal(LOCAL_ARENAS_KEY, localArenas().map((l) => (l.id === id ? { ...l, values: { ...copy(values), photos: [] }, photo } : l)));
    return r;
  }
  return net(() => {
    const a = arenaOf(id);
    const ready = values.photos.filter((p) => p.state === "ready").map(photo);
    // Mock write-through (see the top comment): the fixture record is the session's database row.
    Object.assign(a, {
      name: values.name.trim(),
      venueName: values.venueName.trim() || undefined,
      sport: values.sport,
      indoor: values.indoor,
      address: values.address.trim(),
      area: values.area,
      location: { ...values.location },
      amenities: [...values.amenities],
      photos: ready,
      photo: ready[0],
      priceWeekday: kobo(values.priceWeekday),
      priceWeekend: kobo(values.priceWeekend),
      priceFrom: kobo(Math.min(values.priceWeekday, values.priceWeekend)),
      bufferMinutes: values.bufferMinutes,
    } satisfies Partial<Arena>);
    state.extras.set(id, { description: values.description.trim(), surface: values.surface, minMinutes: values.minMinutes, maxMinutes: values.maxMinutes });
    return { queued: queued() };
  }, true);
}

export async function saveDraft(values: ArenaValues): Promise<{ queued: boolean; at: string }> {
  return net(() => {
    state.draft = copy({ ...values, photos: values.photos.filter((p) => p.state === "ready") });
    return { queued: queued(), at: new Date().toISOString() };
  }, true);
}

export async function clearDraft(): Promise<void> {
  state.draft = null;
}

export async function restoreDraft(values: ArenaValues): Promise<void> {
  state.draft = copy(values);
}

/** A new arena goes live when it's published (owner, 22 Dec 2026, 13:33: no review). */
export async function publishArena(values: ArenaValues): Promise<{ id: string; slug: string; status: "active"; queued: boolean }> {
  const r = await net(() => {
    const id = newId("arena_new");
    state.submitted.push({ id, values: copy(values), at: new Date().toISOString() });
    state.draft = null;
    return { id, slug: slugOf(values), status: "active" as const, queued: queued() };
  }, true);
  await rememberArena(r.id, r.slug, values);
  return r;
}

// ── New arenas published from this browser (owner start, 22 Dec 2026: a new arena didn't show in Arenas).
// TODO(api): GET /merchant/arenas should return them; until then Arenas lists them from here (Active, shown in search),
// the form edits and removes them here, and the setup list on Overview counts the first one. localStorage, so they
// survive a reload; the cover photo is kept as a small data URL because the form's object URLs die with the page.
export const LOCAL_ARENAS_KEY = "arena.m.arenas.local.v1";
export interface LocalArena { id: string; slug: string; at: string; listed: boolean; values: ArenaValues; photo: string | null }

const slugOf = (v: ArenaValues) => [v.name, v.venueName].map((x) => x.trim().toLowerCase()).filter(Boolean).join(" ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "arena";
/** The public link players open: arena.ng/a/<slug>. */
export const arenaLink = (slug: string) => `https://${arenaLinkFor(slug)}`;

async function firstPhoto(values: ArenaValues): Promise<string | null> {
  const first = values.photos.find((p) => p.state === "ready");
  return first ? (first.url.startsWith("blob:") ? await thumbOf(first.url, 480) : first.url) : null;
}
async function rememberArena(id: string, slug: string, values: ArenaValues) {
  const photo = await firstPhoto(values);
  writeLocal(LOCAL_ARENAS_KEY, [...localArenas(), { id, slug, at: new Date().toISOString(), listed: true, values: { ...copy(values), photos: [] }, photo } satisfies LocalArena]);
}

export const localArenas = (): LocalArena[] => (readLocal<LocalArena[]>(LOCAL_ARENAS_KEY) ?? []).map((l) => ({ ...l, slug: l.slug ?? l.id, listed: l.listed ?? true }));
export const isLocalArena = (id: string) => id.startsWith("arena_new");
const localArenaOf = (id: string) => {
  const l = localArenas().find((x) => x.id === id);
  if (!l || is("empty_everything")) throw new ApiError("not_found");
  return l;
};
const localValues = (l: LocalArena): ArenaValues => ({
  ...copy(l.values),
  photos: l.photo ? [{ id: `${l.id}_ph_0`, url: l.photo, alt: l.values.name, state: "ready", progress: 100 }] : [],
});

/** Show or hide new arenas in search (the list's switch), as setListed does for the rest. */
export function setLocalListed(ids: string[], listed: boolean): void {
  writeLocal(LOCAL_ARENAS_KEY, localArenas().map((l) => (ids.includes(l.id) ? { ...l, listed } : l)));
}

/** The arenas this browser published, newest first. Empty on the server and during hydration. */
export function useLocalArenas(): LocalArena[] {
  const raw = useLocalRaw(LOCAL_ARENAS_KEY);
  return useMemo(() => {
    void raw;
    return raw ? localArenas().reverse() : [];
  }, [raw]);
}

/** A new arena in the Arenas list's shape: active, nothing booked yet. */
export function localArenaRow(l: LocalArena): OwnerArena {
  const v = l.values;
  const base = OWNER_ARENAS[0]!;
  const photos: Photo[] = l.photo ? [{ url: l.photo, alt: v.name }] : [];
  return {
    ...base,
    id: l.id, slug: l.slug, name: v.name.trim(), venueName: v.venueName.trim() || undefined, area: v.area, address: v.address,
    sport: v.sport, status: "available", indoor: v.indoor, location: { ...v.location }, amenities: [...v.amenities],
    photos, photo: photos[0], rating: { avg: 0, count: 0 }, verified: false,
    cancellationPreset: v.cancellationPreset,
    priceWeekday: kobo(v.priceWeekday), priceWeekend: kobo(v.priceWeekend), priceFrom: kobo(Math.min(v.priceWeekday, v.priceWeekend)),
    bufferMinutes: v.bufferMinutes, state: "available", liveCount: 0, liveUntil: undefined, siblings: undefined, distanceKm: undefined,
    listed: l.listed, listingStatus: "active", fillRate: 0,
  };
}

export async function removeArena(id: string): Promise<void> {
  if (isLocalArena(id)) {
    return net(() => { localArenaOf(id); writeLocal(LOCAL_ARENAS_KEY, localArenas().filter((l) => l.id !== id)); }, true);
  }
  return net(() => { arenaOf(id); state.removed.add(id); }, true);
}

/**
 * One photo upload, with progress from 0 to 100. Mock: the file never leaves the browser (the tile shows its object URL);
 * slow_network crawls, server_error fails part-way, offline fails at once. The server would compress to WebP.
 */
export function uploadPhoto(onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    if (is("offline")) { setTimeout(() => reject(new ApiError("offline")), 300); return; }
    let pct = 0;
    const failAt = is("server_error") ? 55 + Math.random() * 20 : Infinity;
    const tick = () => {
      pct = Math.min(100, pct + (is("slow_network") ? 3 + Math.random() * 4 : 9 + Math.random() * 12));
      if (pct >= failAt) { reject(new ApiError("server_error")); return; }
      onProgress(Math.round(pct));
      if (pct >= 100) resolve();
      else setTimeout(tick, 140);
    };
    setTimeout(tick, 160);
  });
}

// ── Query keys and hooks (under the dashboard's "m" root, so invalidateMerchant refreshes them too)
export const ak = {
  edit: (id: string) => ["m", "arena-form", id] as const,
  future: (id: string) => ["m", "arena-form", id, "future"] as const,
};

export const useArenaForEdit = (id: string) => useQuery({ queryKey: ak.edit(id), queryFn: () => arenaForEdit(id), retry: false, staleTime: 30_000 });
export const useFutureBookings = (id: string | null, now: number) => useQuery({ queryKey: ak.future(id ?? ""), queryFn: () => futureBookings(id!, now), enabled: !!id });

/** Metres between two points (equirectangular; fine at pitch scale). */
export function metresBetween(a: LatLng, b: LatLng): number {
  const x = (b.lng - a.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  const y = (b.lat - a.lat) * 110_540;
  return Math.hypot(x, y);
}

