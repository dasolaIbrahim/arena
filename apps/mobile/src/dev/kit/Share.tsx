// Sharing (owner, 22 Dec 2026, about 14:36: "whenever user, merchants etc share anything from arena to anywhere else,
// whatever is sent should show in the way its been designed (ie the card visuals, etc)"): the card of every kind as the
// link preview and as the story, a kind's own card for things made after the build, and the share sheet. Studio
// tooling: spec labels are spec words; the cards speak the product's copy.
import { View } from "react-native";
import { SHARE_KINDS, type ShareItem } from "@arena/api";
import { TOURNAMENTS, shareFallback, shareFor, shareItems } from "@arena/mocks";
import { Button, SHARE_CANVAS, ShareCard, space } from "@arena/ui-native";
import { SharePreview, shareThing } from "@/features/share";
import { Section, Spec } from "./parts";

const first = SHARE_KINDS.map((k) => shareItems(k)[0]).filter((i): i is ShareItem => !!i);
const STORY = 0.3;
const made = TOURNAMENTS[0] ? shareFor.tournament({ ...TOURNAMENTS[0], id: "kit_made_today" }) : shareFallback("tournament");

export function ShareKit() {
  return (
    <Section title="Sharing" note="One card per kind · link preview 1200 × 630 · story 1080 × 1920 · the share sheet">
      <Spec label="Link preview · every kind · og:image and twitter:image">
        {first.map((i) => <SharePreview key={i.kind} item={i} />)}
      </Spec>
      <Spec label="Story · every kind · what Share sends where pictures can go" wrap>
        {first.map((i) => (
          <View key={i.kind} style={{ width: SHARE_CANVAS.story.width * STORY }}>
            <ShareCard item={i} size="story" scale={STORY} />
          </View>
        ))}
      </Spec>
      <Spec label="Made after the build · the kind's own card until its own is drawn">
        <SharePreview item={shareFallback("tournament")} />
      </Spec>
      <Spec label="Share sheet · drawn card · invite for a player and an owner · made today">
        <View style={{ gap: space[3] }}>
          <Button variant="secondary" icon="share" onPress={() => first[0] && shareThing(first[0])}>Arena</Button>
          <Button variant="secondary" icon="share" onPress={() => shareThing({ kind: "invite", role: "player", name: "Tobi", code: "TOBI284" })}>Invite · player</Button>
          <Button variant="secondary" icon="share" onPress={() => shareThing({ kind: "invite", role: "owner", name: "Legends Court", code: "LEGENDS284" })}>Invite · owner</Button>
          <Button variant="secondary" icon="share" onPress={() => shareThing(made)}>Tournament made today</Button>
        </View>
      </Spec>
    </Section>
  );
}
