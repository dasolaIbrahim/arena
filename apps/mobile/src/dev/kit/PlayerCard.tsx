// The player card, redone (owner, 22 Dec 2026, about 14:33: "this player card layout is too ugly and boring"): every
// finish, both faces, the photo kinds (cut-out, full bleed, none), a new player, loading, offline, the turn button and
// the live card to turn and tilt. Studio tooling: spec labels are spec words; the card speaks the product's copy.
import { useState } from "react";
import { View, useWindowDimensions } from "react-native";
import { en } from "@arena/copy";
import { ME, NEW_PLAYER_PROGRESS, PLAYER_PROGRESS } from "@arena/mocks";
import {
  Medal, PLAYER_CARD_FINISHES, PlayerCardBack, PlayerCardFlip, PlayerCardFront, PlayerCardSkeleton, PlayerCardTurnButton, T, gutter, stack,
  type PlayerCardBackContent, type PlayerCardFinish,
} from "@arena/ui-native";
import { cardModel, cardPhoto, type CardModel } from "@/features/playercard/data";
import { Section, Spec } from "./parts";

const NAMES: Record<PlayerCardFinish, string> = {
  new: "New · Black, dark green lines", rookie: "Rookie · graphite", regular: "Regular · Night", firstTeam: "First team · Pitch on Night",
  starPlayer: "Star player · Chalk", legend: "Legend · Black, a double hairline",
};

function backOf(m: CardModel): PlayerCardBackContent {
  return {
    ...m.back,
    awards: { ...m.back.awards, items: m.back.awards.items.map((a) => ({ key: a.key, name: a.name, medal: <Medal tier={a.tier} art={a.art} image={a.image} earned size={40} /> })) },
  };
}

export function PlayerCardKit() {
  const { width: screen } = useWindowDimensions();
  const w = Math.min(screen - 2 * gutter, 342);
  const small = Math.round(w * 0.8);
  const demo = cardModel(PLAYER_PROGRESS, { name: ME.name, area: ME.area });
  const fresh = cardModel(NEW_PLAYER_PROGRESS, { name: ME.name, area: ME.area });
  const cut = cardPhoto(ME.avatarUrl, "cutout");
  const full = cardPhoto(ME.avatarUrl, "full");
  const [flipped, setFlipped] = useState(false);
  return (
    <Section title="Player card" note="Finishes · both faces · photo kinds · new · loading · turn and tilt">
      <Spec label="Live · tap or the button turns it · drag tilts it · a pointer tilts it on the web">
        <View style={{ alignItems: "center", gap: stack.group }}>
          <PlayerCardFlip width={w} finish={demo.finish} flipped={flipped} onFlip={() => setFlipped((f) => !f)} front={{ ...demo.front, photo: cut }} back={backOf(demo)} label={demo.label} />
          <PlayerCardTurnButton flipped={flipped} onPress={() => setFlipped((f) => !f)} label={flipped ? en.playerCard.flip.toFront : en.playerCard.flip.toBack} />
        </View>
      </Spec>
      {PLAYER_CARD_FINISHES.filter((f) => f !== "new").map((f) => (
        <Spec key={f} label={`${NAMES[f]} · front and back`}>
          <View style={{ gap: stack.group, alignItems: "center" }}>
            <PlayerCardFront width={small} finish={f} content={{ ...demo.front, photo: cut }} />
            <PlayerCardBack width={small} finish={f} content={backOf(demo)} />
          </View>
        </Spec>
      ))}
      <Spec label="Photo full bleed to the panel · the rating on a cut of the card's ground">
        <View style={{ alignItems: "center" }}><PlayerCardFront width={small} finish={demo.finish} content={{ ...demo.front, photo: full }} /></View>
      </Spec>
      <Spec label="No photo · the initials on court lines">
        <View style={{ alignItems: "center" }}><PlayerCardFront width={small} finish={demo.finish} content={{ ...demo.front, photo: undefined }} /></View>
      </Spec>
      <Spec label={`${NAMES.new} · a new player, front and back`}>
        <View style={{ gap: stack.group, alignItems: "center" }}>
          <PlayerCardFront width={small} finish={fresh.finish} content={{ ...fresh.front, photo: cut }} />
          <PlayerCardBack width={small} finish={fresh.finish} content={backOf(fresh)} />
        </View>
      </Spec>
      <Spec label="Loading">
        <View style={{ alignItems: "center" }}><PlayerCardSkeleton width={small} /></View>
      </Spec>
      <Spec label="Offline · the cached card with one quiet line under it">
        <T v="caption" tone="tertiary" style={{ textAlign: "center" }}>{en.playerCard.offline("3:05 pm")}</T>
      </Spec>
    </Section>
  );
}
