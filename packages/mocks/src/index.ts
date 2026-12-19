// @arena/mocks: the demo backend. A mock ApiClient over Lagos fixtures, the scenario switcher and fake realtime.
// Screens import ApiClient from @arena/api and get an instance from one place, so the real http client swaps in later.
export { createMockClient } from "./client";
export { ARENAS, ME, HERE, arenaSummary, demoBooking } from "./fixtures";
export { SCENARIOS, SCENARIO_GROUPS, initScenarios, scenarios, is, setScenarios, toggleScenario, onScenarios } from "./scenarios";
export type { Scenario } from "./scenarios";
export * from "./rules";
export * as showcase from "./showcase";
export { AREAS, MY_REVIEWS, OWNER_CONTACT, TOURNAMENTS_NEAR, reviewsFor, type ReviewFixture, type TournamentNear } from "./fixtures.core";
export { BOOKING_HISTORY, BOOKING_MORE_UPCOMING, BOOKING_BY_ID, lagosDay } from "./fixtures.history";
export { PLAYER_MONTHS, type PlayerMonth } from "./fixtures.months";
export { TOURNAMENTS, type Tournament, type TournamentStatus, type TournamentFormat, type TournamentTeam, type TournamentMatch, type TournamentRound, type TournamentStanding } from "./fixtures.tournaments";
export { FEED_POSTS, type FeedPostFixture, type FeedMediaFixture } from "./fixtures.feed";
export { NOTIFICATIONS, PLAYER_STATS, PLAYER_SPORTS, SAVED_ARENA_IDS, CARD_LAST4, type PlayerNotification, type PlayerNotificationType, type PlayerNotificationAction } from "./fixtures.notifications";
