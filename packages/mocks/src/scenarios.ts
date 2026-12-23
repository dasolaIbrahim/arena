// The scenario engine (docs/08): one switch that puts the whole app into a state, so every designed state is reachable in the
// demo. Set by `?scenario=` on web, the dev panel, or the shake menu on mobile. Several can be on at once ("offline,strike_1").

export const SCENARIOS = {
  // who you are
  new_user: "First open, nothing booked",
  returning_user: "Signed in, a few past games",
  password_wrong: "Every password is wrong",
  account_exists: "Your number already has an account",
  provider_cancelled: "Apple, Google and Facebook sign-in is cancelled",
  // bookings and check-in
  has_upcoming_booking: "A game tonight at 7 pm",
  checkin_open: "Check-in is open and you're at the arena",
  checkin_far: "Check-in is open but you're 2 km away",
  checkin_too_early: "Too early to check in",
  checkin_closed: "Check-in has closed",
  location_denied: "Location is turned off",
  // standing
  strike_1: "One strike in the last 30 days",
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
  // A brand-new owner from the phone's owner start: only the arena they published (live at once), an empty day.
  merchant_new: "New owner, one new arena",
  merchant_unverified: "Owner not verified",
  merchant_rejected: "Owner verification rejected",
  owner_cancelled_booking: "The arena cancelled your game",
  // the admin console (Phase 9)
  admin_not_on_team: "Your Google account isn't on the ARENA team",
  admin_quiet: "Every admin queue is clear",
  admin_incident: "Paystack webhooks failing, realtime behind",
} as const;

export type Scenario = keyof typeof SCENARIOS;

/** The switcher's groups, shared by the web panel and the mobile sheet. */
export const SCENARIO_GROUPS: ReadonlyArray<readonly [string, ReadonlyArray<Scenario>]> = [
  ["You", ["new_user", "returning_user", "password_wrong", "account_exists", "provider_cancelled"]],
  ["Bookings", ["has_upcoming_booking", "checkin_open", "checkin_far", "checkin_too_early", "checkin_closed", "location_denied"]],
  ["Standing", ["strike_1", "blocked_by_arena"]],
  ["Checkout", ["hold_expiring", "hold_expired", "payment_failed", "late_payment_refund", "slot_conflict_realtime"]],
  ["Network", ["offline", "slow_network", "server_error", "empty_everything"]],
  ["Owner", ["merchant_new", "merchant_unverified", "merchant_rejected", "owner_cancelled_booking"]],
  ["Admin", ["admin_not_on_team", "admin_quiet", "admin_incident"]],
];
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

/** Takes one scenario out of the saved set (the address's `?scenario=` is left alone): for a leftover an older build saved by itself. Call before initScenarios. */
export function dropSavedScenario(s: Scenario): void {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, (localStorage.getItem(KEY) ?? "").split(",").filter((x) => x && x !== s).join(","));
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
