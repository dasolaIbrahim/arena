// What the share cards borrow from the app: the rendered 3D award art and the redesigned player card. The cards live in
// @arena/ui-native, which can't reach into the app, so the app hands both over here, once, on first import.
import { ME, PLAYER_PROGRESS } from "@arena/mocks";
import { PlayerCardFront, setShareMedalArt, setSharePlayerCard } from "@arena/ui-native";
import { medalArt } from "@/features/game/medal-art";
import { cardModel, cardPhoto } from "@/features/playercard/data";

// The shared award shows the rendered 3D award wherever one exists.
setShareMedalArt((badge) => medalArt(badge, true, "hero"));

// The shared player card is the player's own card face, as the Player card screen draws it (TODO(api): the server
// renders it from the player's progress; the demo has one player).
setSharePlayerCard(({ card, width }) => {
  if (card.name !== ME.name) return undefined;
  const m = cardModel(PLAYER_PROGRESS, { name: ME.name, area: ME.area });
  return <PlayerCardFront width={width} finish={m.finish} content={{ ...m.front, photo: cardPhoto(ME.avatarUrl) }} />;
});
