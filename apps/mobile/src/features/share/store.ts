// Every share carries its design (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from
// arena to anywhere else, whatever is sent should show in the way its been designed (ie the card visuals, etc)").
// The one way anything leaves the phone: shareThing(item) opens the share sheet, which shows the card that will go,
// its words and link, then Share, Copy link and Save image. Word the item with shareFor.<kind> from @arena/mocks
// (TODO(api): GET /share/:kind/:id), or pass a referral invite's fields as they are.
import { create } from "zustand";
import type { ShareItem } from "@arena/api";
import { shareFor, type InviteInput } from "@arena/mocks";
import "./art";

/** A worded item, or a referral invite: { kind: "invite", role, name, code, reward? } (reward defaults by role). */
export type ShareThing = ShareItem | ({ kind: "invite" } & InviteInput);

export const useShareSheet = create<{ item: ShareItem | null; open: boolean; show: (item: ShareItem) => void; close: () => void }>((set) => ({
  item: null,
  open: false,
  show: (item) => set({ item, open: true }),
  close: () => set({ open: false }),
}));

/** Share anything: opens the sheet with its card. */
export function shareThing(thing: ShareThing): void {
  const item = "url" in thing ? thing : shareFor.invite(thing);
  useShareSheet.getState().show(item);
}

