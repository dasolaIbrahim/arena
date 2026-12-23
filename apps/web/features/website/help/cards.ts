// What each guide card shows besides its words: an icon, and the screen its picture is captured from.
// scripts/capture-help-cards.mjs reads this file in Node, so keep it plain: type imports only, no path aliases.
// Every picture is a capture of our own prototype (the Expo app on /phone, the owner web on /m), never a stock photo.
import type { IconName } from "@arena/icons";

/** One capture. `device` says how it is framed: a phone (the app) or a browser window (the owner web). `route` is the
 *  prototype's own route, without the /phone prefix for the app. `shift` slides the screen up by that many pixels, to
 *  show the part below the fold. `state`: the app's saved state: a signed-in player (default), an owner, or a first visit. */
export type Shot = { device: "phone" | "web"; route: string; shift?: number; state?: "player" | "merchant" | "first-visit" };
export type CardSpec = { icon: IconName; shot: Shot };

const phone = (route: string, shift?: number): Shot => ({ device: "phone", route, ...(shift ? { shift } : null) });
const owner = (route: string): Shot => ({ device: "phone", route, state: "merchant" });
const web = (route: string): Shot => ({ device: "web", route });

/** The guide cards, keyed "group/slug". */
export const CARDS: Record<string, CardSpec> = {
  "players/getting-started": { icon: "play", shot: { device: "phone", route: "/walkthrough", state: "first-visit" } },
  "players/find-an-arena": { icon: "map", shot: phone("/explore") },
  "players/book-a-slot": { icon: "calendar", shot: phone("/arena/arena_01/times") },
  "players/pay-and-refunds": { icon: "card", shot: phone("/booking/booking_hoops/cancel") },
  "players/bookings-and-check-in": { icon: "bookings", shot: phone("/booking/booking_hoops/check-in") },
  "players/strikes-and-disputes": { icon: "alert", shot: phone("/strike/booking_noshow") },
  "players/teams": { icon: "team", shot: phone("/teams") },
  "players/tournaments": { icon: "tournaments", shot: phone("/tournaments/t_1") },
  "players/mini-tournaments": { icon: "plus", shot: phone("/tournaments/new") },
  "players/awards-and-player-card": { icon: "star", shot: phone("/player-card") },
  "players/live-feed": { icon: "live", shot: phone("/live") },
  "players/sharing": { icon: "share", shot: phone("/share-card") },
  "players/referrals": { icon: "heart", shot: phone("/invite") },
  "players/notifications": { icon: "notifications", shot: phone("/notifications") },
  "players/your-account": { icon: "settings", shot: phone("/menu") },

  "owners/getting-started": { icon: "home", shot: web("/m/start") },
  "owners/add-an-arena": { icon: "pitch", shot: owner("/add-arena") },
  "owners/prices-and-hours": { icon: "clock", shot: web("/m/availability") },
  "owners/rules": { icon: "document", shot: web("/m/policies") },
  "owners/bookings-and-calendar": { icon: "calendar", shot: web("/m/bookings") },
  "owners/phone-bookings": { icon: "phone", shot: owner("/add-booking") },
  "owners/payments-and-payouts": { icon: "card", shot: web("/m/payouts") },
  "owners/tournaments": { icon: "tournaments", shot: web("/m/tournaments/new") },
  "owners/live-feed-and-reviews": { icon: "chat", shot: web("/m/feed") },
  "owners/analytics": { icon: "chart", shot: web("/m/analytics") },
  "owners/verified-badge": { icon: "verified", shot: web("/m/badge") },
  "owners/phone-and-web": { icon: "list", shot: owner("/more") },
  "owners/referrals": { icon: "heart", shot: web("/m/referrals") },
  "owners/notifications": { icon: "notifications", shot: owner("/alerts") },
  "owners/your-account": { icon: "settings", shot: web("/m/settings") },
};

/** The two group cards on the help index: the player app, and the owner web. */
export const GROUP_CARDS: Record<"players" | "owners", CardSpec> = {
  players: { icon: "phone", shot: phone("/home") },
  owners: { icon: "chart", shot: web("/m/") },
};

/** Where a picture is saved, and its size: 800 by 500, shown at about 400 wide (so sharp on a 2x screen). */
export const PICTURE = { w: 800, h: 500, dir: "help-cards" } as const;
export const pictureName = (key: string) => `${key.replace("/", "-")}.jpg`;
export const pictureSrc = (key: string) => `/${PICTURE.dir}/${pictureName(key)}`;
