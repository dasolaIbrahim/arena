// TODO(api): GET /areas (Lagos LGAs and neighbourhoods a player can pick instead of sharing location). Until the backend
// adds it, the list comes from the mock fixtures.
import { AREAS } from "@arena/mocks";

export const areas = (): readonly string[] => AREAS;
