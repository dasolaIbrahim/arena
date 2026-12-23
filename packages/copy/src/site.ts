// The public website's words (owner, 23 Dec 2026, 00:45: "i want to create arena website ... loader screens ... pages for each
// user groups ... a menu page ... animated footer logo ... a help/guide page with guides categorized by user group").
// Mirrors docs/website/content.md, page by page and section by section. Voice: docs/15 §7 and docs/07, short and plain.
//
// How to read it:
//  - Headlines are stored in sentence case; the display style sets the capitals. Six words at most, no full stop.
//  - `items` are inline lists: show them with " · " between them (`site.inline(items)`).
//  - `screens` name the real prototype screen that illustrates a section: the phone app is served at /phone/<route>,
//    the owner dashboard at /m/<route>, a shared page at /s/<kind>/<id>. Ids are the mock fixtures' (arena_01, t_1).
//  - Every "get the app" goes to the waitlist (`site.links.waitlist`): the app isn't in the stores yet.
//  - Nothing here states a fee, a price for owners, a date, a user or arena count, a testimonial, a partner or press.
//    The two exceptions are sourced: the ₦1,000 referral reward (HANDOFF.md, owner-confirmed 22 Dec 2026) and the owner
//    referral month (same line).
//  - Payouts are daily, and ARENA holds each payment until its game is played (owner, 23 Dec 2026, 02:13: "Payout should
//    happen everyday.. holding the money in escrow"). No TO CONFIRM marker is open.
//    The privacy and terms pages need a lawyer's review before launch.
// The phone and web product strings live in en.ts; where a button is named here it is named exactly as en.ts names it.

export type Screen = { route: string; shows: string };
export type Button = { label: string; to: string };
export type Card = { title: string; line: string };
/** An element set among a drawn headline's words (owner, 23 Dec 2026, 10:38: "the hero text should be in the format of
 *  this section"; 11:19: "the rest of the display texts accross the rest of the landing page of arena website should
 *  also have some interesting elements"): a status pill (the status symbol and its word), an icon pill (an icon and a
 *  word), an icon chip (the icon alone), the app tile, the live dot, or the switch (owner, about 11:16: "add a switch to
 *  the landing page hero also"; its label is for screen readers). `{n}` in a label is a figure the page reads from the
 *  prototype's own rules and data, never typed here. */
export type Mark =
  | { look: "status"; status: "live" | "available" | "booked" | "full"; label: string }
  | { look: "icon"; icon: "card" | "location" | "team"; label: string }
  | { look: "chip"; icon: "phone" | "pitch" | "eye" | "info" }
  | { look: "app" }
  | { look: "dot" }
  | { look: "switch"; label: string };
/** A mark in a section headline, set after the word `after` (as the headline writes it, punctuation and all). */
export type PlacedMark = Mark & { after: string };
/** One row of the hero's drawn headline: its words and marks, in order. */
export type HeroRow = readonly (string | Mark)[];
export type Section = {
  headline: string;
  line: string;
  items?: readonly string[];
  cards?: readonly Card[];
  buttons?: readonly Button[];
  note?: string;
  rows?: readonly HeroRow[];
  marks?: readonly PlacedMark[];
  screens: readonly Screen[];
};
export type Step = { text: string; route: string; shows: string };
export type Guide = {
  slug: string;
  title: string;
  summary: string;
  steps: readonly Step[];
  tips: readonly string[];
  related: readonly string[];
  /** Lines in this guide that still need the owner's word before launch. */
  toConfirm?: readonly string[];
};
export type GuideGroup = "players" | "owners";
export type Page<K extends string> = {
  url: string;
  seo: { title: string; description: string };
  order: readonly K[];
} & Record<K, Section>;

const sc = (route: string, shows: string): Screen => ({ route, shows });
const btn = (label: string, to: string): Button => ({ label, to });
const st = (text: string, route: string, shows: string): Step => ({ text, route, shows });

const links = {
  home: "/website/",
  players: "/website/players/",
  owners: "/website/owners/",
  tournaments: "/website/tournaments/",
  about: "/website/about/",
  help: "/website/help/",
  helpPlayers: "/website/help/players/",
  helpOwners: "/website/help/owners/",
  privacy: "/website/privacy/",
  terms: "/website/terms/",
  waitlist: "/coming-soon/",
} as const;

const cta = { getApp: "Get the app", waitlist: "Join the waitlist", listArena: "List your arena" } as const;
const WAIT = btn(cta.waitlist, links.waitlist);
const GET_APP = btn(cta.getApp, links.waitlist);
const SEE_HOW = btn("See how it works", "#how");

/** The app's support WhatsApp number is a placeholder in the prototype (2348012345600), so none is written here: TO CONFIRM. */
const contact = { email: "help@arena.ng", whatsapp: "Chat on WhatsApp", whatsappNumber: null, emailLabel: "Email us" } as const;

export const site = {
  name: "ARENA",
  line: "The home of local sport",
  links,
  cta,
  contact,
  /** The phone prototype, open to everyone (owner, 23 Dec 2026, 01:26: "yes" to a "Try it in your browser" link to /phone).
   *  Kept and relabelled (owner, 23 Dec 2026, about 10:40: "remove the try this in your browser button except if its
   *  needed for the user, if yes change the label to a more explanatory one"): before launch it is the only way to try
   *  the app, since the stores say Coming soon. It lives in the menu page and the home finale, not in the header. */
  tryIt: { label: "Try the app demo", short: "Try the app demo", to: "/phone/", newTab: "opens in a new tab" },
  /** The frame every page sits in: the skip link, the header, the page change. */
  shell: {
    skip: "Skip to content", home: "ARENA home", pages: "Pages", footer: "Site links", current: "This page",
    /** The moving list's own pause button (WCAG 2.2.2) and the photo cursor's word. */
    pause: "Pause the moving list", play: "Play the moving list", view: "View",
  },
  /** Inline lists are written with " · " between items (owner, 18 Dec 2026). */
  inline: (items: readonly string[]) => items.join(" · "),
  /** /website/help/players/book-a-slot/ */
  guideUrl: (group: GuideGroup, slug: string) => `${links.help}${group}/${slug}/`,

  // ── The loader: three beats, then the page. The pin draws, the words land one by one, "It's on" lights the dot. ──
  loader: {
    label: "Loading ARENA",
    screens: [
      { id: "pin", text: "", note: "The Live Pin draws itself in chalk line. No words." },
      { id: "words", text: "Find · Book · Play · Share", note: "The four words land one at a time, Chalk on Black." },
      { id: "on", text: "It's on", note: "The dot lights Signal green, the loader lifts and the page rises." },
    ],
    words: ["Find", "Book", "Play", "Share"],
    done: "It's on",
    /** The short loader between pages. */
    pageChange: "ARENA",
    progress: (pct: number) => `${pct}%`,
  },

  // ── The full-screen menu: an overlay on every page. ──
  menu: {
    open: "Menu",
    close: "Close",
    label: "Site menu",
    /** Every page of the site lives here (owner, 23 Dec 2026, 10:38: "there is no need for top menu, add all the menus
     *  inside the menu page"). Each row is an icon, the label and its picture, with no supporting text (owner, about
     *  10:45: "on the menu page, each menu label doesnt need supporting text"). */
    pages: [
      { label: "Home", to: links.home },
      { label: "For players", to: links.players },
      { label: "For arena owners", to: links.owners },
      { label: "Tournaments", to: links.tournaments },
      { label: "About", to: links.about },
      { label: "Help", to: links.help },
    ],
    /** The small links at the foot of the menu page. */
    legal: [
      { label: "Privacy", to: links.privacy },
      { label: "Terms", to: links.terms },
    ],
    getApp: { label: cta.getApp, note: "Coming soon. Join the waitlist.", to: links.waitlist },
    socials: {
      title: "Follow ARENA",
      /** Handles are in no source: the owner supplies them before launch. */
      items: [
        { label: "Instagram", to: null },
        { label: "TikTok", to: null },
        { label: "X", to: null },
        { label: "WhatsApp", to: null },
      ],
    },
    /** Nigeria, not Lagos (owner, 23 Dec 2026, about 10:43: "remove the lagos and replace with nigeria"). */
    footnote: "© 2026 ARENA · Nigeria",
  },

  // ── The footer, with the big animated logo ──
  footer: {
    line: "Find, book and play near you",
    logo: { text: "ARENA", a11y: "ARENA, the home of local sport" },
    columns: [
      { title: "Play", links: [
        { label: "For players", to: links.players },
        { label: "Tournaments", to: links.tournaments },
        { label: "Player help", to: links.helpPlayers },
      ] },
      { title: "Run an arena", links: [
        { label: "For arena owners", to: links.owners },
        { label: "Owner help", to: links.helpOwners },
        { label: cta.listArena, to: links.waitlist },
      ] },
      { title: "ARENA", links: [
        { label: "About", to: links.about },
        { label: "Help centre", to: links.help },
        { label: "Privacy", to: links.privacy },
        { label: "Terms", to: links.terms },
      ] },
    ],
    contact: { label: contact.emailLabel, value: contact.email },
    backToTop: "Back to top",
    /** Nigeria, not Lagos (owner, 23 Dec 2026, about 10:43); no "Launching in Lagos" beside it (about 10:42: "remove
     *  launching in lagos from the footer"). */
    rights: (year: number) => `© ${year} ARENA · Nigeria`,
  },

  // ── The 404 ──
  notFound: {
    headline: "That page is offside",
    line: "The link may be old or mistyped.",
    buttons: [btn("Go to Home", links.home), btn("Open the help centre", links.help)],
    screens: [sc("/phone/+not-found", "The app's own not-found screen, for the same moment")],
  },

  // ── Home: /website/ ──
  home: {
    url: links.home,
    seo: {
      title: "ARENA · The home of local sport in Lagos",
      description: "Find, book, play and share. Local sport near you, for players and arena owners in Lagos.",
    },
    /** The page in order (sherbet's structure, okayish's numbers and wheel: direction.md §20). */
    order: ["hero", "stats", "how", "orbit", "live", "sports", "players", "owners", "tournaments", "money", "questions", "cta"],
    /** The headline is three short rows with a status pill set in each (owner, 23 Dec 2026, 10:38: "the hero text should
     *  be in the format of this section"), in the Players hero's type (owner, about 10:42: "blend some of the elements
     *  here to the landing page hero section"): `rows` are drawn, words and marks in order, the first word of row two
     *  heavy. The Players hero's switch sits in row one (owner, about 11:16: "add a switch to the landing page hero
     *  also"): it flips on as the headline lands, and Live shows while it is on. "near you" moved to the line so row one
     *  keeps to one line on a 360 px phone. `headline` says it for screen readers. `note` is the drawn note aimed at Live. */
    hero: {
      headline: "It's on. Book 7 pm tonight. You're in",
      line: "Find a court near you, book a slot, play and share the game.",
      rows: [
        ["It's", { look: "switch", label: "Live" }, "on", { look: "status", status: "live", label: "Live" }],
        ["Book", { look: "status", status: "available", label: "7 pm" }, "tonight"],
        ["You're", "in", { look: "status", status: "booked", label: "Booked" }],
      ],
      note: "People are playing now",
      buttons: [GET_APP, SEE_HOW],
      screens: [
        sc("/phone/walkthrough", "The Find scene: a night map, pins dropping, live dots breathing"),
        sc("/phone/home", "Home: the next-game card and the Live now shelf"),
      ],
    },
    how: {
      headline: "From phone to pitch",
      line: "Everything a game needs.",
      marks: [{ after: "phone", look: "chip", icon: "phone" }, { after: "pitch", look: "chip", icon: "pitch" }],
      cards: [
        { title: "Find", line: "Every court near you, the live ones lit." },
        { title: "Book", line: "Two taps. The price you see is what you pay." },
        { title: "Play", line: "Check in and go live, from 5-a-side to a tournament." },
        { title: "Share", line: "Post the score, then bring your team next time." },
      ],
      screens: [
        sc("/phone/explore", "Find: the map with live pins and a peek card"),
        sc("/phone/arena/arena_01/times", "Book: the day strip and one lane of free slots"),
        sc("/phone/booking/booking_hoops/check-in", "Play: the check-in radar closing on the arena"),
        sc("/phone/live", "Share: a post from the pitch in the feed"),
      ],
    },
    /** The booking rules, in numbers (okayish's number cards), titled so it says what the numbers are (owner, 23 Dec
     *  2026, 10:39: "the title for this stat doesnt explain anything"). Each figure is a product rule: the checkout hold
     *  (docs/00_brief.md, "holds the slot for 10 minutes"; mocks HOLD_MINUTES), the check-in window (docs/00, "until 15 min
     *  after it starts"; the fixtures' closesAt), the full refund when an arena cancels (docs/00, "the player always gets
     *  a full refund") and payouts every day (owner, 23 Dec 2026, 02:13). Only a number counts up; "Daily" only rises in. */
    stats: {
      headline: "Booking rules, in numbers",
      line: "What happens to your slot and your money.",
      /** The refund when an arena cancels, in naira, back to the card or account it came from: every naira of the
       *  money section's ₦12,500 slot and its fee. */
      marks: [{ after: "rules,", look: "icon", icon: "card", label: "{n} back" }],
      cards: [
        { title: "10 min", line: "Your slot is held while you pay" },
        { title: "15 min", line: "Check-in stays open after kick-off" },
        { title: "100%", line: "Back to you if the arena cancels" },
        { title: "Daily", line: "Payouts to arena owners" },
      ],
      screens: [],
    },
    /** What a game needs, turning round the phone (okayish's wheel), then gathered into it, and the check-in screen
     *  slides up. The two sums come from the prototype's own price and refund rules (packages/mocks), as in "See what
     *  you pay". */
    orbit: {
      headline: "The whole game in one app",
      line: "Pins, slots, tickets and payouts, in one place.",
      marks: [{ after: "one", look: "app" }],
      cards: [
        { title: "Live", line: "8 playing now" },
        { title: "Available", line: "Book a slot at 6 pm" },
        { title: "Booked", line: "Thursday, 7 pm. See you there" },
        { title: "Slot price", line: "Shown before you pay" },
        { title: "Your team", line: "Book as a team" },
        { title: "Paid out", line: "Every day, after the game" },
        { title: "Checked in", line: "It's on" },
        { title: "You get back", line: "Shown before you cancel" },
        { title: "Full tonight", line: "A slot at 8 pm nearby" },
        { title: "5-a-side", line: "And 7 more sports" },
      ],
      screens: [sc("/phone/booking/booking_hoops/check-in", "Play: the check-in radar closing on the arena")],
    },
    live: {
      headline: "Green means it's on",
      line: "Read any arena at a glance.",
      cards: [
        { title: "Live", line: "People are playing now" },
        { title: "Available", line: "You can book a slot" },
        { title: "Booked", line: "Your slot is confirmed" },
        { title: "Full", line: "No slots left today" },
        { title: "Ask", line: "Check with the arena first" },
        { title: "Closed", line: "Closed today" },
      ],
      screens: [sc("/phone/explore", "The map: the Live Pin with each status badge on its shoulder")],
    },
    players: {
      headline: "Play tonight, near you",
      line: "A game tonight, not next week.",
      /** The nearest arena in the prototype's data, from where the demo player stands. */
      marks: [{ after: "you", look: "icon", icon: "location", label: "{n}" }],
      buttons: [btn("For players", links.players)],
      screens: [sc("/phone/home", "Home: your next game, Free now and the Near you shelf")],
    },
    owners: {
      headline: "Fill your arena every night",
      line: "Bookings, walk-ins and payouts in one place.",
      marks: [{ after: "arena", look: "status", status: "full", label: "Full" }],
      buttons: [btn("For arena owners", links.owners)],
      screens: [sc("/m/", "Overview: today's lanes, one lane per arena, and Needs you")],
    },
    tournaments: {
      headline: "Join or start a tournament",
      line: "From the office league to the school cup.",
      /** The open tournament with the fewest places left in the prototype's data. */
      marks: [{ after: "Join", look: "icon", icon: "team", label: "{n} spots left" }],
      buttons: [btn("See tournaments", links.tournaments)],
      screens: [
        sc("/phone/tournaments", "The Tournaments tab: Open to join, with spots left"),
        sc("/phone/tournaments/t_1", "A bracket with your team stepped up"),
      ],
    },
    sports: {
      headline: "Whatever you play",
      line: "Find your sport on the map.",
      items: ["5-a-side", "11-a-side", "Basketball", "Tennis", "Volleyball", "Padel", "Track", "Swimming"],
      screens: [sc("/phone/explore", "Filters: Sport, with the court-from-above icons")],
    },
    money: {
      headline: "See what you pay",
      line: "The price and your refund, before you commit.",
      marks: [{ after: "See", look: "chip", icon: "eye" }],
      cards: [
        { title: "Price first", line: "Slot price, service fee and total, before you pay." },
        { title: "Refund first", line: "The exact naira back, before you cancel." },
        { title: "Paystack", line: "Card, bank transfer or USSD." },
      ],
      /** The Paystack card's three ways to pay, as chips (its line, split). */
      items: ["Card", "Bank transfer", "USSD"],
      /** Under the big figure on each money card: the total, the refund, the count of ways to pay. */
      note: "ways to pay",
      screens: [
        sc("/phone/checkout", "Checkout: the price breakdown and What if I cancel?"),
        sc("/phone/booking/booking_hoops/cancel", "Cancel: You paid, Arena price back, You'll get back"),
      ],
    },
    /** The short answers on the home: the players' and owners' own (players.questions, owners.questions), picked in code. */
    questions: {
      headline: "Good to know",
      line: "Short answers. The help centre has the rest.",
      marks: [{ after: "know", look: "chip", icon: "info" }],
      buttons: [btn("Open the help centre", links.help)],
      screens: [],
    },
    /** The closing (coordinator, 23 Dec 2026, about 12:35: the 160 px Signal circle became the one-line Signal pill, so
     *  "Tap the green dot" pointed at nothing). The live dot follows "it's on", the brand's word for Live, so the
     *  closing keeps an element like every home headline (owner, about 11:19). "when it's on" holds together, so a phone
     *  sets it in two lines and never leaves "when" on a line of its own. */
    cta: {
      headline: "Be there when\u00a0it's\u00a0on",
      line: "Get the app and find a game near you.",
      marks: [{ after: "on", look: "dot" }],
      buttons: [WAIT],
      note: "Launching in Lagos",
      screens: [sc("/phone/walkthrough", "The Welcome: There's a game near you. It's on right now")],
    },
  } satisfies Page<"hero" | "stats" | "how" | "orbit" | "live" | "players" | "owners" | "tournaments" | "sports" | "money" | "questions" | "cta">,

  // ── Players: /website/players/ ──
  players: {
    url: links.players,
    seo: {
      title: "For players · ARENA",
      description: "Find a court near you, book a slot, check in and play. Book as yourself or as a team, and pay with Paystack.",
    },
    order: ["hero", "find", "book", "pay", "checkIn", "team", "cancel", "progress", "tournaments", "invite", "questions", "cta"],
    /** janeb's hero (owner, 23 Dec 2026, 09:34): the headline is drawn from pagesUi.players.hero; this line is its h1. */
    hero: {
      headline: "Lights on, play tonight",
      line: "Find a\u00a0court, book a\u00a0slot, check in\u00a0and play.",
      buttons: [GET_APP],
      screens: [sc("/phone/home", "Home: your next game, then Live now and Near you")],
    },
    find: {
      headline: "Find a\u00a0game near you",
      line: "Every court near you, the\u00a0live ones lit.",
      items: ["Map", "List", "Sport", "Distance", "Price", "Amenities"],
      screens: [
        sc("/phone/explore", "The\u00a0map with live pins, the\u00a0search box and Filters"),
        sc("/phone/arena/arena_01", "An\u00a0arena: photos, price per hour, what's here, reviews"),
      ],
    },
    book: {
      headline: "Book it in\u00a0seconds",
      line: "Two taps. The\u00a0price you see is what you pay.",
      items: ["Pick a\u00a0day", "Pick a\u00a0time", "Pay"],
      screens: [
        sc("/phone/arena/arena_01/times", "The\u00a0day strip, the\u00a0duration and one lane of\u00a0free slots"),
        sc("/phone/checkout", "Checkout with the\u00a010-minute hold countdown"),
      ],
    },
    pay: {
      headline: "Pay with Paystack",
      line: "Card, bank transfer or\u00a0USSD. You pay when you book.",
      screens: [sc("/phone/checkout", "Pay with Paystack: card, bank transfer or\u00a0USSD")],
    },
    checkIn: {
      headline: "Check in\u00a0and it's on",
      line: "Arrive, hold to\u00a0check in, and the\u00a0arena lights up.",
      items: ["Opens 15\u00a0min before", "Within 200\u00a0m", "Hold to\u00a0check in"],
      screens: [sc("/phone/booking/booking_hoops/check-in", "The\u00a0radar: your distance from the\u00a0arena pin, and Hold to\u00a0check in")],
    },
    team: {
      headline: "Book it for your team",
      line: "Book as\u00a0yourself or\u00a0as\u00a0a\u00a0team. Share the\u00a0slot on\u00a0WhatsApp.",
      items: ["Just me", "Your team"],
      screens: [
        sc("/phone/checkout", "Booking for: Just me, or\u00a0a\u00a0team chip"),
        sc("/phone/booked/booking_team", "A\u00a0team booking: the\u00a0Team row on\u00a0the\u00a0ticket"),
      ],
    },
    cancel: {
      headline: "See your refund first",
      line: "The\u00a0exact naira back, shown before you cancel.",
      items: ["Flexible", "Moderate", "Strict"],
      screens: [sc("/phone/booking/booking_hoops/cancel", "You paid, Arena price back, Paystack fee, You'll get back")],
    },
    progress: {
      headline: "Earn your badges",
      line: "A\u00a0score that only goes up, a\u00a0trophy cabinet and a\u00a0player card.",
      screens: [
        sc("/phone/trophies", "A\u00a0new badge, then the\u00a0trophy cabinet: earned and locked badges"),
        sc("/phone/player-card", "The\u00a0player card: rating, form and best awards"),
      ],
    },
    tournaments: {
      headline: "Join or\u00a0start a\u00a0tournament",
      line: "From the\u00a0office league to\u00a0the\u00a0school cup.",
      buttons: [btn("See tournaments", links.tournaments)],
      screens: [sc("/phone/tournaments", "Open to\u00a0join, with spots left and Start one")],
    },
    invite: {
      headline: "Bring your people",
      line: "", // the two figures say it (owner, 23 Dec 2026: "FIx this")
      screens: [sc("/phone/invite", "Your code, Share your invite, and Invited · Played · Earned")],
    },
    questions: {
      headline: "Good to\u00a0know",
      line: "Short answers. The\u00a0help centre has the\u00a0rest.",
      cards: [
        { title: "Do I need an\u00a0account to\u00a0look around?", line: "No. Continue as\u00a0a\u00a0guest to\u00a0browse. You sign up when you book." },
        { title: "How do I sign in?", line: "Google, Apple, a\u00a0social account, or\u00a0a\u00a0phone number or\u00a0email with a\u00a0password. No\u00a0codes." },
        { title: "How do I pay?", line: "Online, when you book, through Paystack: card, bank transfer or\u00a0USSD. Every arena works the\u00a0same way." },
        { title: "What if I miss check-in?", line: "Check-in closes 15 minutes after kick-off. Ask the\u00a0arena to\u00a0confirm you." },
        { title: "What if the\u00a0arena cancels?", line: "You get every naira back." },
        { title: "What if I can't make it?", line: "Cancel in\u00a0the\u00a0app. The\u00a0arena's refund rule says how much comes back." },
      ],
      buttons: [btn("Player help", links.helpPlayers)],
      screens: [sc("/phone/booking/booking_hoops/cancel", "Cancel: You paid, Arena price back, You'll get back")],
    },
    cta: {
      headline: "Be there when it's\u00a0on",
      line: "Get the\u00a0app and find a\u00a0game near you.",
      buttons: [WAIT],
      note: "Launching in\u00a0Lagos",
      screens: [sc("/phone/home", "Home on\u00a0a\u00a0map-lit night: a\u00a0Live pin and the\u00a0next-game card")],
    },
  } satisfies Page<"hero" | "find" | "book" | "pay" | "checkIn" | "team" | "cancel" | "progress" | "tournaments" | "invite" | "questions" | "cta">,

  // ── Arena owners: /website/owners/ ──
  owners: {
    url: links.owners,
    seo: {
      title: "For arena owners · ARENA",
      description: "List your arena, take bookings and walk-ins, send payment links and track every payout. Live as soon as you publish.",
    },
    order: ["hero", "fill", "live", "verify", "today", "calendar", "links", "rules", "payouts", "tournaments", "reviews", "numbers", "badge", "refer", "devices", "questions", "cta"],
    /** janeb's hero, drawn from pagesUi.owners.hero; this line is its h1. */
    hero: {
      headline: "Go live, paid daily",
      line: "Bookings, walk-ins and payouts in\u00a0one place.",
      buttons: [btn(cta.listArena, links.waitlist)],
      screens: [sc("/m/", "Overview: Bookings today, Fill rate, today's lanes and Needs you")],
    },
    fill: {
      headline: "Fill your arenas",
      line: "Players near you see your free hours live.",
      screens: [
        sc("/phone/arena/arena_01", "Your arena as\u00a0players see it"),
        sc("/m/arenas", "Arenas: Active, In\u00a0search and Fill rate"),
      ],
    },
    live: {
      headline: "Live as\u00a0soon as\u00a0you publish",
      line: "Add your arena in\u00a0six steps. Nothing waits for review.",
      items: ["The\u00a0basics", "Where it is", "Photos", "Hours and price", "Rules", "Check and publish"],
      screens: [sc("/phone/add-arena", "Add arena: the\u00a0step bar and Publish arena")],
    },
    verify: {
      headline: "Verify with your NIN",
      line: "Checked with NIMC on\u00a0the\u00a0spot.",
      items: ["Account", "Business", "NIN", "ID photo", "Check"],
      screens: [sc("/m/start", "List your arena: the\u00a0NIN step, Checking with NIMC, then Matched")],
    },
    today: {
      headline: "Run the\u00a0day from your phone",
      line: "Who's next, who's late, who's paid.",
      items: ["They're here", "Release the\u00a0arena", "Call the\u00a0player"],
      screens: [sc("/phone/today", "Today: the\u00a0lanes with the\u00a0now line, and Needs you")],
    },
    calendar: {
      headline: "Every booking in\u00a0one calendar",
      line: "Add a\u00a0call or\u00a0a\u00a0walk-in in\u00a0seconds.",
      items: ["Online", "By\u00a0phone", "Walk-in", "Payment link"],
      screens: [
        sc("/m/bookings", "Bookings: the\u00a0week view with sources and the\u00a0booking drawer"),
        sc("/phone/add-booking", "Add a\u00a0booking: arena, hour, player, price"),
      ],
    },
    links: {
      headline: "Send a\u00a0payment link",
      line: "Send a\u00a0link on\u00a0WhatsApp. They pay with Paystack.",
      screens: [sc("/phone/payment-link", "Send payment link: the\u00a0WhatsApp message and Share on\u00a0WhatsApp")],
    },
    rules: {
      headline: "Set your own rules",
      line: "Players pay online when they book. You pick Flexible, Moderate or\u00a0Strict.",
      items: ["Flexible", "Moderate", "Strict"],
      screens: [sc("/m/policies", "Policies: the\u00a0worked example in\u00a0naira for each rule")],
    },
    payouts: {
      headline: "Every naira, tracked",
      line: "Held until the\u00a0game is played. Paid to\u00a0your bank every day.",
      screens: [
        sc("/m/payouts", "Payouts: Held, Next payout, History and the\u00a0breakdown"),
        sc("/phone/earnings", "Earnings: This week, Held, Next payout and the\u00a07-day chart"),
      ],
    },
    tournaments: {
      headline: "Host a\u00a0tournament",
      line: "Publish at\u00a0once. Teams sign up and pay.",
      items: ["Knockout", "League", "Groups, then knockout"],
      screens: [sc("/m/tournaments/new", "New tournament: Basics, Format, Fee and prize, Bracket, Check")],
    },
    reviews: {
      headline: "Hear from your players",
      line: "Reply to\u00a0reviews. Highlight the\u00a0best post on\u00a0your arena page.",
      screens: [
        sc("/m/reviews", "Reviews: ratings per arena and Needs reply"),
        sc("/m/feed", "Live feed: posts tagged at\u00a0your arenas, with Highlight"),
      ],
    },
    numbers: {
      headline: "Know your numbers",
      line: "Fill rate, revenue and no-shows.",
      screens: [sc("/m/analytics", "Analytics: Fill rate by\u00a0hour, Revenue, No-shows")],
    },
    badge: {
      headline: "Earn the\u00a0Verified label",
      line: "Players trust verified arenas.",
      screens: [sc("/m/badge", "Verified badge: GET VERIFIED, and what you get")],
    },
    refer: {
      headline: "Bring another arena",
      line: "A\u00a0free month for you when their first booking lands.",
      screens: [sc("/m/referrals", "Referrals: your code and Signed up · Live · First booking")],
    },
    devices: {
      headline: "One account, two screens",
      line: "Your phone for the\u00a0day. Your laptop for the\u00a0rest.",
      items: ["Today", "Earnings", "Alerts", "Overview", "Availability", "Payouts"],
      screens: [
        sc("/phone/more", "More: Web dashboard and Switch to\u00a0player mode"),
        sc("/m/", "The\u00a0dashboard: Run the\u00a0pitch, Grow and Account"),
      ],
    },
    questions: {
      headline: "Good to\u00a0know",
      line: "Short answers. The\u00a0help centre has the\u00a0rest.",
      cards: [
        { title: "Does ARENA review my arena first?", line: "No. Publish it and it's live at\u00a0once." },
        { title: "What ID do I need?", line: "Your NIN, checked with NIMC on\u00a0the\u00a0spot, and a\u00a0photo of\u00a0your ID." },
        { title: "I have three pitches. What do I do?", line: "List each as\u00a0its own arena. They can share a\u00a0venue name and address." },
        { title: "Can I take phone bookings?", line: "Yes. Add a\u00a0call or\u00a0a\u00a0walk-in in\u00a0seconds, and send a\u00a0payment link on\u00a0WhatsApp." },
        { title: "How do players pay?", line: "Online with Paystack, when they book. Every arena works the\u00a0same way." },
        { title: "What if I cancel on\u00a0a\u00a0player?", line: "They get a\u00a0full refund and you pay the\u00a0Paystack fee." },
      ],
      buttons: [btn("Owner help", links.helpOwners)],
      screens: [sc("/m/settings", "Settings: Business, Contacts and Chat with ARENA")],
    },
    cta: {
      headline: "List your arena",
      line: "Join the\u00a0waitlist and tell us you run an\u00a0arena.",
      buttons: [btn(cta.waitlist, links.waitlist)],
      note: "Launching in\u00a0Lagos",
      screens: [sc("/phone/become-a-merchant", "Fill your arenas: three benefits and What you need")],
    },
  } satisfies Page<"hero" | "fill" | "live" | "verify" | "today" | "calendar" | "links" | "rules" | "payouts" | "tournaments" | "reviews" | "numbers" | "badge" | "refer" | "devices" | "questions" | "cta">,

  // ── Tournaments: /website/tournaments/ ──
  tournaments: {
    url: links.tournaments,
    seo: {
      title: "Tournaments · ARENA",
      description: "Join a tournament near you, or start your own for the office, your friends, a school or a college. League or knockout.",
    },
    order: ["hero", "join", "follow", "start", "formats", "host", "share", "accolades", "cta"],
    /** janeb's hero, drawn from pagesUi.tournaments.hero; this line is its h1. */
    hero: {
      headline: "League or\u00a0knockout, near you",
      line: "Join a\u00a0tournament, or\u00a0start your own.",
      buttons: [GET_APP],
      screens: [sc("/phone/tournaments", "The\u00a0Tournaments tab: Open to\u00a0join, Happening now, Finished")],
    },
    join: {
      headline: "Join in\u00a0a\u00a0few taps",
      line: "Pick a\u00a0tournament, add your team and pay with Paystack.",
      items: ["Team name", "Captain", "Pay"],
      note: "If the\u00a0organiser cancels, you get a\u00a0full refund.",
      screens: [sc("/phone/tournaments/t_2", "A\u00a0tournament open to\u00a0join: format, dates, entry fee and prize, then Join")],
    },
    follow: {
      headline: "Follow every score",
      line: "Every fixture, table and result.",
      items: ["Fixtures", "Bracket", "Standings", "Results", "Stats"],
      screens: [
        sc("/phone/tournaments/t_1", "The\u00a0bracket, with your team stepped up"),
        sc("/phone/tournaments/t_1/stats", "Stats: top scorers, players and teams"),
      ],
    },
    start: {
      headline: "Start your own",
      line: "For the\u00a0office, your friends, a\u00a0school or\u00a0a\u00a0college.",
      items: ["Workplace", "Friends", "School", "College", "Other"],
      screens: [sc("/phone/tournaments", "The\u00a0Tournaments tab, then Start one: Who's playing")],
    },
    formats: {
      headline: "League or\u00a0knockout",
      line: "Pick how it's played. We make the\u00a0fixtures.",
      cards: [
        { title: "League", line: "Everyone plays everyone." },
        { title: "Knockout", line: "Lose and you're out." },
      ],
      screens: [
        sc("/phone/tournaments/t_5", "A\u00a0league: the\u00a0standings table"),
        sc("/phone/tournaments/t_1", "A\u00a0knockout: the\u00a0bracket"),
      ],
    },
    host: {
      headline: "Host one at\u00a0your arena",
      line: "Publish at\u00a0once. Teams sign up and pay in\u00a0the\u00a0app.",
      buttons: [btn("For arena owners", links.owners)],
      screens: [sc("/m/tournaments/new", "New tournament: Fee and prize, then Publish tournament")],
    },
    share: {
      headline: "Share the\u00a0bracket",
      line: "Results go out as\u00a0a\u00a0designed card, never a\u00a0bare link.",
      screens: [sc("/s/results/t_5", "The\u00a0shared results card and its public page")],
    },
    accolades: {
      headline: "Win the\u00a0accolades",
      line: "Earn them on\u00a0the\u00a0pitch. Share them anywhere.",
      items: ["Player of\u00a0the\u00a0match", "Top scorer", "Clean sheets", "Champions"],
      screens: [sc("/phone/trophies", "A\u00a0new badge, then Accolades in\u00a0the\u00a0trophy cabinet")],
    },
    cta: {
      headline: "Get in\u00a0the\u00a0game",
      line: "Join the\u00a0waitlist and we'll tell you when tournaments open near you.",
      buttons: [WAIT],
      note: "Launching in\u00a0Lagos",
      screens: [sc("/phone/tournaments", "Tournaments near you")],
    },
  } satisfies Page<"hero" | "join" | "follow" | "start" | "formats" | "host" | "share" | "accolades" | "cta">,

  // ── About: /website/about/ ──
  about: {
    url: links.about,
    seo: {
      title: "About · ARENA",
      description: "ARENA is the home of local sport, starting in Lagos. Our purpose: get more people playing.",
    },
    order: ["hero", "purpose", "values", "lagos", "fair", "groups", "contact", "cta"],
    /** janeb's hero, drawn from pagesUi.about.hero; this line is its h1. */
    hero: {
      headline: "The\u00a0home of\u00a0local sport",
      line: "ARENA helps people in\u00a0Lagos find a\u00a0game, book a\u00a0slot and play.",
      buttons: [GET_APP],
      screens: [sc("/phone/walkthrough", "The\u00a0Welcome: There's a\u00a0game near you")],
    },
    purpose: {
      headline: "Get more people playing",
      line: "Every pitch and court near you, one tap from a\u00a0game.",
      screens: [sc("/phone/explore", "The\u00a0map: every arena near you, the\u00a0live ones lit")],
    },
    /** Core values (owner, 23 Dec 2026, 10:49: "add core values to\u00a0about us page"), only from what ARENA already says:
     *  docs/02's experience principles (money is never a surprise, one primary action, fair by design) and the locked
     *  decisions in CLAUDE.md (paid online when booked, held in escrow and paid out daily, no review for owners). */
    values: {
      headline: "The\u00a0rules we play by",
      line: "What ARENA runs on.",
      cards: [
        { title: "No\u00a0surprises", line: "The\u00a0exact price and refund, before you pay." },
        { title: "Paid online", line: "Every booking, through Paystack, when it's made." },
        { title: "Held until played", line: "Owners are paid every day, after the\u00a0game." },
        { title: "Live at\u00a0once", line: "What an\u00a0owner adds goes live straight away." },
        { title: "One clear action", line: "One main button on\u00a0every screen." },
        { title: "Fair by\u00a0design", line: "Strikes and refunds show the\u00a0evidence." },
      ],
      screens: [],
    },
    lagos: {
      headline: "Starting in\u00a0Lagos",
      line: "Prices in\u00a0naira. Payments with Paystack. Areas you know.",
      screens: [sc("/phone/explore", "Explore: arenas by\u00a0area, with prices in\u00a0naira")],
    },
    fair: {
      headline: "How we play fair",
      line: "Clear money, and a\u00a0fair deal for both sides.",
      cards: [
        { title: "Price first", line: "The\u00a0slot price, the\u00a0service fee and the\u00a0total, before you pay." },
        { title: "Refund first", line: "The\u00a0exact naira back, before you cancel." },
        { title: "Fair to\u00a0both sides", line: "Players can dispute a\u00a0strike. Owners can block a\u00a0player." },
      ],
      screens: [
        sc("/phone/checkout", "Checkout: the\u00a0breakdown and the\u00a0cancel policy"),
        sc("/phone/strike/booking_noshow", "A\u00a0strike, with Dispute this strike"),
      ],
    },
    groups: {
      headline: "One app, two sides",
      line: "Players find the\u00a0game. Arena owners fill the\u00a0pitch.",
      buttons: [btn("For players", links.players), btn("For arena owners", links.owners)],
      screens: [
        sc("/phone/home", "The\u00a0player's Home"),
        sc("/phone/today", "The\u00a0owner's Today, in\u00a0the\u00a0Dugout chrome"),
      ],
    },
    contact: {
      headline: "Say hello",
      line: "Chat on\u00a0WhatsApp or\u00a0email help@arena.ng.",
      buttons: [btn(contact.emailLabel, "mailto:help@arena.ng"), btn(contact.whatsapp, "#whatsapp")],
      screens: [sc("/phone/profile", "Help & support: Chat on\u00a0WhatsApp and Email us")],
    },
    cta: {
      headline: "Be there when it's\u00a0on",
      line: "Get the\u00a0app and find a\u00a0game near you.",
      buttons: [WAIT],
      note: "Launching in\u00a0Lagos",
      screens: [sc("/phone/home", "Home with a\u00a0Live pin")],
    },
  } satisfies Page<"hero" | "purpose" | "values" | "lagos" | "fair" | "groups" | "contact" | "cta">,

  // ── The four pages' own small words (direction §21): janeb's heroes (owner, 23 Dec 2026, 09:34: "the pages for each
  //    user groups, their hero sections should look like this") and the labels on the pages' controls. The hero headlines
  //    are two lines of short words around one ARENA control; `top` sits either side of the switch, `bottom` either side
  //    of the pill (the first word bold). The money uses the prototype's rules (a ₦12,500 slot, cancelled 6 hours before). ──
  pagesUi: {
    how: "How it works",
    stackNote: "They stack as\u00a0you scroll",
    step: (n: number, of: number) => `Step ${n} of ${of}`,
    players: {
      hero: {
        top: ["Lights", "on"],
        bottom: ["Play", "tonight"],
        note: "Flip it on, watch the\u00a0lights",
        switchLabel: "Floodlights",
        role: (area: string) => `Player · ${area}`,
        slot: { time: "7\u00a0pm", booked: "Booked", live: "It's on" },
      },
      cancel: { when: "If you cancel 6\u00a0hours before", rule: "The\u00a0arena's rule" },
      invite: [
        { title: "₦1,000", line: "Off their first game" },
        { title: "₦1,000", line: "For you when they play it" },
      ],
    },
    owners: {
      hero: {
        top: ["Go", "live"],
        bottom: ["Paid", "daily"],
        note: "Flip it on, open for bookings",
        switchLabel: "Live",
      },
      rules: { when: "If a\u00a0player cancels 6\u00a0hours before", rule: "Your rule" },
      escrow: ["Paid online", "Held by\u00a0ARENA", "Game played", "Paid to\u00a0your bank"],
      phone: "On\u00a0your phone",
      web: "On\u00a0your laptop",
    },
    tournaments: {
      hero: {
        top: ["League", "knockout"],
        bottom: ["Near", "you"],
        note: "Flip it, pick a\u00a0format",
        switchLabel: "Knockout",
      },
      results: { title: "Results", champions: "Champions" },
    },
    about: {
      hero: { top: ["The", "home", "of"], bottom: ["local", "sport"] },
      contact: {
        copy: "Copy",
        copied: "Copied",
        email: "Email",
        whatsapp: "WhatsApp",
        whatsappLine: "In\u00a0the\u00a0app, under Help & support",
        based: "Based in",
        basedLine: "Lagos, Nigeria",
      },
    },
  },

  // ── The one quiet line the privacy and terms pages carry until a lawyer has read them (owner's call, 23 Dec 2026). ──
  legal: {
    draft: "A draft, waiting for a legal review",
    contents: "On this page",
  },

  // ── Privacy: /website/privacy/ ── NEEDS A LAWYER'S REVIEW BEFORE LAUNCH. Plain facts from the product only. ──
  privacy: {
    url: links.privacy,
    legalReview: true,
    seo: {
      title: "Privacy · ARENA",
      description: "What ARENA collects, why, who sees it and what you can change. In plain words.",
    },
    order: ["hero", "collect", "use", "see", "never", "choices", "contact"],
    hero: {
      headline: "Privacy, in plain words",
      line: "What we collect, why, and what you can change.",
      note: "To confirm: the date this page was last updated.",
      screens: [],
    },
    collect: {
      headline: "What we collect",
      line: "Only what the app needs to work.",
      cards: [
        { title: "Players", line: "Your name · phone or email · password · area · sports you play · bookings, teams, reviews and posts" },
        { title: "Location", line: "Only with your permission, to show games near you and check you in." },
        { title: "Photos and camera", line: "Only when you post, review or dispute a strike with a photo. Owners also take an ID photo." },
        { title: "Arena owners", line: "Business name, type, address and contacts · your NIN and ID photo · your payout account · your arenas and their photos" },
        { title: "Payments", line: "You pay through Paystack." },
      ],
      screens: [],
    },
    use: {
      headline: "Why we use it",
      line: "To run your games, and nothing else.",
      cards: [
        { title: "Log you in", line: "We use your number or email, and your password." },
        { title: "Find games near you", line: "We use your area and, if you allow it, your location." },
        { title: "Check you in", line: "Your phone must be within 200 m of the arena." },
        { title: "Verify owners", line: "We check the NIN with NIMC on the spot." },
      ],
      screens: [],
    },
    see: {
      headline: "Who sees what",
      line: "Only what each side needs.",
      cards: [
        { title: "Other players", line: "Your name, on posts, reviews, teams and tournaments." },
        { title: "Arena owners", line: "Your name, phone number and strikes, when you book their arena." },
        { title: "Owners' business details", line: "Players see the business name. The rest stays with ARENA." },
      ],
      screens: [],
    },
    never: {
      headline: "What we never do",
      line: "We never sell your number, email or location.",
      screens: [],
    },
    choices: {
      headline: "Your choices",
      line: "You are in control of the basics.",
      items: ["Turn location off in Settings", "Switch notifications on or off in Profile", "Change your details in Profile", "Log out any time"],
      note: "To confirm: how to ask for your data to be deleted, and how long we keep it.",
      screens: [],
    },
    contact: {
      headline: "Questions",
      line: "Email help@arena.ng.",
      buttons: [btn(contact.emailLabel, "mailto:help@arena.ng")],
      screens: [],
    },
  } satisfies Page<"hero" | "collect" | "use" | "see" | "never" | "choices" | "contact"> & { legalReview: true },

  // ── Terms: /website/terms/ ── ADDED PAGE (the app's sign-up says "you agree to ARENA's terms"). Lawyer's review needed. ──
  terms: {
    url: links.terms,
    legalReview: true,
    seo: {
      title: "Terms · ARENA",
      description: "The short version of the terms for players and arena owners.",
    },
    order: ["hero", "players", "owners"],
    hero: {
      headline: "Terms, in plain words",
      line: "The short version. The full terms come with launch.",
      screens: [],
    },
    // The four lines are the app's own (en.core.terms).
    players: {
      headline: "For players",
      line: "What you agree to when you book.",
      cards: [
        { title: "Booking and paying", line: "You pay through Paystack when you book: card, bank transfer or USSD." },
        { title: "Cancelling", line: "Each arena sets its own policy. You see the exact refund before you cancel." },
        { title: "Checking in", line: "Check in at the arena. Missing a game without cancelling means no refund." },
        { title: "Your details", line: "We use your number or email to log you in, and your location to find games near you. We never sell them." },
      ],
      screens: [sc("/phone/profile", "Terms in Profile")],
    },
    owners: {
      headline: "For arena owners",
      line: "Owners agree to ARENA's terms for owners when they finish sign-up.",
      note: "To write: the owners' terms the sign-up refers to (By finishing you agree to ARENA's terms for owners).",
      screens: [],
    },
  } satisfies Page<"hero" | "players" | "owners"> & { legalReview: true },

  // ── The help centre: /website/help/ ──
  help: {
    url: links.help,
    seo: {
      title: "Help · ARENA",
      description: "Guides for every part of ARENA, for players and arena owners. Step by step, with the screens.",
    },
    order: ["hero", "groups", "popular", "talk"],
    hero: {
      headline: "Help for every game",
      line: "Guides for players and arena owners.",
      screens: [sc("/phone/profile", "Help & support in Profile, the app's own door to this centre")],
    },
    groups: {
      headline: "Pick your guide",
      line: "Short steps, with the screen beside each one.",
      cards: [
        { title: "Players", line: "Find, book, play and share." },
        { title: "Arena owners", line: "Run your arenas, bookings and payouts." },
      ],
      screens: [],
    },
    popular: {
      headline: "Start here",
      line: "The guides people open first.",
      screens: [],
    },
    talk: {
      headline: "Talk to a person",
      line: "Chat on WhatsApp or email us.",
      buttons: [btn(contact.whatsapp, "#whatsapp"), btn(contact.emailLabel, "mailto:help@arena.ng")],
      screens: [sc("/phone/profile", "Help & support: Chat on WhatsApp and Email us")],
    },
    /** The guides to feature under "Start here": [group, slug]. */
    popularGuides: [
      ["players", "book-a-slot"],
      ["players", "pay-and-refunds"],
      ["players", "bookings-and-check-in"],
      ["owners", "getting-started"],
      ["owners", "add-an-arena"],
      ["owners", "payments-and-payouts"],
    ] as const,
    search: {
      placeholder: "Search the guides",
      label: "Search help",
      empty: (q: string) => `Nothing matches "${q}". Try another word.`,
      results: (n: number) => (n === 1 ? "1 guide" : `${n} guides`),
      clear: "Clear search",
    },
    breadcrumb: { label: "Breadcrumb", root: "Help" },
    /** The label on each guide's card, above its title: what it is about, in a word or two. */
    topics: {
      players: {
        "getting-started": "Get started",
        "find-an-arena": "Explore",
        "book-a-slot": "Booking",
        "pay-and-refunds": "Payments",
        "bookings-and-check-in": "Your games",
        "strikes-and-disputes": "Fair play",
        "teams": "Squads",
        "tournaments": "Compete",
        "mini-tournaments": "Organise",
        "awards-and-player-card": "Rewards",
        "live-feed": "Community",
        "sharing": "Sharing",
        "referrals": "Invites",
        "notifications": "Alerts",
        "your-account": "Settings",
      },
      owners: {
        "getting-started": "Get started",
        "add-an-arena": "Arenas",
        "prices-and-hours": "Prices",
        "rules": "Rules",
        "bookings-and-calendar": "Bookings",
        "phone-bookings": "Walk-ins",
        "payments-and-payouts": "Payouts",
        "tournaments": "Events",
        "live-feed-and-reviews": "Community",
        "analytics": "Numbers",
        "verified-badge": "Trust",
        "phone-and-web": "Dashboard",
        "referrals": "Invites",
        "notifications": "Alerts",
        "your-account": "Settings",
      },
    } as Record<"players" | "owners", Record<string, string>>,
    groupInfo: {
      players: {
        slug: "players",
        title: "Players",
        label: "Player app",
        line: "Find, book, play and share.",
        url: links.helpPlayers,
        seo: { title: "Player help · ARENA", description: "Guides for players: find an arena, book a slot, pay, check in and share. Step by step." },
        screens: [sc("/phone/home", "Home")],
      },
      owners: {
        slug: "owners",
        title: "Arena owners",
        label: "Owner dashboard",
        line: "Run your arenas, bookings and payouts.",
        url: links.helpOwners,
        seo: { title: "Owner help · ARENA", description: "Guides for arena owners: list an arena, set prices, take bookings and get paid. Step by step." },
        screens: [sc("/phone/today", "Today"), sc("/m/", "Overview")],
      },
    },
    /** The words around a guide page. */
    guide: {
      stepsTitle: "Steps",
      tipsTitle: "Tips",
      relatedTitle: "Related guides",
      screenLabel: "On screen",
      backTo: (group: string) => `All ${group.toLowerCase()} guides`,
      stepOf: (i: number, n: number) => `Step ${i} of ${n}`,
      stepCount: (n: number) => (n === 1 ? "1 step" : `${n} steps`),
      guideCount: (n: number) => (n === 1 ? "1 guide" : `${n} guides`),
      next: "Next guide",
      previous: "Previous guide",
      stillStuck: { headline: "Still stuck", line: "Talk to a person.", button: "Talk to us", to: links.help },
      openApp: "Open it in the app",
      openScreen: "Open the screen",
      newTab: "Opens in a new tab",
      seoTitle: (title: string) => `${title} · Help · ARENA`,
      seoDescription: (summary: string) => `${summary}. Step by step.`,
    },
  },

  // ── The guides, by group. Steps are actions; each names the screen to show (route on /phone, /m or /s). ──
  guides: {
    players: [
      {
        slug: "getting-started",
        title: "Get started with ARENA",
        summary: "Sign up, set your area and see games near you",
        steps: [
          st("Open the app. Watch the walkthrough, or tap Skip", "/phone/walkthrough", "The four scenes: Find, Book, Play, Share"),
          st("Tap Sign up, or Continue as a guest to look around first", "/phone/walkthrough", "The Welcome: Sign up, Continue as a guest, I have an account"),
          st("Pick Continue with Google or Apple, a social button, or Continue with phone or email", "/phone/sign-up", "The chooser: Google, Apple, the social row, then phone or email"),
          st("Choose a password of at least 8 characters", "/phone/with-phone", "One field that switches between Phone and Email, and the password rule"),
          st("Type your name, then tap Continue", "/phone/your-name", "What's your name, with the name filled in from Google or Apple"),
          st("Tap Turn on location, or Choose my area instead", "/phone/location", "See games near you"),
          st("Pick your sports, how you play and when, or tap Skip for now", "/phone/preferences", "What do you play: sports, style and times"),
        ],
        tips: [
          "There are no codes. You sign in with a password, or with Google, Apple or your social account.",
          "A guest can browse every arena. You sign up when you book.",
        ],
        related: ["find-an-arena", "your-account"],
      },
      {
        slug: "find-an-arena",
        title: "Find an arena",
        summary: "Search the map or the list and see who's playing now",
        steps: [
          st("Tap Explore, then switch between Map and List", "/phone/explore", "The map with live pins, and the list beside it"),
          st("Tap a pin or a card to open the arena", "/phone/explore", "A pin's peek card with its status and price"),
          st("Tap Filters to narrow by Sport · Distance · Price · Amenities, then tap Show", "/phone/explore", "The Filters sheet with the Show button"),
          st("Sort by Nearest · Live now · Price · Rating", "/phone/explore", "The sort control on the list"),
          st("Read the arena page: photos, price per hour, what's here, where it is and reviews", "/phone/arena/arena_01", "An arena page, top to bottom"),
          st("Tap Save arena to keep it. Your saved arenas are in Profile", "/phone/saved", "Saved arenas, each with its live status"),
        ],
        tips: [
          "Green means people are playing now. Live now on Home shows those first.",
          "An arena marked Sponsored is a paid listing. It always says so.",
        ],
        related: ["book-a-slot", "live-feed"],
      },
      {
        slug: "book-a-slot",
        title: "Book a slot",
        summary: "Pick a time and pay with Paystack",
        steps: [
          st("Open an arena and tap See times", "/phone/arena/arena_01", "The arena page with See times at the bottom"),
          st("Pick a day, then 1 hour, 90 min or 2 hours", "/phone/arena/arena_01/times", "The day strip and the duration"),
          st("Tap a free hour, then tap Continue", "/phone/arena/arena_01/times", "One lane of Free, Taken and Live slots, and the bottom bar with the price"),
          st("Under Booking for, pick Just me or one of your teams", "/phone/checkout", "Checkout with the 10-minute hold countdown"),
          st("Check the total and the cancel policy. You see your refund before you pay", "/phone/checkout", "The price breakdown and What if I cancel?"),
          st("Tap Pay with Paystack", "/phone/checkout", "Pay with Paystack: card, bank transfer or USSD"),
          st("See You're booked, then tap Calendar to add it", "/phone/booked/booking_hoops", "The ticket with its booking code"),
        ],
        tips: [
          "The slot is held for you for 10 minutes while you pay. If the hold ends, tap Hold it again.",
          "Check-in opens 15 minutes before kick-off. Tap Check in when you arrive.",
        ],
        related: ["pay-and-refunds", "bookings-and-check-in", "teams"],
      },
      {
        slug: "pay-and-refunds",
        title: "Pay and refunds",
        summary: "Pay with Paystack and see your refund before you cancel",
        steps: [
          st("Read the slot price, service fee and total at checkout", "/phone/checkout", "The price breakdown"),
          st("Tap Pay with Paystack and choose card, bank transfer or USSD", "/phone/checkout", "Pay with Paystack"),
          st("To cancel, open the booking and tap Cancel booking", "/phone/booking/booking_hoops", "The ticket with Cancel booking"),
          st("Check You paid, Arena price back, Paystack fee and You'll get back", "/phone/booking/booking_hoops/cancel", "The refund in naira"),
          st("Pick a reason, then hold Hold to cancel", "/phone/booking/booking_hoops/cancel", "Why are you cancelling, and the hold button"),
          st("Look for your refund on your card in 1 to 3 working days", "/phone/booking/booking_cancelled", "A cancelled booking with its refund line"),
        ],
        tips: [
          "Each arena sets Flexible, Moderate or Strict. Flexible is a full refund up to 2 hours before. Moderate is a full refund up to 24 hours before, then 50%. Strict is 50% back up to 48 hours before, then nothing.",
          "If the arena cancels, you get every naira back. A payment that lands after someone else took the slot is refunded for you.",
        ],
        related: ["book-a-slot", "bookings-and-check-in", "strikes-and-disputes"],
      },
      {
        slug: "bookings-and-check-in",
        title: "Your bookings and check-in",
        summary: "Find your ticket, check in on arrival and review after",
        steps: [
          st("Tap Bookings, then Upcoming or Past", "/phone/bookings", "Your games, with Upcoming and Past"),
          st("Tap a booking to open its ticket and booking code", "/phone/booking/booking_hoops", "The ticket: date, time, arena, players, code, payment"),
          st("Tap Directions to find the arena", "/phone/booking/booking_hoops", "Directions on the ticket"),
          st("From 15 minutes before kick-off, tap Check in", "/phone/booking/booking_hoops/check-in", "The radar, Getting your location"),
          st("Stand within 200 m of the arena, then hold Hold to check in", "/phone/booking/booking_hoops/check-in", "The ring closing in, then You're here"),
          st("See You're live. The arena now shows Live", "/phone/booking/booking_hoops/check-in", "The live state"),
          st("After the game, tap Write a review", "/phone/review/booking_played", "How was the arena: stars, tags, comment"),
        ],
        tips: [
          "Check-in closes 15 minutes after kick-off. If you're there and it closed, ask the arena to confirm you.",
          "Weak signal? Step outside, or tap Call the arena.",
        ],
        related: ["strikes-and-disputes", "live-feed", "book-a-slot"],
      },
      {
        slug: "strikes-and-disputes",
        title: "Strikes and disputes",
        summary: "What a strike is, and how to dispute one",
        steps: [
          st("See your strikes on Home: 1 of 2 strikes, and when it clears", "/phone/home", "The strikes tile"),
          st("Open the strike from See strike, or from the booking", "/phone/strike/booking_noshow", "Strike 1 of 2 and what happened"),
          st("Tap Dispute this strike", "/phone/strike/booking_noshow", "The dispute form"),
          st("Pick a reason: I was there · The arena cancelled · Couldn't check in · Other", "/phone/strike/booking_noshow", "The reason chips"),
          st("Tell us what happened. Add a photo if you can", "/phone/strike/booking_noshow", "Tell us what happened, Add a photo"),
          st("Tap Send dispute. It shows Under review", "/phone/booking/booking_disputed", "A booking with Dispute under review"),
          st("Read the answer: Strike removed, or The strike stands", "/phone/booking/booking_strike_removed", "A removed strike"),
        ],
        tips: [
          "A strike drops off after 30 days.",
        ],
        related: ["bookings-and-check-in", "pay-and-refunds"],
      },
      {
        slug: "teams",
        title: "Teams",
        summary: "Book for your team and bring them along",
        steps: [
          st("Tap Menu, then Your teams, to see your teams and their players", "/phone/profile", "Your teams, with a player count on each"),
          st("At checkout, tap your team under Booking for", "/phone/checkout", "The Booking for chips: Just me and your teams"),
          st("Pay as the booker. The team's name goes on the ticket", "/phone/booked/booking_team", "A team ticket with its Team row"),
          st("Tap Share and send the slot to your team on WhatsApp", "/phone/booked/booking_team", "The share sheet with the designed booking card"),
          st("To play a tournament as a team, add the team name and a captain when you join", "/phone/tournaments/t_1", "Join: team name and captain"),
        ],
        tips: [
          "The person who books pays and checks in.",
          "The arena sees the team's name too, so they know who's coming.",
        ],
        related: ["book-a-slot", "tournaments", "sharing"],
      },
      {
        slug: "tournaments",
        title: "Tournaments",
        summary: "Join a tournament and follow every game",
        steps: [
          st("Tap Tournaments and browse Open to join · Happening now · Finished", "/phone/tournaments", "The three sections with spots left"),
          st("Tap a tournament to see its format, dates, fee, prize, arena and rules", "/phone/tournaments/t_1", "A tournament page"),
          st("Tap Join with the fee, then add your team name and captain", "/phone/tournaments/t_1", "The join form"),
          st("Pay with Paystack. You see You're in", "/phone/tournaments/t_1", "You're in as your team"),
          st("Follow Fixtures · Bracket · Standings · Results · Stats", "/phone/tournaments/t_1/stats", "The tabs, with your team stepped up"),
          st("Find the ones you joined under Your tournaments", "/phone/tournaments/mine", "Your tournaments, each with its next fixture"),
        ],
        tips: [
          "It's full? Tap Tell me if a spot opens.",
          "If the organiser cancels, you get a full refund.",
        ],
        related: ["mini-tournaments", "awards-and-player-card", "sharing"],
      },
      {
        slug: "mini-tournaments",
        title: "Start a mini tournament",
        summary: "Run a league or knockout for the office, friends or a school",
        steps: [
          st("On Tournaments, tap Start one", "/phone/tournaments", "The Start one pill beside the Tournaments headline"),
          st("Pick who's playing and name it: Workplace · Friends · School · College · Other", "/phone/tournaments/new", "Step 1: Who's playing"),
          st("Choose the sport, League or Knockout, and 3 to 16 teams", "/phone/tournaments/new", "Step 2: Pick the game, with the shape of the fixtures"),
          st("Pick an arena, or Decide later, then the first game and kick-off", "/phone/tournaments/new", "Step 3: Where and when"),
          st("Choose Invite only or Open to players nearby, and Free or Per team. Tap Create tournament", "/phone/tournaments/new", "Step 4: Who can join"),
          st("Tap Copy link or Share on WhatsApp, then Add teams", "/phone/tournaments/new", "The created state: INVITE YOUR PEOPLE"),
          st("With 3 teams or more, tap Start tournament. Tap Enter score after each game", "/phone/tournaments/<your tournament>", "The organiser's view: Teams, Next up, Enter score"),
        ],
        tips: [
          "Fixtures are made when you start. No new teams can join after that.",
          "Changed your mind? Tap Cancel tournament and every team gets its fee back.",
        ],
        related: ["tournaments", "sharing", "awards-and-player-card"],
      },
      {
        slug: "awards-and-player-card",
        title: "Awards and your player card",
        summary: "Earn points, collect badges and share your player card",
        steps: [
          st("Play, check in on time and review arenas to earn points", "/phone/home", "Your player score and level"),
          st("Watch This week: Games · Hours · Friends, and your streak", "/phone/home", "The week's three rings and the streak"),
          st("Open the trophy cabinet to see your badges and accolades", "/phone/trophies", "Earned and locked badges, and the monthly challenge"),
          st("Tap a badge to see how to earn it", "/phone/trophies", "A badge sheet: how, progress, points"),
          st("Open your player card, and tap it to flip", "/phone/player-card", "The front and the back of the card"),
          st("Tap Share card to send it", "/phone/player-card", "Share card"),
        ],
        tips: [
          "Your score only goes up. Strikes never take points away.",
          "Your rating is your last 90 days: games, time keeping and results.",
        ],
        related: ["sharing", "tournaments"],
      },
      {
        slug: "live-feed",
        title: "Post, review and the Live feed",
        summary: "Post from the pitch and review after you play",
        steps: [
          st("Tap Live, then Near me · Following · Arena", "/phone/live", "The feed with its three filters"),
          st("Tap a video to play it, and tap the heart to like", "/phone/live", "A post with Tap to play and the like count"),
          st("Tap New post, then Camera or Gallery", "/phone/post/new", "New post: capture or pick"),
          st("Add a caption and tag the arena", "/phone/post/new", "Caption and the Arena tag"),
          st("Choose Share to, then tap Post", "/phone/post/new", "Feed, WhatsApp and Instagram, then We're checking your post"),
          st("After you play, tap Write a review: stars, tags and a comment", "/phone/review/booking_played", "How was the arena"),
        ],
        tips: [
          "Posts are checked first, so yours may take a moment. Tap Report on any post that shouldn't be there.",
          "You can review an arena once you've played there.",
        ],
        related: ["sharing", "bookings-and-check-in"],
      },
      {
        slug: "sharing",
        title: "Share from ARENA",
        summary: "Send arenas, games and awards as designed cards",
        steps: [
          st("Tap Share on an arena, a booking, a team, a tournament, a result or a badge", "/phone/booked/booking_hoops", "Share on the ticket"),
          st("Tap Share, Copy link or Save image", "/phone/booked/booking_hoops", "The share sheet with the card preview"),
          st("Pick WhatsApp or any app", "/phone/booked/booking_hoops", "Shared with its card"),
          st("Your friend opens the link and sees the same card, with Open in ARENA", "/s/arena/arena_01", "The public page behind a shared link"),
        ],
        tips: [
          "Everything leaves ARENA as its designed card, never a bare link.",
          "Invites, your player card and payment links share the same way.",
        ],
        related: ["referrals", "awards-and-player-card"],
      },
      {
        slug: "referrals",
        title: "Refer a friend",
        summary: "Share your code. You both get ₦1,000",
        steps: [
          st("Tap Menu, then Invite", "/phone/invite", "Your code and the invite card"),
          st("Tap Share your invite", "/phone/invite", "Share your invite"),
          st("Your friend signs up with your code and gets ₦1,000 off their first game", "/phone/invite", "Your invites: Waiting · Joined · Played"),
          st("Get ₦1,000 credit when they play it. It comes off your next booking", "/phone/invite", "Invited · Played · Earned"),
          st("Got a friend's code? Tap Got a code?, type it and tap Apply", "/phone/invite", "The Got a code? sheet"),
        ],
        tips: [
          "One code per new player.",
          "Waiting, Joined, Played: check where each invite is.",
        ],
        related: ["sharing", "your-account"],
      },
      {
        slug: "notifications",
        title: "Notifications",
        summary: "See your alerts and choose which ones you get",
        steps: [
          st("Tap the bell on Home", "/phone/notifications", "Notifications, grouped Today and Earlier"),
          st("Tap an alert to act: Check in · View refund · See strike · See fixture · Book", "/phone/notifications", "An alert with its action"),
          st("Swipe an alert to clear it", "/phone/notifications", "Swipe to Clear"),
          st("Tap the settings icon to open Notification settings", "/phone/profile", "The alert switches in Profile"),
          st("Switch Bookings · Check-in reminders · Live near you · Tournaments · Offers on or off", "/phone/profile", "The five switches"),
        ],
        tips: [
          "Offers stay off until you switch them on.",
          "One alert per event. Nothing from 10 pm to 7 am, unless your game is within the hour.",
        ],
        related: ["your-account", "bookings-and-check-in"],
      },
      {
        slug: "your-account",
        title: "Your account",
        summary: "Your details, your game and how you log in",
        steps: [
          st("Tap Menu, then View profile", "/phone/menu", "The Menu with your avatar and View profile"),
          st("Tap Your details to see your name, phone and area", "/phone/profile", "Your details"),
          st("Tap Your game to change your sports, how you play and when", "/phone/preferences", "Your game"),
          st("Switch Data saver on for smaller photos and no video until you tap", "/phone/profile", "Appearance and Data saver"),
          st("Open Payment history, Reviews written or Saved arenas", "/phone/saved", "Saved arenas"),
          st("Tap Help & support to Chat on WhatsApp or Email us", "/phone/profile", "Help & support"),
          st("Tap Log out when you're done", "/phone/profile", "Log out at the foot of Profile"),
        ],
        tips: [
          "Forgot your password? Tap Forgot password? and we text or email you a link. There are no codes.",
          "To change your number, message support.",
        ],
        related: ["getting-started", "notifications"],
      },
    ] satisfies readonly Guide[],
    owners: [
      {
        slug: "getting-started",
        title: "Get started and verify with your NIN",
        summary: "Create your owner account and verify with your NIN",
        steps: [
          st("In the player app, tap Own a pitch? List it on ARENA, then tap Start", "/phone/become-a-merchant", "Fill your arenas: three benefits and What you need"),
          st("Create your account with Google, Apple, a social account, or a phone number or email and a password", "/m/start", "Step 1: Account, the same chooser as players"),
          st("Add your business: name, type, phone, email and address", "/phone/merchant-signup", "Your business"),
          st("Type your 11-digit NIN. It's checked with NIMC on the spot", "/phone/merchant-signup", "Your NIN: Checking with NIMC, then Matched"),
          st("Take a photo of your ID: fill the frame, good light, no glare", "/phone/merchant-signup", "Your ID photo, with the tips and Take photo"),
          st("Check your details, then tap Finish", "/phone/merchant-signup", "Check your details, with the NIN masked"),
          st("See You're verified, then tap Add your first arena", "/m/start", "Done: You're verified, Add your first arena"),
        ],
        tips: [
          "Don't know your NIN? Dial *346# to get it. No match? Check the digits, or use the NIN of the person named on the business.",
          "Not ready? Tap Save and finish later, and pick up where you left off.",
        ],
        related: ["add-an-arena", "verified-badge", "phone-and-web"],
      },
      {
        slug: "add-an-arena",
        title: "Add an arena",
        summary: "Six steps from name to published",
        steps: [
          st("Tap More, then Your arenas, then Add arena", "/phone/my-arenas", "Your arenas, with Active and Hidden"),
          st("Name it, like Pitch A. Pick the sport, surface and indoor or outdoor", "/phone/add-arena", "Step 1: The basics"),
          st("Add the street address and area. Drag the pin to the entrance", "/phone/add-arena", "Step 2: Where it is, with the 200 m check-in ring"),
          st("Add photos. The first one is the cover", "/phone/add-arena", "Step 3: Photos"),
          st("Set your opening hours and your price per hour", "/phone/add-arena", "Step 4: Hours and price"),
          st("Read what players pay and what you get, then choose your cancel policy", "/phone/add-arena", "Step 5: Rules, with a worked naira example"),
          st("Check it, then tap Publish arena", "/phone/add-arena", "Step 6: Check and publish, then Players can find and book it now"),
        ],
        tips: [
          "Three pitches? Add three arenas. They can share a venue name and an address.",
          "Nothing waits for review: it's live as soon as you publish. Tap Save and finish later to keep a draft.",
        ],
        related: ["prices-and-hours", "rules", "bookings-and-calendar"],
      },
      {
        slug: "prices-and-hours",
        title: "Prices and hours",
        summary: "Set your price, your hours and the days you're closed",
        steps: [
          st("Open Arenas and tap Pricing & hours", "/m/arenas", "Arenas: Table or Cards, with Pricing & hours"),
          st("Set your Weekdays and Weekends price per hour", "/m/arenas/arena_01", "Pricing & hours: Players see from ₦ per hour"),
          st("Set when you open and close, and the Gap between bookings", "/m/arenas/arena_01", "Open hours and the buffer"),
          st("Open Availability and drag on the week grid to add open hours", "/m/availability", "The week grid: Open, Blocked, One-off, Buffer"),
          st("Add One-off changes or Blackout dates for days you're closed", "/m/availability", "One-off changes and Blackout dates"),
          st("Tap Publish changes. Players see it within 2 minutes", "/m/availability", "Changes not published, and Publish changes"),
        ],
        tips: [
          "Taking bookings off hides the arena from search and stops new bookings. The ones you already have stay.",
          "Use Copy week to… or Apply to all arenas to set every pitch at once.",
        ],
        related: ["rules", "add-an-arena"],
      },
      {
        slug: "rules",
        title: "Payment and cancellation rules",
        summary: "Choose how refunds work",
        steps: [
          st("Open Policies and pick the arena", "/m/policies", "Policies, with the arena picker"),
          st("Under If a player cancels, pick Flexible, Moderate or Strict", "/m/policies", "The three cancellation presets"),
          st("Read the worked example in naira", "/m/policies", "A booking cancelled 3 hours before, with what comes back"),
          st("Tap Save policies", "/m/policies", "Policies saved. New bookings follow them"),
          st("Check the Changes log to see who changed what", "/m/policies", "The change log"),
        ],
        tips: [
          "Changes apply to new bookings only.",
          "Every player pays online when they book, so you never chase cash, and a no-show still pays.",
        ],
        related: ["prices-and-hours", "payments-and-payouts", "bookings-and-calendar"],
      },
      {
        slug: "bookings-and-calendar",
        title: "Bookings and the calendar",
        summary: "See every arena by the hour and handle what needs you",
        steps: [
          st("Open Today to see each arena as a lane, with a line for now", "/phone/today", "Today: the lanes and the now line"),
          st("Check Needs you for late players", "/phone/today", "Needs you: Release Pitch A?"),
          st("Tap They're here, or hold Release the arena when nobody checks in", "/phone/merchant-booking/ob_07", "A late booking with Confirm arrival and Hold to release the arena"),
          st("On a laptop, open Bookings and switch between Day and Week", "/m/bookings", "The day lanes and the week view"),
          st("Tap a booking to see the player, payment, You get and ARENA's fee", "/m/bookings", "The booking drawer with its timeline"),
          st("To cancel, tap Cancel booking. The player gets a full refund", "/m/bookings", "Cancel this booking?"),
        ],
        tips: [
          "If you cancel, you pay the Paystack fee, and repeated cancellations lower your arena's search ranking.",
          "Tap Block player to stop someone booking your arenas. Undo it under Blocked players.",
        ],
        related: ["phone-bookings", "rules", "payments-and-payouts"],
      },
      {
        slug: "phone-bookings",
        title: "Phone bookings and walk-ins",
        summary: "Log calls and walk-ins, and send a payment link",
        steps: [
          st("On Today, tap Add, then Add a booking", "/phone/add-booking", "Add a booking: For phone bookings and regulars"),
          st("Pick the arena and the hour. Add the player's name and phone", "/phone/add-booking", "Arena, Who's playing, Phone"),
          st("Check the price, then tap Save booking", "/phone/add-booking", "Booking saved"),
          st("To get paid by link, tap Send payment link", "/phone/payment-link", "Your WhatsApp message, previewed"),
          st("Tap Share on WhatsApp, or Copy link", "/phone/payment-link", "Share on WhatsApp, Copy link, Other apps"),
          st("Watch it go from Link sent · Awaiting payment to Paid", "/phone/merchant-booking/ob_11", "The timeline: Payment link sent, Paid by link"),
          st("For a walk-in right now, tap Mark in use, pick the arena and how long", "/phone/today", "Mark in use: Which arena, For how long"),
        ],
        tips: [
          "A booking blocks the hour for online players straight away.",
          "Got a sheet of past phone bookings? On the web, open Settings, then CSV upload, and importing blocks the slots.",
        ],
        related: ["bookings-and-calendar", "payments-and-payouts"],
      },
      {
        slug: "payments-and-payouts",
        title: "Payments, earnings and payouts",
        summary: "Track every naira, from booking to your bank",
        steps: [
          st("Open Earnings to see This week · Held · Next payout · Paid out", "/phone/earnings", "Earnings, with the 7-day chart"),
          st("Check each transaction: what you get, and the fee", "/phone/earnings", "Transactions: to you, fee"),
          st("On a laptop, open Payouts", "/m/payouts", "Held · Next payout · Paid this month"),
          st("Under Payout account, add your bank, account number and name. Tap Save account", "/m/payouts", "Payout account"),
          st("Open a payout to see its breakdown", "/m/payouts", "Bookings, ARENA's fee, Paystack fees, Refunds"),
          st("Tap Download statement", "/m/payouts", "Download statement"),
        ],
        tips: [
          "ARENA holds each payment until the game is played, then pays you the next day. Payouts land every day.",
          "Every booking is paid online, so each payout matches your bookings.",
        ],
        related: ["rules", "bookings-and-calendar", "analytics"],
      },
      {
        slug: "tournaments",
        title: "Tournaments",
        summary: "Create a tournament, publish it and run it",
        steps: [
          st("Open Tournaments and tap Create tournament", "/m/tournaments", "Tournaments: Current and Past"),
          st("Name it, pick the arena and the dates", "/m/tournaments/new", "Step 1: Basics"),
          st("Choose Knockout, League or Groups, then knockout. Set the teams and the rules", "/m/tournaments/new", "Step 2: Format, with the rules box"),
          st("Set the entry fee per team and an optional prize", "/m/tournaments/new", "Step 3: Fee and prize, with what you get a team"),
          st("Check it, then tap Publish tournament", "/m/tournaments/new", "IT'S LIVE: Teams can sign up and pay now"),
          st("Tap Share, then manage Teams · Fixtures and results · Bracket · Announcements", "/m/tournaments/<id>", "The manage tabs"),
        ],
        tips: [
          "Teams can sign up and pay as soon as you publish. Nothing waits for review.",
          "If you cancel, every team gets a full refund. Tap Save draft to keep your place.",
        ],
        related: ["add-an-arena", "live-feed-and-reviews"],
      },
      {
        slug: "live-feed-and-reviews",
        title: "The live feed and reviews",
        summary: "Highlight the best posts and reply to reviews",
        steps: [
          st("Open Live feed to see posts tagged at your arenas", "/m/feed", "Live feed: Posts, by arena"),
          st("Tap Highlight to show a post first on your arena page", "/m/feed", "Highlighted: Shown first on your arena page"),
          st("Tap Report post if one shouldn't be there, and pick a reason", "/m/feed", "Report this post"),
          st("Open Reviews to see ratings for each arena", "/m/reviews", "Ratings and the review list"),
          st("Filter by Needs reply, then tap Reply", "/m/reviews", "Needs reply and the reply box"),
        ],
        tips: [
          "A reported post stays up while ARENA looks, and its highlight comes off.",
          "Mentioned most shows what players keep saying, like Good lighting.",
        ],
        related: ["analytics", "verified-badge"],
      },
      {
        slug: "analytics",
        title: "Your numbers",
        summary: "Read fill rate, revenue and no-shows",
        steps: [
          st("Open Analytics and pick 7, 30 or 90 days", "/m/analytics", "The period switch"),
          st("Read Fill rate by hour to find your busiest and quietest hours", "/m/analytics", "The fill-rate grid and Busiest"),
          st("Check Revenue against the period before", "/m/analytics", "Revenue by day"),
          st("Check No-shows and the last 12 weeks", "/m/analytics", "No-shows trend"),
          st("See where your bookings come from", "/m/analytics", "Online, by phone, walk-in, payment link"),
          st("Tap Export CSV to take the numbers with you", "/m/analytics", "Export CSV"),
        ],
        tips: [
          "A stricter refund policy cuts no-shows. Try it under Policies.",
          "Switch to Table if you'd rather read numbers than charts.",
        ],
        related: ["rules", "payments-and-payouts"],
      },
      {
        slug: "verified-badge",
        title: "The Verified badge",
        summary: "Put the Verified label on your arenas and tournaments",
        steps: [
          st("Open Verified badge", "/m/badge", "GET VERIFIED, with what you get"),
          st("Read what you get: the Verified label on every arena and tournament", "/m/badge", "What you get"),
          st("Tap Get verified and enter your NIN", "/m/badge", "Checkout: your NIN, 11 digits"),
          st("Pay with Paystack", "/m/badge", "Pay and You're verified from today"),
          st("Check VERIFIED TILL and the days left", "/m/badge", "The active state"),
          st("Tap Renew with Paystack, or switch on Renew automatically", "/m/badge", "Renew automatically"),
        ],
        tips: [
          "The badge lasts 12 months from the day you start. If it lapses, the label comes off your arenas until you renew.",
          "Overview tells you before it runs out.",
        ],
        related: ["getting-started", "live-feed-and-reviews"],
      },
      {
        slug: "phone-and-web",
        title: "The phone and the web dashboard",
        summary: "One account, and what each screen is best for",
        steps: [
          st("In the player app, tap Menu, then Switch to owner mode", "/phone/menu", "The Menu with Switch to owner mode"),
          st("Use Today · Earnings · Alerts · More on your phone", "/phone/today", "Owner mode: the Dugout tabs"),
          st("In More, tap Web dashboard", "/phone/more", "More: Web dashboard, Verified badge, Refer an owner"),
          st("On a laptop, log in with the same phone or email and password", "/m/start", "Log in: Use the way you signed up"),
          st("Use Run the pitch · Grow · Account in the side menu", "/m/", "The dashboard's side menu"),
          st("Press ⌘K to search bookings, players and arenas", "/m/", "The search box"),
          st("Tap Switch to player mode in More to go back", "/phone/more", "Switch to player mode"),
        ],
        tips: [
          "Your phone is for the day: who's next, check-ins and walk-ins. Your laptop is for setup, availability, payouts and numbers.",
          "Both show the same bookings, live.",
        ],
        related: ["getting-started", "bookings-and-calendar"],
      },
      {
        slug: "referrals",
        title: "Refer an owner",
        summary: "Bring another arena and get a free month",
        steps: [
          st("In More, tap Refer an owner", "/phone/referrals", "Referrals: your code"),
          st("Tap Share your invite and send it to another arena owner", "/phone/referrals", "Share your invite"),
          st("They sign up with your code and pay no ARENA fee for their first month", "/m/referrals", "Their invite card"),
          st("Track them: Signed up · Live · First booking", "/m/referrals", "The referred owners list"),
          st("Get a free month when their first booking lands", "/m/referrals", "Your free month"),
          st("Got a code? Tap Got a code? and enter it", "/m/referrals", "Got a code?"),
        ],
        tips: [
          "One code per new owner.",
          "A code is your business's first word in capitals, then three digits.",
        ],
        related: ["getting-started", "phone-and-web"],
      },
      {
        slug: "notifications",
        title: "Notifications",
        summary: "Know who booked, who's late and who paid",
        steps: [
          st("Tap the Alerts tab", "/phone/alerts", "Alerts: new bookings, cancellations, links paid"),
          st("Tap an alert to open the booking", "/phone/merchant-booking/ob_07", "The booking behind the alert"),
          st("On a late player, tap Release or They're here", "/phone/alerts", "Release Pitch A? with its two buttons"),
          st("On a cancellation, check the exact refund", "/phone/alerts", "A cancellation: the hour is free again"),
          st("On the web, tap the bell", "/m/", "The notifications bell"),
        ],
        tips: [
          "You get an alert for a new booking, a cancellation, a late player, a payment link paid, a tournament sign-up, a review and a payout.",
          "One alert per event. Nothing from 10 pm to 7 am, unless a game starts within the hour.",
        ],
        related: ["bookings-and-calendar", "payments-and-payouts"],
      },
      {
        slug: "your-account",
        title: "Your account",
        summary: "Your business, contacts and how you log in",
        steps: [
          st("On a laptop, open Settings", "/m/settings", "Settings: Business, Contacts, Logging in"),
          st("Under Business, update the name and address, then tap Save changes", "/m/settings", "Business"),
          st("Under Contacts, tap Add contact for the people ARENA calls: Owner · Manager · Pitch staff", "/m/settings", "Contacts"),
          st("Under Logging in, change your password, or tap Log out all others", "/m/settings", "Logging in: devices signed in"),
          st("Under Email players, write to past players who said yes to emails", "/m/settings", "Email players: one email a week"),
          st("Tap Chat with ARENA when you need us", "/m/settings", "Chat with ARENA"),
        ],
        tips: [
          "Forgot your password? We text or email you a link. There are no codes.",
          "Switch to player mode any time. Your player account stays as you left it.",
        ],
        related: ["phone-and-web", "getting-started"],
      },
    ] satisfies readonly Guide[],
  },

  /** The unique screens a guide shows, in step order. */
  guideScreens: (guide: Guide): Screen[] => {
    const seen = new Set<string>();
    return guide.steps.flatMap((s) => (seen.has(s.route) ? [] : (seen.add(s.route), [{ route: s.route, shows: s.shows }])));
  },
};

export type Site = typeof site;
