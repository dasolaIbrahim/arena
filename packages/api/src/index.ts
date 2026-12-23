// @arena/api: the domain contract (zod schemas + types), the ApiClient interface and the http adapter.
// The mock adapter lives in @arena/mocks; apps pick one at the root and pass it down through context.
export * from "./schema";
export * from "./client";
export { createHttpClient, type HttpOptions } from "./http";
export { ticketState, type TicketState } from "./ticket";
export * from "./share";
export * from "./team";
export * from "./referral";
