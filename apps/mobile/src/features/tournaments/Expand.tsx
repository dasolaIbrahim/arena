// The expandable, shareable bracket (owner's team meeting, 22 Dec 2026: "add an expandable, shareable bracket view
// wherever brackets and results appear"): a section head with Expand over a bracket or a results list, and the
// full-screen sheet with Share. A league's matchdays become the columns. No image export: no screenshot package is
// installed, and none is added for this.
import { Platform, View } from "react-native";
import { en } from "@arena/copy";
import type { Tournament } from "@arena/mocks";
import { BracketSheet, Button, Row, space } from "@arena/ui-native";
import { SectionLabel } from "@/features/bookings/lib";
import { shareText } from "@/features/shared/actions";

const F = en.tournaments.full;

/** The round the results have reached: the latest with a game played, else the first. */
const currentRound = (t: Tournament) => [...(t.rounds ?? [])].reverse().find((r) => r.matches.some((m) => m.winner))?.name ?? t.rounds?.[0]?.name;

/** The tournament on the public site: the phone app lives under /phone. */
export function resultsUrl(t: Tournament) {
  const origin = Platform.OS === "web" && typeof location !== "undefined" ? location.origin : "https://arena-design-system.netlify.app";
  return `${origin}/phone/tournaments/${t.id}`;
}

/** The share sheet (a browser without one copies the text and says so). */
export const shareResults = (t: Tournament) => shareText(`${F.line(t.name, currentRound(t))}\n${resultsUrl(t)}`);

/** A section's label with Expand across from it. */
export function ExpandHead({ label, onExpand }: { label?: string; onExpand: () => void }) {
  return (
    <Row style={{ gap: space[3], justifyContent: "space-between" }}>
      {label ? <SectionLabel>{label}</SectionLabel> : <View />}
      <Button variant="ghost" size="s" full={false} icon="open" onPress={onExpand}>{F.expand}</Button>
    </Row>
  );
}

/** The bracket (or the matchdays) full screen, with Share. */
export function ExpandedBracket({ t, open, onClose, yourTeam }: { t: Tournament; open: boolean; onClose: () => void; yourTeam?: string }) {
  return (
    <BracketSheet open={open} onClose={onClose} title={t.name} rounds={t.rounds ?? []} yourTeam={yourTeam} draws={t.format === "league"} onShare={() => void shareResults(t)} />
  );
}
