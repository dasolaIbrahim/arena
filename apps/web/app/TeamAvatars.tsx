"use client";
// Every team shown by its name (a tournament's bracket, standings, entries) gets its own avatar: its photo, badge or
// initials (owner, 23 Dec 2026). TODO(api): the tournament's team entries carry `avatar`, and this lookup goes.
import type { ReactNode } from "react";
import { teamAvatarFor } from "@arena/mocks";
import { TeamAvatarsProvider } from "@arena/ui-web";

export function TeamAvatars({ children }: { children: ReactNode }) {
  return <TeamAvatarsProvider lookup={teamAvatarFor}>{children}</TeamAvatarsProvider>;
}
