# 14 · The arena is the bookable unit (owner decision, 18 Dec 2026)

**Decision.** "Arena is a bookable unit" → "Book the whole arena, always." A player books an arena. There are no courts inside an arena: no court picker, no per-court schedule, no per-court price. An owner with three pitches lists three arenas. They can share an address, photos, an owner and a venue name.

**Status.** This changes BRD v1.1 ("an arena contains one or more courts … bookings attach to a court"). The studio builds on the owner's decision from Phase 1. It must be confirmed with the BRD's author; if it's reversed, the `http` adapter maps courts to arenas (see §4) and the UI doesn't change.

This file wins any conflict with `docs/00`–`docs/08` and `docs/screens/`. Those files were edited in place on 18 Dec where an agent would read them while building; anything missed is covered here.

## 1. Model
```ts
type ArenaState = 'available' | 'booked' | 'live' | 'blocked' | 'closed';   // what the arena is doing right now (replaces CourtState)
type ArenaStatus = 'live' | 'available' | 'full' | 'ask' | 'closed';        // the badge on the pin (unchanged)

interface Arena {
  id: ID; slug: string;
  name: string;            // "Pitch A"                      (owner-given; the bookable thing)
  venueName?: string;      // "Legends Court"                (grouping label only, no schedule, not bookable)
  area: string; address: string; location: { lat: number; lng: number };
  sport: Sport; indoor: boolean; photos: Photo[]; rating: { avg: number; count: number }; verified: boolean;
  amenities: Amenity[]; paymentMode: PaymentMode; cancellationPreset: CancellationPreset;
  priceWeekday: Money; priceWeekend: Money; bufferMinutes: number;
  status: ArenaStatus; state: ArenaState; liveCount: number; liveUntil?: string;
  owner: OwnerSummary; distanceKm?: number;
  siblings?: ArenaSummary[];   // other arenas at the same venue ("Also here: Pitch B · Pitch C")
}
interface Slot { arenaId: ID; start: string; end: string; state: 'free' | 'taken' | 'live' | 'held_by_me' | 'past'; price: Money }
interface Booking { …; arena: ArenaSummary; /* no court */ … }
// merchant.markInUse(arenaId, minutes) · realtime event `arena.changed` (ArenaChanged)
```
Display name rule: `format.arenaName(a)` → "Pitch A · Legends Court" when `venueName` exists, else `name`. On the venue's own screens (sibling list, owner Today) show `name` alone.

## 2. What changes on screen
| Where | Before | Now |
|---|---|---|
| P06 map | one pin per arena (venue) with courts inside | one pin per arena. Siblings at one address cluster as a stadium pill "Legends Court · 3" that expands to the three pins |
| P07 list, ArenaCard | "3 courts · from ₦12,500/hr" | one arena, its own price and status; sibling line "Also here: Pitch B · Pitch C" |
| P09 arena detail | sports & courts strip, mini CourtLanes | sport, price, "Today at a glance" as one time strip, and a **Siblings** row linking to the other arenas at the venue |
| P10 **Time picker** (was Court & time picker) | court columns × time rows | date strip + duration + one lane of `SlotChip`s. Bottom bar: "7:00pm to 8:00pm · ₦12,500 · Continue" |
| P11-P16 | "Court 2" everywhere | the arena's name ("Pitch A" at "Legends Court") |
| M04 Today, Calendar | all courts as lanes | **the owner's arenas as lanes** (`ArenaLanes`). One arena = one lane |
| M06 Mark in use | pick a court | pick an arena (the owner's list; skipped if they have one) |
| M07 Add offline booking | court, time | arena, time |
| W03 Add / edit arena | details only | + price per hour (weekday / weekend), buffer, surface, sport. **W04 Courts setup is removed** (folded in here). "Add another arena at this venue" duplicates the venue details |
| W05 Availability | per court | per arena (tabs for the owner's arenas) |
| W07 Calendar, W01 lanes, W14 heatmap | courts as columns | arenas as columns |
| Walkthrough scene 2 | "Book a court in seconds", ghost finger taps Court 2 · 7pm | "Book an arena in seconds", the user taps **7pm** |
| Copy (docs/07) | "Court 2 is live until 7:30pm", "Release Court 1?" | "Pitch A is live until 7:30pm", "Release Pitch A?" |

## 3. Components
| Was | Now |
|---|---|
| CourtSlotChip | **SlotChip** (same states) |
| CourtLanes (player picker) | **SlotPicker**: date strip + one lane. (The lanes idea survives for owners) |
| CourtLanes (owner Today / web calendar) | **ArenaLanes**: arenas × time, sticky arena headers, the now line |
| MapPin court glyph | unchanged: the sport's court drawn inside the pin |
| `court.changed` | `arena.changed` |

## 4. Mock data and handover
- Fixtures: 30 arenas across 12 venues (Legends Court · Pitch A/B/C, Lekki Padel Club · Court 1-4, Ikeja Hoops · Court A/B, …). Venue grouping is a string, not a record.
- `http` adapter: if the real backend keeps BRD v1.1 courts, each court becomes an arena record (`arena.name = court.name`, `arena.venueName = arena.name`, availability from the court's schedule). One-court arenas map 1:1. Documented in HANDOFF.md.

## 5. What doesn't change
Status system, Live Pin, check-in rules (200 m, −15/+15 min), holds, presets, strikes, payment links, tournaments, merchant chrome. "Court" still appears where it means the physical ground, the sport glyph or the court-line illustration style.
