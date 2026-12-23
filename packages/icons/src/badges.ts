// The team badge shapes (owner, 23 Dec 2026: a team picks a badge from a small designed set), drawn once on a 24 grid for
// ui-native and ui-web. Solid fills only: the avatar fills each path with one palette tone and sets the team's initials
// or its sport icon on top. `NUDGE` is where the mark sits from the middle, as a share of the size (negative is up): the
// shield and the pennant are heavier at the top, the arch at the bottom.
import type { BadgeShape } from "@arena/api";

export const BADGE_PATHS: Record<BadgeShape, string> = {
  shield: "M12 1.5L21 4.5V12.2C21 17.4 17.1 21 12 22.8C6.9 21 3 17.4 3 12.2V4.5Z",
  circle: "M12 1.5A10.5 10.5 0 1 1 12 22.5A10.5 10.5 0 1 1 12 1.5Z",
  hexagon: "M12 1.5L21.1 6.75V17.25L12 22.5L2.9 17.25V6.75Z",
  pennant: "M3.5 2H20.5V14.5L12 22L3.5 14.5Z",
  diamond: "M12 1L23 12L12 23L1 12Z",
  arch: "M3.5 22.5V10.5A8.5 8.5 0 0 1 20.5 10.5V22.5Z",
};
export const BADGE_NUDGE: Record<BadgeShape, number> = { shield: -0.03, circle: 0, hexagon: 0, pennant: -0.06, diamond: 0, arch: 0.08 };
