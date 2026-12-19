// @arena/mocks: the demo backend. A mock ApiClient over Lagos fixtures, the scenario switcher and fake realtime.
// Screens import ApiClient from @arena/api and get an instance from one place, so the real http client swaps in later.
export { createMockClient } from "./client";
export { ARENAS, ME, HERE, arenaSummary, demoBooking } from "./fixtures";
export { SCENARIOS, SCENARIO_GROUPS, initScenarios, scenarios, is, setScenarios, toggleScenario, onScenarios } from "./scenarios";
export type { Scenario } from "./scenarios";
export * from "./rules";
export * as showcase from "./showcase";
export { AREAS, OWNER_CONTACT, TOURNAMENTS_NEAR, reviewsFor, type ReviewFixture, type TournamentNear } from "./fixtures.core";
