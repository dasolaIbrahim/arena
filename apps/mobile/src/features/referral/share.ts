// The one way an invite leaves ARENA, for players and owners alike. Everything that leaves ARENA goes as its designed card
// (owner, 22 Dec 2026, about 14:36), so this is the only place that has to change when the share system lands.
import { en } from "@arena/copy";
import { shareText } from "@/features/shared/actions";
import { playerReward, type Role } from "./data";

// TODO(share): swap the text for the designed invite card (the 1080×1920 story and the 1200×630 link preview built from
// the code panel, with `name` on it) and its link page, through the share system. Until then the message goes as text.
export function shareInvite(role: Role, name: string, code: string) {
  void name; // The card will carry it.
  const message = role === "player" ? en.referral.player.message(code, playerReward()) : en.referral.owner.message(code);
  return shareText(message);
}
