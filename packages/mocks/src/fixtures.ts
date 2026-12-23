// Fixtures: 32 arenas across 17 Lagos venues (docs/14 §4; two 11-a-side venues added at the end, 23 Dec 2026), drafted by the local model (qwen2.5:14b) and shaped here into full
// records. Photos are the credited Unsplash stand-ins in apps/web/public/tiles until real venue photos arrive.
import type { Amenity, Arena, ArenaSummary, BookedFor, Booking, CancellationPreset, PaymentMode, Photo, PriceBreakdown, Sport, User } from "@arena/api";
import raw from "./venues.json";
import { priceBreakdown } from "./rules";

interface RawArena { name: string; sport: Sport; priceWeekdayNaira: number; priceWeekendNaira: number; ratingAvg: number; ratingCount: number }
interface RawVenue { venueName: string; area: string; address: string; lat: number; lng: number; indoor: boolean; verified: boolean; amenities: Amenity[]; paymentMode: PaymentMode; cancellationPreset: CancellationPreset; arenas: RawArena[] }

/** Where the demo player is: Surulere, Lagos. */
export const HERE = { lat: 6.4969, lng: 3.3488 };

// Sports without a matching photo yet show the no-photo state (an owner who hasn't uploaded any): tennis, volleyball, track.
const PHOTOS: Record<Sport, Photo[]> = {
  football5: [
    { url: "/tiles/night-run.jpg", alt: "A player running across a floodlit pitch at night" },
    { url: "/tiles/night-stride.jpg", alt: "A player in full stride on a floodlit pitch" },
    { url: "/tiles/pitch-aerial.jpg", alt: "A football pitch from above" },
    { url: "/tiles/day-touch.jpg", alt: "A player controlling the ball on an artificial pitch" },
    { url: "/tiles/turf-calm.jpg", alt: "An empty football pitch by day" },
  ],
  // 11-a-side reuses the football tiles that show a full pitch (owner, 23 Dec 2026).
  football11: [
    { url: "/tiles/pitch-aerial.jpg", alt: "A football pitch from above" },
    { url: "/tiles/turf-calm.jpg", alt: "An empty football pitch by day" },
    { url: "/tiles/night-stride.jpg", alt: "A player in full stride on a floodlit pitch" },
  ],
  basketball: [{ url: "/tiles/hoops-night.jpg", alt: "A basketball court at night" }],
  padel: [{ url: "/tiles/padel-aerial.jpg", alt: "Padel courts from above" }],
  tennis: [],
  volleyball: [],
  track: [],
  swimming: [],
};

const kobo = (n: number) => ({ amount: Math.round(n * 100), currency: "NGN" as const });
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

function distanceKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLng = r(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLng / 2) ** 2;
  return Math.round(6371 * 2 * Math.asin(Math.sqrt(h)) * 10) / 10;
}

function build(): Arena[] {
  const venues = (raw as { venues: RawVenue[] }).venues;
  const out: Arena[] = [];
  let n = 0;
  venues.forEach((v, vi) => {
    const siblings: ArenaSummary[] = [];
    v.arenas.forEach((r, ai) => {
      // Siblings at one venue sit a few metres apart, so the map can cluster them ("Legends Court · 3").
      const location = { lat: v.lat + ai * 0.0004, lng: v.lng + ai * 0.0004 };
      const photos = PHOTOS[r.sport];
      const photo = photos.length ? photos[(vi + ai) % photos.length] : undefined;
      // A lively but honest Lagos evening: the first arena is live with 8 playing, then roughly one in five live, one in six full.
      const status = n === 0 ? "live" : n === 17 ? "closed" : n === 23 ? "ask" : n % 5 === 2 ? "live" : n % 6 === 4 ? "full" : "available";
      const a: Arena = {
        id: `arena_${String(n + 1).padStart(2, "0")}`,
        slug: slug(`${v.venueName} ${r.name}`),
        name: r.name,
        venueName: v.arenas.length > 1 ? v.venueName : undefined,
        area: v.area,
        sport: r.sport,
        status,
        photo,
        address: v.address,
        location,
        indoor: v.indoor,
        photos: photo ? [photo, ...photos.filter((p) => p !== photo)].slice(0, 3) : [],
        rating: { avg: r.ratingAvg, count: r.ratingCount },
        verified: v.verified,
        amenities: v.amenities,
        paymentMode: v.paymentMode,
        cancellationPreset: v.cancellationPreset,
        priceFrom: kobo(r.priceWeekdayNaira),
        priceWeekday: kobo(r.priceWeekdayNaira),
        priceWeekend: kobo(r.priceWeekendNaira),
        bufferMinutes: 15,
        state: status === "live" ? "live" : status === "full" ? "booked" : status === "closed" ? "closed" : "available",
        // Live arenas are n % 5 === 2, so "6 + n % 5" read 8 on every card (QA 22 Dec 2026); this spreads them 6 to 12.
        liveCount: n === 0 ? 8 : status === "live" ? 6 + ((n * 3) % 7) : 0,
        openFrom: "06:00",
        openTill: "23:00",
        owner: { id: `owner_${vi + 1}`, name: v.venueName, verified: v.verified },
        distanceKm: distanceKm(HERE, location),
      };
      out.push(a);
      siblings.push(arenaSummary(a));
      n++;
    });
    // Each arena lists the others at its venue ("Also here: Pitch B · Pitch C").
    for (const a of out.slice(out.length - v.arenas.length)) {
      const others = siblings.filter((s) => s.id !== a.id);
      if (others.length) a.siblings = others;
    }
  });
  return out;
}

export function arenaSummary(a: Arena): ArenaSummary {
  return { id: a.id, slug: a.slug, name: a.name, venueName: a.venueName, area: a.area, sport: a.sport, status: a.status, photo: a.photo };
}

export const ARENAS: readonly Arena[] = build();

export const ME: User = {
  id: "player_1",
  name: "Tobi Adeyemi",
  phone: "+2348031234417",
  avatarUrl: "/tiles/avatar.jpg",
  area: "Surulere",
  standing: { strikesIn30Days: 0, blockedByArenaIds: [] },
  teams: [
    { id: "team_1", name: "Surulere Stars", members: 8 },
    { id: "team_2", name: "Office Ballers", members: 10 },
  ],
};

/** Today at hh:mm on the Lagos clock (UTC+1, no daylight saving), as an ISO instant. */
const today = (hhmm: string) => {
  const l = new Date(Date.now() + 36e5);
  const ymd = `${l.getUTCFullYear()}-${String(l.getUTCMonth() + 1).padStart(2, "0")}-${String(l.getUTCDate()).padStart(2, "0")}`;
  return new Date(`${ymd}T${hhmm}:00+01:00`).toISOString();
};

/** The demo's game: tonight, 7 pm to 8 pm, 4 players. Overrides let checkout build real bookings the same way. */
export function demoBooking(a: Arena, o: Partial<{ start: string; end: string; price: PriceBreakdown; paid: boolean; paymentMode: PaymentMode; bookedFor: BookedFor }> = {}): Booking {
  const start = o.start ?? today("19:00");
  const end = o.end ?? today("20:00");
  const s = new Date(start).getTime();
  const paymentMode = o.paymentMode ?? a.paymentMode;
  return {
    id: `booking_${s}`,
    code: o.start ? `ARN-${(s % 1e6).toString(36).toUpperCase().slice(-4)}` : "ARN-7Q2K",
    arena: arenaSummary(a),
    start,
    end,
    status: "confirmed",
    source: "online",
    paymentMode,
    paid: o.paid ?? paymentMode === "prepay",
    price: o.price ?? priceBreakdown(a.priceWeekday.amount, { online: paymentMode === "prepay" }),
    policy: a.cancellationPreset,
    players: o.bookedFor?.kind === "team" ? o.bookedFor.team.members : 4,
    checkIn: { opensAt: new Date(s - 15 * 60000).toISOString(), closesAt: new Date(s + 15 * 60000).toISOString() },
    player: { id: ME.id, name: ME.name, avatarUrl: ME.avatarUrl },
    bookedFor: o.bookedFor ?? { kind: "me" },
  };
}
