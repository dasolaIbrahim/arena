// The flows the pages' product screens play (LiveScreen; owner, 23 Dec 2026, about 10:45: "whenever a product screenshot
// is displayed accross the entire website, make sure the screen is animated.. simplicity is key here"). Each key is the
// first frame a Phone or Browser names; the frames after it were captured from the prototype on 23 Dec 2026, one tap
// apart, and each tap is where the finger lands on a frame to reach the next one, in % of the screen. The home's own
// flows (book, find, play, share, owner) were captured the same day, one run per flow: find (the map's list → Pitch A),
// book (8 pm picked → Continue → checkout, held for you), play (?scenario=checkin_open: 240 m → in range), share (the
// post → Share → the designed card), owner (the web's Overview → Bookings).
export type Flow = { frames: string[]; taps?: ({ x: number; y: number } | null)[] };

export const FLOWS: Readonly<Record<string, Flow>> = {
  "ab-strike": { frames: ["ab-strike", "ab-strike-2"], taps: [{ x: 20, y: 71 }] },
  "book": { frames: ["book", "book-2"], taps: [{ x: 76, y: 93 }] },
  "find": { frames: ["find", "find-2"], taps: [{ x: 50, y: 54 }] },
  "ow-add-arena": { frames: ["ow-add-arena", "ow-add-arena-2"], taps: [{ x: 50, y: 88 }] },
  "ow-earnings": { frames: ["ow-earnings", "ow-earnings-2"], taps: [{ x: 50, y: 49 }] },
  "ow-more": { frames: ["ow-more", "ow-more-2"], taps: [{ x: 50, y: 21 }] },
  "ow-payment-link": { frames: ["ow-payment-link", "ow-payment-link-2"], taps: [{ x: 27, y: 93 }] },
  "ow-today": { frames: ["ow-today", "ow-today-2"], taps: [{ x: 51, y: 63 }] },
  "ow-web-analytics": { frames: ["ow-web-analytics", "ow-web-analytics-2"], taps: [{ x: 92.5, y: 34.7 }] },
  "ow-web-arenas": { frames: ["ow-web-arenas", "ow-web-arenas-2"], taps: [{ x: 82, y: 12 }] },
  "ow-web-badge": { frames: ["ow-web-badge", "ow-web-badge-2"], taps: [{ x: 90, y: 29 }] },
  "ow-web-bookings": { frames: ["ow-web-bookings", "ow-web-bookings-2"], taps: [{ x: 37, y: 90 }] },
  "ow-web-nin": { frames: ["ow-web-nin", "ow-web-nin-2", "ow-web-nin-3"], taps: [{ x: 77, y: 59 }, { x: 77, y: 59 }] },
  "ow-web-payouts": { frames: ["ow-web-payouts", "ow-web-payouts-2"], taps: [{ x: 93, y: 56 }] },
  "ow-web-referrals": { frames: ["ow-web-referrals", "ow-web-referrals-2"], taps: [{ x: 38, y: 48 }] },
  "ow-web-reviews": { frames: ["ow-web-reviews", "ow-web-reviews-2"], taps: [{ x: 25, y: 48 }] },
  "ow-web-tournament": { frames: ["ow-web-tournament", "ow-web-tournament-2"], taps: [{ x: 83, y: 94 }] },
  "owner": { frames: ["owner", "owner-2"], taps: [{ x: 8.6, y: 31.3 }] },
  "pl-arena": { frames: ["pl-arena", "pl-arena-2"], taps: [{ x: 76, y: 93 }] },
  "pl-card": { frames: ["pl-card", "pl-card-2"], taps: [{ x: 39, y: 78 }] },
  "pl-checkin": { frames: ["pl-checkin", "pl-checkin-2"], taps: [{ x: 30, y: 78 }] },
  "pl-checkout": { frames: ["pl-checkout", "pl-checkout-2"], taps: [{ x: 50, y: 93 }] },
  "pl-explore": { frames: ["pl-explore", "pl-explore-2"], taps: [{ x: 79, y: 42 }] },
  "pl-home": { frames: ["pl-home", "pl-home-2"], taps: [{ x: 37, y: 57 }] },
  "pl-invite": { frames: ["pl-invite", "pl-invite-2"], taps: [{ x: 50, y: 94.8 }] },
  "pl-team": { frames: ["pl-team", "pl-team-2"], taps: [{ x: 84, y: 78 }] },
  "pl-times": { frames: ["pl-times", "pl-times-2", "pl-times-3"], taps: [{ x: 37, y: 48 }, { x: 76, y: 93 }] },
  "pl-tournaments": { frames: ["pl-tournaments", "pl-tournaments-2"], taps: [{ x: 50, y: 73 }] },
  "pl-trophies": { frames: ["pl-trophies", "pl-trophies-2"], taps: [{ x: 50, y: 94 }] },
  "play": { frames: ["play", "play-2"] },
  "share": { frames: ["share", "share-2"], taps: [{ x: 88, y: 89 }] },
  "tn-detail": { frames: ["tn-detail", "tn-detail-2"], taps: [{ x: 50, y: 95 }] },
  "tn-new": { frames: ["tn-new", "tn-new-2"], taps: [{ x: 78, y: 5 }] },
};
