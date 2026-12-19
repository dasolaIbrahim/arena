// TODO(api): GET /arenas/:id/reviews (summary + the first few) and the owner's contact (phone, WhatsApp, usual reply time)
// on GET /arenas/:id are not in the ApiClient contract. Until the backend adds them, the detail screen reads the fixtures.
import type { Arena } from "@arena/api";
import { OWNER_CONTACT, reviewsFor, type ReviewFixture } from "@arena/mocks";

export const reviews = (a: Pick<Arena, "sport">): ReviewFixture[] => reviewsFor(a.sport);
export const ownerContact = (_a: Pick<Arena, "owner">) => OWNER_CONTACT;
