// The expandable, shareable bracket (owner's team meeting, 22 Dec 2026: "add an expandable, shareable bracket view
// wherever brackets and results appear"): a section head with Expand over a bracket or a results list, and the
// full-screen sheet with Share. A league's matchdays become the columns. Share sends the results as their designed card
// (the bracket, or the table under its champions) through the share sheet (features/share).
import { View } from "react-native";
import { en } from "@arena/copy";
import { shareFor, type Tournament } from "@arena/mocks";
import { BracketSheet, Button, Row, space } from "@arena/ui-native";
import { SectionLabel } from "@/features/bookings/lib";
import { shareThing } from "@/features/share";

const F = en.tournaments.full;

/** The results go out as their card: the bracket, or the table under its champions. */
export const shareResults = (t: Tournament) => shareThing(shareFor.results(t));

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
