// Every user-facing line (docs/07, brand book §7). Voice: a friend who runs the pitch. Short, direct, warm; say what
// happened and what to do next; never blame the player. Values come in already formatted by @arena/format ("7 pm", "₦12,500").
import type { Amenity, ApiErrorCode, BookingSource, BookingStatus, CancellationPreset, Sport } from "@arena/api";

/** "1 slot left" · "3 slots left". English needs only one and other; other locales get ICU rules later. */
export const plural = (n: number, one: string, other: string) => `${n} ${n === 1 ? one : other}`;

export const en = {
  // Brand book ed. 2 (pp 3-5, 45, 69): the line, the purpose, the poster footer and the end card.
  brand: {
    name: "ARENA",
    line: "The home of local sport",
    purpose: "Get more people playing",
    footer: "Find, book and play near you",
    endCard: "Find a game near you",
    launching: "Launching in Lagos",
    getApp: "Get the app",
  },

  // The four things ARENA does (brand book p 5). The walkthrough scenes and the launch film follow them.
  pillars: {
    find: { title: "Find", line: "Every court near you on one map, with the live ones lit" },
    book: { title: "Book", line: "A slot in two taps, at a price you see before you pay" },
    play: { title: "Play", line: "Turn up and play, from 5-a-side to a full tournament" },
    share: { title: "Share", line: "Post the score, then bring the whole team next time" },
  },

  // Push and in-app notifications (brand book p 40). Each one carries the app icon and the same status badge as the app.
  notify: {
    liveNow: { status: "live" as const, title: "Live now", body: (n: number, sport: string, arena: string, away: string) => `${n} people are playing ${sport} at ${arena}, ${away} away` },
    booked: { status: "booked" as const, title: "Booked", body: (when: string, arena: string) => `${when}, ${arena}. See you there` },
    fullTonight: { status: "full" as const, title: "Full tonight", body: (arena: string, alt: string, at: string, away: string) => `${arena} is fully booked. ${alt} has a slot at ${at}, ${away} away` },
    slotOpened: { status: "available" as const, title: "A slot opened up", body: (arena: string, at: string, format: string) => `${arena}, ${at}, ${format}. Tap to book it` },
    closedToday: { status: "closed" as const, title: "Closed today", body: (arena: string, till: string) => `${arena} is closed till ${till}` },
  },

  // The tab bar is icon only; these are its accessible names.
  tabs: { home: "Home", explore: "Explore", bookings: "Bookings", live: "Live" },

  home: {
    title: "Game on near you",
    nextGame: "Your next game",
    nearYou: "Near you",
    menu: "Menu",
  },

  menu: {
    profile: "View profile",
    quick: { book: "Book", join: "Join a game", checkIn: "Check in", invite: "Invite" },
    teams: "Your teams",
    favourites: "Favourite arenas",
    payments: "Payments",
    paymentsValue: "Paystack",
    darkMode: "Dark mode",
    notifications: "Notifications",
    help: "Help",
    listArena: "List your arena",
    listArenaValue: "For owners",
    close: "Close",
  },

  sport: {
    football5: "5-a-side",
    basketball: "Basketball",
    tennis: "Tennis",
    volleyball: "Volleyball",
    padel: "Padel",
    track: "Track",
    swimming: "Swimming",
  } satisfies Record<Sport, string>,

  amenity: {
    floodlights: "Floodlights",
    changing_rooms: "Changing rooms",
    parking: "Parking",
    showers: "Showers",
    water: "Drinking water",
    seating: "Seating",
    tuck_shop: "Tuck shop",
    cctv: "CCTV",
    accessible: "Step-free access",
  } satisfies Record<Amenity, string>,

  // A status is always a symbol and a label, never colour alone.
  status: {
    live: (playing?: number) => (playing ? `Live · ${playing} playing` : "Live"),
    available: "Available",
    slotsLeft: (n: number) => `${plural(n, "slot", "slots")} left today`,
    booked: "Booked",
    full: "Full today",
    ask: "Ask the venue",
    closed: "Closed today",
    opens: (when: string) => `Opens ${when}`,
    liveUntil: (arena: string, until: string) => `${arena} is live until ${until}`,
  },

  arena: {
    perHour: "/hr",
    from: (price: string) => `From ${price}`,
    away: (distance: string) => `${distance} away`,
    indoor: "Indoor",
    outdoor: "Outdoor",
    verified: "Verified venue",
    alsoHere: "Also here",
    rating: (avg: string, count: number) => `${avg} · ${plural(count, "review", "reviews")}`,
    noPhotos: "No photos yet",
    nextFree: (at: string) => `Next free ${at}`,
    noneFreeToday: "Nothing free today",
    save: "Save arena",
    saved: "Saved",
    cluster: (n: number, live: number) => (live ? `${n} · ${live} live` : `${n}`),
    clusterLabel: (n: number, live: number) => `${plural(n, "arena", "arenas")} here${live ? `, ${live} live now` : ""}`,
    open: (from: string, till: string) => `Open ${from} to ${till}`,
  },

  policyName: { flexible: "Flexible", moderate: "Moderate", strict: "Strict" } satisfies Record<CancellationPreset, string>,

  policy: {
    flexible: "Full refund up to 2 hours before",
    moderate: "Full refund up to 24 hours before, then 50%",
    strict: "50% back up to 48 hours before, no refund after",
    prepay: "Pay online before you play",
    payAtVenue: "Pay at the venue",
  } satisfies Record<CancellationPreset | "prepay" | "payAtVenue", string>,

  book: {
    pickDay: "Pick a day",
    pickTime: "Pick a time",
    discount: "Discount",
    oneHour: "1 hour",
    players: (n: number) => plural(n, "player", "players"),
    total: "Total",
    slot: "Slot",
    serviceFee: "Service fee",
    pay: (amount: string) => `Pay ${amount}`,
    bookPayAtVenue: "Book, pay at the venue",
    // Owner, 19 Dec 2026: "you can book a slot both as an individual and as a team".
    bookingFor: "Booking for",
    justMe: "Just me",
    forTeam: (team: string) => `For ${team}`,
    free: "Free",
    taken: "Taken",
    booked: "Booked",
    book: "Book",
    now: "Now",
    duration: "Duration",
    durations: { 60: "1 hour", 90: "90 min", 120: "2 hours" } as Record<number, string>,
    today: "Today",
  },

  bookingStatus: {
    held: "Held",
    released: "Released",
    confirmed: "Booked",
    live: "Live now",
    completed: "Played",
    cancelled: "Cancelled",
    no_show: "No-show",
    disputed: "Under review",
  } satisfies Record<BookingStatus, string>,

  ticket: {
    date: "Date",
    players: "Players",
    code: "Code",
    payment: "Payment",
    paid: "Paid",
    payAtVenue: "Pay at the venue",
    checkIn: "Check in",
    checkInOpen: "Check-in is open",
    dispute: "Dispute",
    team: "Team",
    to: (end: string) => `to ${end}`,
  },

  hold: {
    held: "Held for you",
    lastMinute: "Less than a minute left",
    ended: (arena: string, at: string) => `Your hold ended. ${arena} at ${at} is still free.`,
    endedTaken: "Your hold ended and someone else booked the slot. Pick another time.",
    again: "Hold it again",
  },

  payment: {
    confirming: "Confirming with Paystack…",
    failed: "Payment didn't go through. You haven't been charged.",
    lateRefund: (amount: string) =>
      `Your payment came through after the slot was taken. We're refunding ${amount} to your card. It usually takes 1 to 3 working days.`,
    booked: "Your slot is locked in",
    code: "Booking code",
  },

  checkIn: {
    opensAt: (at: string) => `Check-in opens at ${at}`,
    hold: "Hold to check in",
    live: (arena: string) => `You're live on ${arena}`,
    closedAt: (at: string) => `Check-in closed at ${at}. If you're here, ask the venue to confirm your arrival.`,
    tooFar: (distance: string) => `You're ${distance} away. Move closer and try again.`,
  },

  cancel: {
    action: "Cancel booking",
    youGetBack: (amount: string) => `You'll get back ${amount}`,
    feeKept: (amount: string) => `Paystack keeps ${amount}`,
    nothingBack: "This booking can't be refunded now",
    ownerCancelled: "The venue cancelled. You'll get back every naira.",
    done: "Booking cancelled",
  },

  strikes: {
    count: (n: 1 | 2) => `Strike ${n} of 2`,
    rule: "Two strikes in 30 days means paying online for every booking for 60 days.",
    prepayUntil: (date: string) => `Until ${date}, you'll need to pay online for every booking.`,
    dispute: "Dispute this strike",
    underReview: "Under review",
    removed: "Strike removed",
  },

  tournament: {
    spotsLeft: (left: number, total: number) => `${left} of ${total} spots left`,
    status: { open: "Registration open", few: "Few spots", full: "Full", ongoing: "Ongoing", finished: "Finished" },
    standings: { pos: "Pos", team: "Team", p: "P", w: "W", d: "D", l: "L", gd: "GD", pts: "Pts" },
    you: "Your team",
  },

  feed: {
    like: "Like",
    liked: "Liked",
    share: "Share",
    play: "Play video",
    likes: (n: number) => plural(n, "like", "likes"),
  },

  mode: {
    label: "Mode",
    player: "Player",
    merchant: "Merchant",
    pill: (arena: string) => `Merchant · ${arena}`,
    switchArena: "Switch arena",
  },

  source: { online: "Online", offline: "Offline", walk_in: "Walk-in", payment_link: "Payment link" } satisfies Record<BookingSource, string>,

  table: { selectAll: "Select all", selectRow: (name: string) => `Select ${name}`, selected: (n: number) => `${n} selected`, sortBy: (col: string) => `Sort by ${col}` },

  owner: {
    releaseTitle: (arena: string) => `Release ${arena}?`,
    releaseBody: (at: string) => `Nobody has checked in for the ${at} booking.`,
    release: "Release",
    theyreHere: "They're here",
    markedPaid: "Marked as paid",
    undo: "Undo",
    markInUse: "Mark in use",
  },

  empty: {
    bookings: "No games yet. Find an arena near you.",
    bookingsAction: "Find an arena",
    caughtUp: "You're all caught up.",
    tournaments: "No tournaments near you yet. We'll tell you when one opens.",
    search: (q: string) => `Nothing matches "${q}". Try another area or sport.`,
  },

  offline: {
    banner: (at: string) => `You're offline. Showing what we saved at ${at}.`,
    pay: "Reconnect to pay.",
  },

  permission: {
    location: "Location helps us show arenas near you and check you in when you arrive.",
    locationAction: "Turn on location",
    camera: "Let ARENA use your camera to post from the pitch.",
    notNow: "Not now",
  },

  auth: {
    phoneTitle: "Your phone number",
    phoneHint: "We'll text you a 6-digit code.",
    sendCode: "Send code",
    codeTitle: "Enter the code",
    codeSent: (phone: string) => `Sent to ${phone}`,
    resend: "Send a new code",
    resendIn: (s: number) => `New code in ${s} s`,
  },

  actions: {
    retry: "Try again",
    back: "Back",
    done: "Done",
    share: "Share",
    directions: "Directions",
    seeAll: "See all",
  },

  errors: {
    offline: "You're offline. Reconnect and try again.",
    server_error: "Something went wrong on our side. Try again in a moment.",
    timeout: "That took too long. Check your connection and try again.",
    not_found: "We can't find that any more.",
    otp_wrong: "That code doesn't match. Check the text and try again.",
    slot_taken: "Someone just booked that slot. Pick another time.",
    hold_expired: "Your hold ended. The slot may still be free.",
    payment_failed: "Payment didn't go through. You haven't been charged.",
    prepay_required: "You'll need to pay online for this booking.",
    blocked_by_arena: "This venue isn't taking bookings from you right now.",
    checkin_too_early: "Check-in isn't open yet.",
    checkin_far: "You're too far from the arena. Move closer and try again.",
    checkin_closed: "Check-in has closed. If you're here, ask the venue to confirm your arrival.",
    location_denied: "Turn on location to check in.",
    invalid_response: "Something went wrong on our side. Try again in a moment.",
  } satisfies Record<ApiErrorCode, string>,

  // P00 splash and P01 walkthrough (docs/06b, Phase 3, 19 Dec 2026): four scenes, Find · Book · Play · Share, whose lines
  // are `pillars`, then Welcome. Headlines in capitals, six words at most, no full stop (the display style sets the case).
  walkthrough: {
    headline: {
      find: "Find a game near you",
      book: "Book it in seconds",
      play: "Check in and it's on",
      share: "Post the score",
    },
    // The brand line, set in three lines so no word is left alone; the last line is live green.
    welcome: { line1: "There's a game", line2: "near you", line3: "It's on right now" },
    ticker: (n: number) => `${n} games live in Lagos`,
    skip: "Skip",
    next: "Continue",
    continuePhone: "Continue with phone",
    haveAccount: "I have an account",
    sharedWith: (team: string) => `Shared with ${team}`,
    scene: (i: number, n: number, headline: string, line: string) => `Scene ${i} of ${n}. ${headline}. ${line}`,
    welcomeLabel: "Welcome to ARENA",
  },
} as const;

export type Copy = typeof en;
