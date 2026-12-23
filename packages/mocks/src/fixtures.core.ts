// Fixtures for what the ApiClient contract doesn't carry yet (Phase 4, player core loop). Each block names the endpoint the
// backend must add; the screens read them through a small adapter (src/features/<area>/data.ts) marked TODO(api).
import type { Sport } from "@arena/api";
import { ARENAS } from "./fixtures";

/** TODO(api): GET /areas. Lagos areas a player can pick instead of sharing location (P04). */
export const AREAS: readonly string[] = [...new Set([...ARENAS.map((a) => a.area), "Ilupeju", "Ogba", "Ojodu", "Apapa", "Ketu"])].sort((a, b) => a.localeCompare(b));

export interface ReviewFixture { name: string; rating: number; text: string; when: string }

/** TODO(api): GET /arenas/:id/reviews (the first few and a summary). Two voices per sport until real reviews arrive. */
const REVIEWS: Record<Sport, ReviewFixture[]> = {
  football5: [
    { name: "Seun A.", rating: 5, text: "Lights are proper. Turf is kept well and the 7 pm slot starts on time.", when: "Last week" },
    { name: "Chidi O.", rating: 4, text: "Good pitch, parking fills up by 8. Come early.", when: "2 weeks ago" },
  ],
  football11: [
    { name: "Kunle A.", rating: 5, text: "A proper full-size pitch. Lights cover both boxes and we had room for subs.", when: "Last week" },
    { name: "Emeka D.", rating: 4, text: "Grass is good. Come early on Saturdays, the 5 pm slot goes first.", when: "3 weeks ago" },
  ],
  basketball: [
    { name: "Tunde B.", rating: 5, text: "Best outdoor court on the mainland. Nets are new.", when: "Last week" },
    { name: "Ada N.", rating: 4, text: "Floodlights could be brighter at the far end. Still a good run.", when: "3 weeks ago" },
  ],
  tennis: [
    { name: "Femi K.", rating: 4, text: "Clean courts, quiet in the mornings.", when: "Last month" },
    { name: "Bisi L.", rating: 5, text: "Friendly staff. Water on hand.", when: "Last month" },
  ],
  volleyball: [{ name: "Ngozi E.", rating: 4, text: "Sand is deep and raked. Bring your own net ball.", when: "2 weeks ago" }],
  padel: [
    { name: "Dapo R.", rating: 5, text: "Glass walls, good bounce, strong lights. Worth the trip.", when: "Last week" },
    { name: "Yemi S.", rating: 4, text: "Book early on weekends, it fills fast.", when: "Last month" },
  ],
  track: [{ name: "Kola M.", rating: 4, text: "Open at 6 am. Lane 1 is a bit worn.", when: "Last month" }],
  swimming: [{ name: "Ife T.", rating: 4, text: "Clean water, quiet before 8.", when: "Last month" }],
};
export const reviewsFor = (sport: Sport): ReviewFixture[] => REVIEWS[sport];

/** TODO(api): GET /me/reviews. The three reviews the demo player has written (Profile, "Reviews written"). */
export const MY_REVIEWS: readonly (ReviewFixture & { arenaId: string })[] = [
  { arenaId: "arena_01", name: "Tobi A.", rating: 5, text: "Lights came on at 6:45 and the pitch was ready. Easy check-in.", when: "Last week" },
  { arenaId: "arena_04", name: "Tobi A.", rating: 4, text: "Good court. The changing rooms need more hooks.", when: "3 weeks ago" },
  { arenaId: "arena_13", name: "Tobi A.", rating: 5, text: "Booked for the team at 7 pm. Started on time, ended on time.", when: "Last month" },
];

/** TODO(api): owner contact on GET /arenas/:id (phone, WhatsApp, usual reply time). One demo number for every venue. */
export const OWNER_CONTACT = { phone: "+2348012345678", whatsapp: "2348012345678", repliesIn: "1 hr" } as const;

export interface TournamentNear { id: string; name: string; sport: Sport; dates: string; feeKobo: number; taken: number; total: number; arenaId: string }

/** TODO(api): GET /tournaments?near=lat,lng. Two near Surulere for the Home row. */
export const TOURNAMENTS_NEAR: readonly TournamentNear[] = [
  { id: "t_1", name: "Surulere 5s", sport: "football5", dates: "Sat 20 Dec", feeKobo: 5000000, taken: 10, total: 16, arenaId: ARENAS[0]!.id },
  { id: "t_2", name: "Yaba 3x3", sport: "basketball", dates: "Sun 28 Dec", feeKobo: 2000000, taken: 5, total: 12, arenaId: "arena_04" },
];
