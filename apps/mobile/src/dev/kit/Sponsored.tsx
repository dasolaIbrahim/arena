// Sponsored listings: the reusable motion format for businesses that pay for placement, always labelled (team meeting,
// 20 Dec 2026; docs/screens/sponsored.md). The card in motion and held still, the loop as a filmstrip, where the label
// sits, the 4:5 social shape, and a plain arena card beside it, which never moves.
import { View } from "react-native";
import { en } from "@arena/copy";
import { km } from "@arena/format";
import { SPONSORED, showcase } from "@arena/mocks";
import { ArenaCard, Row, SponsoredCard, SponsoredLine, T, c, motion, radius, space, stack } from "@arena/ui-native";
import { SquareArenaCard } from "@/features/home/gallery";
import { sponsoredArena, sponsoredBoard } from "@/features/sponsored/Sponsored";
import { SponsoredBoard, SponsoredBoardSkeleton, type BoardItem } from "@/features/sponsored/SponsoredBoard";
import { Section, Spec } from "./parts";

const L = SPONSORED[0]!;
const AT = sponsoredArena(L);
const DISTANCE = AT?.distanceKm !== undefined ? km(AT.distanceKm) : undefined;
const WHERE = [L.area, DISTANCE].filter(Boolean).join(" · ");
const PLAIN = showcase.A.available;
const props = { photo: L.photo, name: L.business, offer: L.offer, action: en.sponsored.action[L.action], onPress: () => {} };

const M = motion.sponsored;
const MB = motion.board;
/** A moment a share of the way through one part of the loop (the easing front-loads the change, so early shows it best). */
const into = (s: readonly [number, number], share: number) => Math.round(s[0] + (s[1] - s[0]) * share);
// Six moments of the loop, read from the tokens, so the strip follows any change to the timing.
const FRAMES: [number, string][] = [
  [0, "Poster"], [M.clear[1], "Cleared"], [into(M.lines, 0.15), "Lines draw on"],
  [into(M.offer, 0.15), "Offer rises in"], [M.push[1], "Pushed in"], [into(M.settle, 0.3), "Settling back"],
];
// The pitch-side board (Home's Sponsored section): the running board listings, each with its own arena.
const BOARD: BoardItem[] = sponsoredBoard().flatMap((listing) => { const arena = sponsoredArena(listing); return arena?.photo ? [{ listing, arena }] : []; });
const noop = () => {};
// Four moments of the board, held: the hairline filling, the roll halfway, a swipe halfway, and landed on the next one.
const BOARD_FRAMES: { name: string; pose: { pos: number; fill: number; axis?: 0 | 1 } }[] = [
  { name: "Held · the hairline fills toward the next", pose: { pos: 0, fill: 0.6 } },
  { name: "Rolling up · 400 ms, translateY and opacity in a clipped window", pose: { pos: 0.45, fill: 0.7 } },
  { name: "By hand · the cards follow the finger sideways", pose: { pos: 0.4, fill: 0, axis: 1 } },
  { name: "Landed · the hairline starts again", pose: { pos: 1, fill: 0.05 } },
];
const seconds = (ms: number) => `${(ms / 1000).toFixed(1).replace(/\.0$/, "")} s`;

export function SponsoredKit() {
  return (
    <Section title="Sponsored" note="Paid places say so · motion only when paid">
      <Spec label="In a list · it moves, the plain card stays still">
        <SponsoredCard {...props} where={WHERE} />
        <ArenaCard arena={PLAIN} onOpen={() => {}} />
      </Spec>
      <Spec label="In a shelf · the same size as the card beside it">
        <Row style={{ gap: space[3], alignItems: "flex-start" }}>
          <View style={{ flex: 1 }}><SquareArenaCard arena={PLAIN} onOpen={() => {}} /></View>
          <View style={{ flex: 1 }}><SponsoredCard {...props} shape="square" /></View>
        </Row>
      </Spec>
      <Spec label="Still · reduce motion · save data · weak phones">
        <SponsoredCard {...props} where={WHERE} still />
      </Spec>
      <Spec label={`The loop · ${seconds(M.loop)} · up to ${M.loops} times in view · then the poster`}>
        <View style={{ flexDirection: "row", flexWrap: "wrap", columnGap: space[3], rowGap: stack.group }}>
          {FRAMES.map(([ms, name]) => (
            <View key={ms} style={{ width: "48%", gap: space[2] }}>
              <SponsoredCard {...props} shape="square" frame={ms} />
              <T v="caption" tone="secondary">{`${seconds(ms)} · ${name}`}</T>
            </View>
          ))}
        </View>
      </Spec>
      <Spec label="The label · first on the line under the name, every shape">
        <View style={{ gap: stack.pair, padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
          <T v="titleM">{L.business}</T>
          <SponsoredLine where={WHERE} />
        </View>
        <T v="caption" tone="secondary">Quiet words · never a badge · never green · never hidden</T>
      </Spec>
      <Spec label="Social · 4:5, for posts">
        <SponsoredCard {...props} shape="social" where={WHERE} />
      </Spec>
      {BOARD.length > 1 && (
        <>
          <Spec label={`The board · Home's Sponsored section · turns every ${seconds(MB.dwell)}, once round, then rests`}>
            <SponsoredBoard items={BOARD} title={en.home.sponsored} onOpen={noop} />
            <T v="caption" tone="secondary">Same card as Top rated · Sponsored leads the line under the name · the hairline fills toward the next · pauses while touched, off screen and in the background · Pause and the dots stop it for good</T>
          </Spec>
          <Spec label="The roll · four moments, held">
            <View style={{ gap: stack.group }}>
              {BOARD_FRAMES.map((f) => (
                <View key={f.name} style={{ gap: space[2] }}>
                  <SponsoredBoard items={BOARD} title={en.home.sponsored} onOpen={noop} pose={f.pose} />
                  <T v="caption" tone="secondary">{f.name}</T>
                </View>
              ))}
            </View>
          </Spec>
          <Spec label="Reduce motion · no auto-advance · swipe or dots, with a 150 ms fade">
            <SponsoredBoard items={BOARD} title={en.home.sponsored} onOpen={noop} still />
          </Spec>
        </>
      )}
      <Spec label="Loading · the title and the card's shape">
        <SponsoredBoardSkeleton title={en.home.sponsored} />
      </Spec>
    </Section>
  );
}
