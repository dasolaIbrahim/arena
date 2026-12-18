// The scenario engine (docs/08): one switch that puts the whole app into a state, so every designed state is reachable in the
// demo. Set by `?scenario=` on web, the dev panel, or the shake menu on mobile. Several can be on at once ("offline,strike_1").

export const SCENARIOS = {
  // who you are
  new_user: "First open, nothing booked",
  returning_user: "Signed in, a few past games",
  // bookings and check-in
  has_upcoming_booking: "A game tonight at 7 pm",
  checkin_open: "Check-in is open and you're at the arena",
  checkin_far: "Check-in is open but you're 2 km away",
  checkin_too_early: "Too early to check in",
  checkin_closed: "Check-in has closed",
  location_denied: "Location is turned off",
  // standing
  strike_1: "One strike in the last 30 days",
  prepay_required: "Two strikes: prepay for 60 days",
  blocked_by_arena: "This arena has blocked you",
  // checkout
  hold_expiring: "The hold starts at 1:05",
  hold_expired: "The hold ran out",
  payment_failed: "Paystack declines the card",
  late_payment_refund: "Paid after someone else took the slot",
  slot_conflict_realtime: "Someone books your slot while you look",
  // network
  offline: "No connection",
  slow_network: "Every call takes 3 to 5 seconds",
  server_error: "Every call fails",
  empty_everything: "No arenas, no bookings",
  // merchant and owner
  merchant_unverified: "Owner not verified",
  merchant_pending: "Owner verification pending",
  merchant_rejected: "Owner verification rejected",
  tournament_pending_approval: "A tournament waiting for approval",
  owner_cancelled_booking: "The arena cancelled your game",
} as const;

export type Scenario = keyof typeof SCENARIOS;
const KEY = "arena.scenarios";
let active = new Set<Scenario>();
const listeners = new Set<(s: ReadonlySet<Scenario>) => void>();

function isScenario(x: string): x is Scenario {
  return x in SCENARIOS;
}

/** Reads `?scenario=a,b` first, then the saved set. Call once at app start (web). Native passes its own initial list. */
export function initScenarios(initial?: string): void {
  let raw = initial;
  if (raw === undefined && typeof location !== "undefined") raw = new URLSearchParams(location.search).get("scenario") ?? undefined;
  if (raw === undefined && typeof localStorage !== "undefined") raw = localStorage.getItem(KEY) ?? undefined;
  active = new Set((raw ?? "").split(",").map((s) => s.trim()).filter(isScenario));
}

export function scenarios(): ReadonlySet<Scenario> {
  return active;
}
export function is(s: Scenario): boolean {
  return active.has(s);
}
export function setScenarios(next: Iterable<Scenario>): void {
  active = new Set(next);
  if (typeof localStorage !== "undefined") localStorage.setItem(KEY, [...active].join(","));
  listeners.forEach((l) => l(active));
}
export function toggleScenario(s: Scenario): void {
  const next = new Set(active);
  if (next.has(s)) next.delete(s);
  else next.add(s);
  setScenarios(next);
}
export function onScenarios(l: (s: ReadonlySet<Scenario>) => void): () => void {
  listeners.add(l);
  return () => listeners.delete(l);
}
