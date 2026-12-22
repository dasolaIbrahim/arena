// The one way an invite leaves ARENA, for players and owners alike. Everything that leaves ARENA goes as its designed card
// (owner, 22 Dec 2026, about 14:36): the invite card with the code and the name, and its link page, through the share sheet.
import { shareThing } from "@/features/share";
import type { Role } from "./data";

export function shareInvite(role: Role, name: string, code: string) {
  shareThing({ kind: "invite", role, name, code });
}
