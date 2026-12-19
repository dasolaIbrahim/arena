// TODO(api): GET /tournaments?near=lat,lng (name, sport, dates, fee, spots) for the "Tournaments near you" row on Home.
// Until the backend adds it, the row reads the mock fixture.
import { TOURNAMENTS_NEAR, type TournamentNear } from "@arena/mocks";

export const tournamentsNear = (): readonly TournamentNear[] => TOURNAMENTS_NEAR;
