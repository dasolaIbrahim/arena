// The map's cards and their gestures (owner, 23 Dec 2026: "there is no way to hide or colapse this card back on the Arena map",
// and "You should be able to swipe, pinch, and expand the map"). The peek card for one arena and the card for a cluster, each
// with its grabber and close button and a way back; the re-centre control; the gestures in a table. Studio tooling: spec labels
// are spec words; the parts speak the product's copy.
import { useState } from "react";
import { View } from "react-native";
import { en } from "@arena/copy";
import { showcase } from "@arena/mocks";
import { Button, Glass, IconButton, MapClusterCard, MapPeekCard, Row, T, c, radius, space, stack } from "@arena/ui-native";
import { Spec } from "./parts";

const { A } = showcase;

/** A card you can put away: swipe it down by the grabber, or press Close; "Show it again" brings it back the way it came in. */
function PutAway({ cluster }: { cluster?: boolean }) {
  const [open, setOpen] = useState(true);
  const [shown, setShown] = useState(true);
  const props = { open, onClose: () => setOpen(false), onExited: () => setShown(false) };
  return (
    <View style={{ gap: stack.item }}>
      <View style={{ minHeight: cluster ? 330 : 190, justifyContent: "flex-end" }}>
        {shown && (cluster
          ? <MapClusterCard arenas={[A.live, A.hoops, A.padel]} venue="Legends Court" onOpen={() => {}} {...props} />
          : <MapPeekCard arena={A.live} nextFree="7 pm" onBook={() => {}} onOpen={() => {}} {...props} />)}
      </View>
      {!shown && <Button variant="secondary" size="m" onPress={() => { setShown(true); setOpen(true); }}>Show the card again</Button>}
    </View>
  );
}

const GESTURES: ReadonlyArray<readonly [string, string]> = [
  ["Drag", "Pans with momentum; past the city's edge it gives a little and springs back"],
  ["Pinch", "Zooms about the point between the fingers, 0.5× to 3×; past a limit it springs back, no bounce"],
  ["Double-tap", "One step in, toward the tap"],
  ["Two-finger tap", "One step out"],
  ["Wheel · trackpad pinch", "Zoom about the cursor (web)"],
  ["Clusters", "Split into pins as you zoom in, merge back as you zoom out; they fade and scale in place"],
  ["Pins, chips, labels", "Keep their size; only their places move"],
  ["Reduced motion", "No momentum, zoom steps jump, pins fade"],
];

export function MapCardKit() {
  return (
    <>
      <Spec label="Map cards · swipe down by the grabber, or Close (44 pt) · map tap, same pin, Escape and Back also put it away">
        <View style={{ backgroundColor: c.surface.map, borderRadius: radius.lg, padding: space[3], gap: stack.block }}>
          <PutAway />
          <PutAway cluster />
        </View>
      </Spec>
      <Spec label="Map · re-centre control · shows when the map is moved or zoomed away from the whole city">
        <View style={{ backgroundColor: c.surface.map, borderRadius: radius.lg, padding: space[6], alignItems: "flex-start" }}>
          <Glass variant="control"><IconButton icon="location" label={en.core.explore.recentre} tone="plain" onPress={() => {}} /></Glass>
        </View>
      </Spec>
      <Spec label="Map · gestures">
        <View style={{ gap: stack.item }}>
          {GESTURES.map(([k, v]) => (
            <Row key={k} style={{ alignItems: "flex-start", gap: space[4] }}>
              <T v="label" style={{ width: 120 }}>{k}</T>
              <T v="caption" tone="secondary" style={{ flex: 1 }}>{v}</T>
            </Row>
          ))}
        </View>
      </Spec>
    </>
  );
}
