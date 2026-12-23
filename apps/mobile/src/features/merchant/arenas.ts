// Add arena and Your arenas on the phone (owner, 22 Dec 2026, 13:16: "i cant fint add arena in merchant mobile"), and the
// business the owner start typed in. Nothing waits for ARENA's review (owner, 22 Dec 2026, 13:33: "arena owners doesnt need
// initiator and authorizer.. so creating arena or anyother form doesnt require sending for review"): a new arena is live,
// bookable and in search the moment it's published; the owner can hide it. The fields, limits and checks are the web form's (apps/web/features/merchant/data-arenas.ts),
// so an arena reads the same on both; the phone adds opening hours (the web sets them in Availability).
// TODO(api): the ApiClient has no owner arena endpoints yet. The backend must add these (the web lists the same set), and
// this file then becomes thin calls on `api().merchant`:
//   GET    /merchant/arenas?include=hidden          listMyArenas(): every arena the owner has, with its listing status
//   GET    /merchant/arenas/:id                     arenaForEdit(id): the arena plus description, surface, booking lengths
//   PUT    /merchant/arenas/:id                     saveArena(id, values)       edits go live at once
//   PATCH  /merchant/arenas/:id  { hidden }          setHidden(id, hidden)       hide from search and booking, or show again
//   PUT    /merchant/arenas/draft                    the one draft of a new arena (on this phone only until then)
//   POST   /merchant/arenas                          publishArena(values)         a new arena, live at once (no review)
//   POST   /merchant/uploads/photos                  uploadPhoto(file)            compressed to WebP, returns a Photo
//   GET    /merchant/policy-examples?price=          the worked naira examples on the Rules step (mocked from the BRD rules)
//   GET    /merchant/profile                         the business the owner gave in M02 (the pill and the chooser say it)
// Until then: localStorage (`arena.merchant.arenas.v1`, the draft, the profile), the mock client's latency and network
// scenarios, and the fixtures for the demo owner's three pitches. Money is kobo both ways.
import { naira } from "@arena/format";
import { useQuery } from "@tanstack/react-query";
import { ApiError, type Amenity, type Arena, type CancellationPreset, type Photo, type Sport } from "@arena/api";
import type { Status } from "@arena/brand/native";
import { en } from "@arena/copy";
import { AREAS, ARENAS, OWNER, OWNER_ARENAS, dropSavedScenario, is, priceBreakdown, refundPreview } from "@arena/mocks";
import { queryClient } from "@/lib/query";
import { ARENAS_KEY, ARENA_DRAFT_KEY, OWNER_KEY, flag, setFlag } from "./ui";

// ── The form's choices and limits (the web's)
export type Surface = "turf" | "grass" | "hard" | "wood" | "clay" | "sand" | "tartan" | "pool";
/** The grounds each sport is played on; the first is the default. */
export const SURFACES: Record<Sport, readonly Surface[]> = {
  football5: ["turf", "grass", "hard"],
  football11: ["grass", "turf"],
  basketball: ["hard", "wood"],
  tennis: ["hard", "clay", "grass"],
  volleyball: ["sand", "wood", "hard"],
  padel: ["turf", "hard"],
  track: ["tartan", "grass"],
  swimming: ["pool"],
};
export const SPORTS: readonly Sport[] = ["football5", "football11", "basketball", "tennis", "volleyball", "padel", "track", "swimming"];
export const AMENITIES: readonly Amenity[] = ["floodlights", "changing_rooms", "parking", "showers", "water", "seating", "tuck_shop", "cctv", "accessible"];
export const BUFFERS = [0, 10, 15, 30] as const;
export const SHORTEST = [60, 90, 120] as const;
export const LONGEST = [60, 90, 120, 180, 240] as const;
export const MAX_PHOTOS = 10;
export const NAME_MAX = 40;
export const DESCRIPTION_MAX = 160;
/** ₦1,000, in kobo. */
export const PRICE_MIN = 100_000;
/** Opening hours run on the hour, 5 am at the earliest, midnight (24) at the latest. */
export const FIRST_HOUR = 5;
export const LAST_HOUR = 24;

export const STEP_KEYS = ["basics", "place", "photos", "price", "rules", "review"] as const;
export type StepKey = (typeof STEP_KEYS)[number];
export type Field = "name" | "description" | "address" | "area" | "photos" | "priceWeekday" | "priceWeekend";
/** The fields each step checks before the next one opens. */
export const STEP_FIELDS: Record<StepKey, readonly Field[]> = {
  basics: ["name", "description"], place: ["address", "area"], photos: ["photos"], price: ["priceWeekday", "priceWeekend"], rules: [], review: [],
};

/** Live and bookable, or hidden by the owner. There is no review state (owner, 22 Dec 2026, 13:33). */
export type ListingStatus = "active" | "hidden";
/** Status is a symbol and a word: Active · Hidden. */
export const LISTING_SYMBOL: Record<ListingStatus, Status> = { active: "available", hidden: "closed" };

/** progress runs 0 to 100. */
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
  /** Hours of the day, 5 to 24. */
  openFrom: number;
  openTill: number;
  bufferMinutes: number;
  minMinutes: number;
  maxMinutes: number;
  cancellationPreset: CancellationPreset;
}
export interface MyArena { id: string; name: string; venueName?: string; area: string; sport: Sport; photo?: Photo; status: ListingStatus; local: boolean }
export interface EditableArena { id: string; values: ArenaValues; status: ListingStatus; local: boolean; rating?: Arena["rating"] }

/** The phone's photo library in the mock picker: the prototype's own tiles (apps/mobile/public/tiles). */
export const LIBRARY: readonly { url: string; alt: string }[] = [
  { url: "/tiles/pitch-lights.jpg", alt: "A floodlit pitch at night" },
  { url: "/tiles/pitch-aerial.jpg", alt: "A football pitch from above" },
  { url: "/tiles/turf-calm.jpg", alt: "An empty pitch by day" },
  { url: "/tiles/night-run.jpg", alt: "A player running across a floodlit pitch" },
  { url: "/tiles/pitch-player.jpg", alt: "A player on the pitch" },
  { url: "/tiles/day-touch.jpg", alt: "A player controlling the ball on turf" },
  { url: "/tiles/night-stride.jpg", alt: "A player in full stride under the lights" },
  { url: "/tiles/hoops-night.jpg", alt: "A basketball court at night" },
  { url: "/tiles/padel-aerial.jpg", alt: "Padel courts from above" },
  { url: "/tiles/night-trophy.jpg", alt: "A trophy under the floodlights" },
];

// ── The phone's store
interface LocalArena { id: string; values: ArenaValues; submittedAt: string }
interface Store { added: LocalArena[]; edits: Record<string, ArenaValues>; hidden: string[] }
const fresh = (): Store => ({ added: [], edits: {}, hidden: [] });
function readStore(): Store {
  try {
    const raw = flag(ARENAS_KEY);
    return raw ? { ...fresh(), ...(JSON.parse(raw) as Partial<Store>) } : fresh();
  } catch { return fresh(); }
}
const writeStore = (s: Store) => setFlag(ARENAS_KEY, JSON.stringify(s));
const copy = (v: ArenaValues): ArenaValues => ({ ...v, location: { ...v.location }, amenities: [...v.amenities], photos: v.photos.filter((p) => p.state === "ready").map((p) => ({ ...p })) });

// ── The owner start: who the new owner is, and the studio scenario that keeps their phone honest
export interface OwnerProfile { name: string; type: string; address: string; /** When the NIN and ID photo checked out (at once, no review). */ checkedAt?: string }
export function ownerProfile(): OwnerProfile | null {
  try { const raw = flag(OWNER_KEY); return raw ? (JSON.parse(raw) as OwnerProfile) : null; } catch { return null; }
}
export function setOwnerProfile(p: OwnerProfile) {
  setFlag(OWNER_KEY, JSON.stringify(p));
  void queryClient.invalidateQueries({ queryKey: ["m"] });
}

/**
 * The owner side opens full: the demo business (Legends Court: three pitches, today's games, the week's money, alerts),
 * with this phone's own arenas and edits on top (owner, 23 Dec 2026, about 01:54: "the entire merchant mobile is only
 * showing empty states, since its a prototype we want to see everything, empty states is for development purposes").
 * The owner start no longer switches anything on. The empty owner (the `merchant_new` scenario: only the arenas published
 * here, an empty day, no takings or alerts) is the Scenarios sheet's, or `?scenario=merchant_new`, never the default.
 */
export const isNewOwner = () => is("merchant_new");

const FULL_KEY = "arena.merchant.full.v1";
/**
 * Older builds switched `merchant_new` on at the owner start and the browser kept it, so every owner screen opened
 * empty. Once per browser, drop that leftover; ticking it in the Scenarios sheet afterwards sticks. Call before initScenarios.
 */
export function retireStartScenario() {
  if (flag(FULL_KEY)) return;
  setFlag(FULL_KEY, "1");
  dropSavedScenario("merchant_new");
}
/** An owner who logs in has an account already: the demo business, not the one a start typed in. */
export function resumeDemoOwner() {
  setFlag(OWNER_KEY, null);
  void queryClient.invalidateQueries({ queryKey: ["m"] });
}
/** The business the pill and the chooser name: the one an owner start typed in, else the demo owner's. */
export function currentOwnerName(): string {
  const p = ownerProfile();
  return p?.name.trim() ? p.name.trim() : OWNER.name;
}

// ── Values ↔ arenas
// First drafted by qwen2.5:14b for the web, kept the same here.
const DESCRIPTIONS: Record<string, string> = {
  "Pitch A": "The main floodlit pitch, five minutes from the National Stadium. Changing rooms and parking on site.",
  "Pitch B": "Beside Pitch A and a little quieter. Same turf, same lights, easy parking.",
  "Pitch C": "The smaller pitch at the back. Good for training and short games.",
};
const hourOf = (hhmm: string) => Number(hhmm.slice(0, 2)) || 0;
/** 6 → "06:00"; 24 → "00:00" (midnight). */
export const hhmm = (h: number) => `${String(h % 24).padStart(2, "0")}:00`;
const kobo = (amount: number) => ({ amount, currency: "NGN" as const });
const slugOf = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "arena";
let seq = 0;
export const newId = (p: string) => `${p}_${Date.now().toString(36)}_${++seq}`;

function valuesOf(a: Arena): ArenaValues {
  return {
    name: a.name, venueName: a.venueName ?? "", description: DESCRIPTIONS[a.name] ?? "", sport: a.sport, surface: SURFACES[a.sport][0]!, indoor: a.indoor,
    address: a.address, area: a.area, location: { ...a.location }, amenities: [...a.amenities],
    photos: a.photos.map((p, i) => ({ id: `${a.id}_ph_${i}`, url: p.url, alt: p.alt, state: "ready" as const, progress: 100 })),
    priceWeekday: a.priceWeekday.amount, priceWeekend: a.priceWeekend.amount, openFrom: hourOf(a.openFrom) || 6, openTill: hourOf(a.openTill) || 24,
    bufferMinutes: a.bufferMinutes, minMinutes: 60, maxMinutes: 180, cancellationPreset: a.cancellationPreset,
  };
}

/** Where the map opens for an area: an arena there, else central Surulere. */
export function centreOf(area: string): LatLng {
  const a = ARENAS.find((x) => x.area === area);
  return a ? { ...a.location } : { lat: 6.4969, lng: 3.3488 };
}

/** A blank new arena: 5-a-side on turf, outdoors, open 6 am to 11 pm, price unset, 15 min between bookings, moderate refunds. The venue is the owner's business. */
export function blankValues(): ArenaValues {
  const p = ownerProfile();
  const address = p?.address.trim() ?? "";
  // The business address usually names its area ("14 Bode Thomas St, Surulere"): start there, pin and all.
  const area = AREAS.find((a) => address.toLowerCase().includes(a.toLowerCase())) ?? "";
  return {
    name: "", venueName: currentOwnerName(), description: "", sport: "football5", surface: "turf", indoor: false,
    address, area, location: centreOf(area), amenities: [], photos: [],
    priceWeekday: 0, priceWeekend: 0, openFrom: 6, openTill: 23, bufferMinutes: 15, minMinutes: 60, maxMinutes: 180,
    cancellationPreset: "moderate",
  };
}

/** The arena as players would see it, built from the form (the Review card) or from a fixture plus this phone's edits. */
export function arenaFrom(id: string, v: ArenaValues, base?: Arena): Arena {
  const photos = v.photos.filter((p) => p.state === "ready").map((p) => ({ url: p.url, alt: p.alt }));
  const prices = [v.priceWeekday, v.priceWeekend].filter((x) => x > 0);
  return {
    id,
    slug: base?.slug ?? slugOf(`${v.venueName} ${v.name}`),
    name: v.name.trim() || en.merchant.addArena.namePlaceholder,
    venueName: v.venueName.trim() || undefined,
    area: v.area,
    sport: v.sport,
    status: base?.status ?? "available",
    photo: photos[0],
    address: v.address.trim(),
    location: { ...v.location },
    indoor: v.indoor,
    photos,
    rating: base?.rating ?? { avg: 0, count: 0 },
    verified: base?.verified ?? false,
    amenities: [...v.amenities],
    cancellationPreset: v.cancellationPreset,
    priceFrom: kobo(prices.length ? Math.min(...prices) : 0),
    priceWeekday: kobo(v.priceWeekday),
    priceWeekend: kobo(v.priceWeekend),
    bufferMinutes: v.bufferMinutes,
    state: base?.state ?? "available",
    liveCount: base?.liveCount ?? 0,
    liveUntil: base?.liveUntil,
    openFrom: hhmm(v.openFrom),
    openTill: hhmm(v.openTill),
    owner: base?.owner ?? { id: OWNER.id, name: currentOwnerName(), verified: false },
    siblings: base?.siblings,
  };
}

const withEdits = (a: Arena, s: Store): Arena => (s.edits[a.id] ? arenaFrom(a.id, s.edits[a.id]!, a) : structuredClone(a));
const demoShown = () => !isNewOwner() && !is("empty_everything");

/** The owner's arenas as Today, the lanes and the walk-in sheet read them: the demo pitches (with this phone's edits) and the ones published here. */
export function bookableArenas(): Arena[] {
  const s = readStore();
  return [...(demoShown() ? OWNER_ARENAS.map((a) => withEdits(a, s)) : []), ...s.added.map((l) => arenaFrom(l.id, l.values))];
}

/** Every arena the owner has, any status: Your arenas, the chooser, the pill. Read straight from the phone (no request). */
export function allMyArenas(): MyArena[] {
  const s = readStore();
  const row = (a: Arena, status: ListingStatus, local: boolean): MyArena => ({ id: a.id, name: a.name, venueName: a.venueName, area: a.area, sport: a.sport, photo: a.photo, status, local });
  const status = (id: string): ListingStatus => (s.hidden.includes(id) ? "hidden" : "active");
  const demo = demoShown() ? OWNER_ARENAS.map((a) => row(withEdits(a, s), status(a.id), false)) : [];
  return [...demo, ...s.added.map((l) => row(arenaFrom(l.id, l.values), status(l.id), true))];
}

/** The fields that stop a step, worded for the owner. */
export function validate(v: ArenaValues): Partial<Record<Field, string>> {
  const E = en.merchant.addArena.errors;
  const e: Partial<Record<Field, string>> = {};
  const name = v.name.trim();
  if (!name) e.name = E.name;
  else if (name.length > NAME_MAX) e.name = E.nameLong;
  if (v.description.trim().length > DESCRIPTION_MAX) e.description = E.description;
  if (!v.address.trim()) e.address = E.address;
  if (!v.area) e.area = E.area;
  if (v.photos.some((p) => p.state === "uploading")) e.photos = E.uploading;
  else if (!v.photos.some((p) => p.state === "ready")) e.photos = E.photo;
  if (v.priceWeekday < PRICE_MIN) e.priceWeekday = E.price(naira(PRICE_MIN));
  if (v.priceWeekend < PRICE_MIN) e.priceWeekend = E.price(naira(PRICE_MIN));
  return e;
}

/** Metres between two points (equirectangular; fine at pitch scale). */
export function metresBetween(a: LatLng, b: LatLng): number {
  const x = (b.lng - a.lng) * 111_320 * Math.cos((a.lat * Math.PI) / 180);
  const y = (b.lat - a.lat) * 110_540;
  return Math.hypot(x, y);
}

/**
 * The worked naira examples on the Rules step, on one weekday hour at the owner's price (₦12,500 until one is set). Mock:
 * the BRD rules in @arena/mocks; the real figures come from the API (see the top comment). Kobo.
 */
export function policyExamples(v: ArenaValues) {
  const price = v.priceWeekday >= PRICE_MIN ? v.priceWeekday : 1_250_000;
  const online = priceBreakdown(price, { online: true });
  const back = (preset: CancellationPreset) => refundPreview({ totalKobo: online.total.amount, paid: true, preset, hoursBefore: 3, cancelledBy: "player" }).youGetBack.amount;
  return {
    price,
    pay: { pays: online.total.amount, net: online.ownerNet?.amount ?? price },
    cancel: { flexible: back("flexible"), moderate: back("moderate"), strict: back("strict") } satisfies Record<CancellationPreset, number>,
  };
}

// ── The draft of a new arena (autosaved on every change)
export interface ArenaDraft { step: number; values: ArenaValues; at: string }
export function readArenaDraft(): ArenaDraft | null {
  try { const raw = flag(ARENA_DRAFT_KEY); return raw ? (JSON.parse(raw) as ArenaDraft) : null; } catch { return null; }
}
export const writeArenaDraft = (step: number, values: ArenaValues) => setFlag(ARENA_DRAFT_KEY, JSON.stringify({ step, values: copy(values), at: new Date().toISOString() } satisfies ArenaDraft));
export const clearArenaDraft = () => setFlag(ARENA_DRAFT_KEY, null);

// ── Requests (the mock's latency and network scenarios, as data.ts has them; reads still work offline from the phone)
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
async function net<T>(fn: () => T): Promise<T> {
  await wait(is("slow_network") ? 3000 + Math.random() * 2000 : 250 + Math.random() * 400);
  if (is("server_error")) throw new ApiError("server_error");
  return fn();
}

export const listMyArenas = () => net(() => allMyArenas());

export const arenaForEdit = (id: string): Promise<EditableArena> => net(() => {
  const s = readStore();
  const local = s.added.find((l) => l.id === id);
  if (local) return { id, values: copy(local.values), status: s.hidden.includes(id) ? "hidden" : "active", local: true };
  const a = demoShown() ? OWNER_ARENAS.find((x) => x.id === id) : undefined;
  if (!a) throw new ApiError("not_found");
  return { id, values: s.edits[id] ? copy(s.edits[id]!) : valuesOf(a), status: s.hidden.includes(id) ? "hidden" : "active", local: false, rating: { ...a.rating } };
});

/** Saves an edit. Offline it still lands on the phone, marked to sync. */
export const saveArena = (id: string, values: ArenaValues): Promise<{ queued: boolean }> => net(() => {
  const s = readStore();
  const local = s.added.find((l) => l.id === id);
  if (local) local.values = copy(values);
  else if (OWNER_ARENAS.some((a) => a.id === id)) s.edits[id] = copy(values);
  else throw new ApiError("not_found");
  writeStore(s);
  return { queued: is("offline") };
});

/** Publishes a new arena: live and bookable at once. It needs the network: offline the draft stays and the button says why. */
export const publishArena = (values: ArenaValues): Promise<{ id: string; name: string; slug: string }> => net(() => {
  if (is("offline")) throw new ApiError("offline");
  const s = readStore();
  const id = newId("arena_new");
  s.added.push({ id, values: copy(values), submittedAt: new Date().toISOString() });
  writeStore(s);
  clearArenaDraft();
  return { id, name: values.name.trim(), slug: arenaFrom(id, values).slug };
});

export const setHidden = (id: string, hidden: boolean): Promise<{ queued: boolean }> => net(() => {
  const s = readStore();
  s.hidden = hidden ? [...new Set([...s.hidden, id])] : s.hidden.filter((x) => x !== id);
  writeStore(s);
  return { queued: is("offline") };
});

/**
 * One photo upload, 0 to 100. Mock: the file never leaves the phone; slow_network crawls, server_error fails part-way,
 * offline fails at once (the tile offers Try again).
 */
export function uploadPhoto(onProgress: (pct: number) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    if (is("offline")) { setTimeout(() => reject(new ApiError("offline")), 300); return; }
    let pct = 0;
    const failAt = is("server_error") ? 55 + Math.random() * 20 : Infinity;
    const tick = () => {
      pct = Math.min(100, pct + (is("slow_network") ? 3 + Math.random() * 4 : 12 + Math.random() * 14));
      if (pct >= failAt) { reject(new ApiError("server_error")); return; }
      onProgress(Math.round(pct));
      if (pct >= 100) resolve();
      else setTimeout(tick, 120);
    };
    setTimeout(tick, 140);
  });
}

// ── Query keys and hooks (under the merchant "m" root, so a scenario switch or invalidateMerchant refreshes them)
export const ak = {
  list: ["m", "my-arenas"] as const,
  edit: (id: string) => ["m", "my-arena", id] as const,
};
export const invalidateArenas = () => queryClient.invalidateQueries({ queryKey: ["m"] });
export const useMyArenas = () => useQuery({ queryKey: ak.list, queryFn: listMyArenas });
export const useArenaForEdit = (id: string) => useQuery({ queryKey: ak.edit(id), queryFn: () => arenaForEdit(id), enabled: !!id, retry: false });

/** A browser with no share sheet: put the text on the clipboard, so the "Link copied" toast is true. */
export async function copyText(text: string) {
  try { await (globalThis as { navigator?: { clipboard?: { writeText(t: string): Promise<void> } } }).navigator?.clipboard?.writeText(text); } catch { /* nothing to copy to */ }
}
