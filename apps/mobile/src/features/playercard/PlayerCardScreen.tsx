// Your player card, redone (owner, 22 Dec 2026, about 14:33: "this player card layout is too ugly and boring"). The card
// is the one thing on the screen, centred with room round it: tap it or the turn button to see the back, drag it to tilt
// it. "Tap to flip" shows the first time only. Share in the bar at the foot is the one action: it opens the share sheet
// with the card's front as its designed share card (CLAUDE.md, "Every share carries its design"; features/share/art.tsx
// draws PlayerCardFront there).
import { useEffect, useState } from "react";
import { View, useWindowDimensions, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeOut, ReduceMotion } from "react-native-reanimated";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { clock } from "@arena/format";
import { ME, scenarios, setScenarios, shareFor } from "@arena/mocks";
import { Button, Medal, PlayerCardFlip, PlayerCardSkeleton, PlayerCardTurnButton, T, dur, gutter, layout, space, stack, type PlayerCardFinish } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Screen, TopBar, useBottomPad } from "@/features/shared/Screen";
import { Async, BottomBar, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { shareThing } from "@/features/share";
import { useProgress } from "@/features/game/data";
import { cardModel, cardPhoto, type CardPhotoMode } from "./data";

/** Studio only (the preview route and the kit): hold a finish, a photo, a pose, or go offline once the card has loaded. */
export interface PlayerCardPreview {
  finish?: PlayerCardFinish;
  photo?: CardPhotoMode;
  flipped?: boolean;
  pose?: { turn?: number; tilt?: readonly [number, number] };
  hint?: boolean;
  offlineAfterLoad?: boolean;
}

// "Tap to flip" shows until the card has been turned once (kept on this phone).
const KEY = "arena.playerCard.v1";
let turnedOnce = (() => {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "turned"; } catch { return false; }
})();
function rememberTurned() {
  turnedOnce = true;
  try { if (typeof localStorage !== "undefined") localStorage.setItem(KEY, "turned"); } catch { /* not remembered */ }
}

/** The room under the top bar and above the bar at the foot: the card, its button and the gaps share it. */
function useRoom(topBar: number) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const foot = useBottomPad("bar");
  const room = height - insets.top - space[3] - topBar - foot;
  // The card's width: the screen less its gutters, and short enough that the card (about 1.46 tall with its back),
  // the turn button and the gaps fit without scrolling.
  const byWidth = Math.min(width - 2 * gutter, 420);
  const byHeight = (room - 3 * stack.group - layout.tapTargetMin) / 1.46;
  return { room, width: Math.round(topBar ? Math.max(Math.min(byWidth, 300), Math.min(byWidth, byHeight)) : byWidth) };
}

export function PlayerCardScreen({ preview }: { preview?: PlayerCardPreview }) {
  useScenarioParam();
  const q = useProgress();
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me() });
  const offline = useScenarios().has("offline");
  const [topBar, setTopBar] = useState(0);
  const [content, setContent] = useState(0);
  const { room, width } = useRoom(topBar);
  const [flipped, setFlipped] = useState(preview?.flipped ?? false);
  const [hint, setHint] = useState(preview?.hint ?? !turnedOnce);
  const k = en.progress.card;
  const user = me.data ?? ME;
  const name = user.name || ME.name;
  const model = q.data ? cardModel(q.data, { name, area: user.area }) : undefined;

  // Studio: the cached card, offline (the scenario switch clears the cache, so this goes offline after the load).
  useEffect(() => {
    if (!__DEV__ || !preview?.offlineAfterLoad || !q.data || scenarios().has("offline")) return;
    setScenarios([...scenarios(), "offline"]);
  }, [preview?.offlineAfterLoad, q.data]);

  const turn = () => {
    setFlipped((f) => !f);
    if (hint) setHint(false);
    if (!turnedOnce) rememberTurned();
  };
  const share = () => shareThing(shareFor.player());
  const onTopBar = (e: LayoutChangeEvent) => { const h = e.nativeEvent.layout.height; setTopBar((a) => (Math.abs(a - h) < 1 ? a : h)); };
  const onContent = (e: LayoutChangeEvent) => { const h = e.nativeEvent.layout.height; setContent((a) => (Math.abs(a - h) < 1 ? a : h)); };
  // Taller than the room (font scale 1.3): the page scrolls, and the card tilts only from a sideways drag.
  const scrollable = !!topBar && !!content && content + 2 * stack.group > room + 1;
  const photo = cardPhoto(user.avatarUrl ?? ME.avatarUrl, preview?.photo);

  return (
    <Shell bar={model ? <BottomBar><Button icon="share" onPress={share}>{k.share}</Button></BottomBar> : undefined}>
      <Screen bottom="bar">
        <View onLayout={onTopBar}><TopBar onBack="router" title={k.title} /></View>
        <View style={{ minHeight: Math.max(0, room), paddingVertical: stack.group, justifyContent: "center" }}>
          {model ? (
            <View style={{ alignItems: "center", gap: stack.group }} onLayout={onContent}>
              <Settle i={0}>
                <PlayerCardFlip width={width} finish={preview?.finish ?? model.finish} flipped={flipped} onFlip={turn} pose={preview?.pose} scrollable={scrollable}
                  front={{ ...model.front, photo }}
                  back={{
                    ...model.back,
                    awards: {
                      ...model.back.awards,
                      items: model.back.awards.items.map((a) => ({
                        key: a.key, name: a.name,
                        medal: <Medal tier={a.tier} art={a.art} image={a.image} earned size={40} />,
                      })),
                    },
                  }}
                  label={model.label} />
              </Settle>
              <Settle i={1}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: stack.item }}>
                  <PlayerCardTurnButton flipped={flipped} onPress={turn} label={flipped ? en.playerCard.flip.toFront : en.playerCard.flip.toBack} />
                  {hint ? (
                    <Animated.View exiting={FadeOut.duration(dur.change).reduceMotion(ReduceMotion.System)}>
                      <T v="caption" tone="secondary">{en.playerCard.flip.hint}</T>
                    </Animated.View>
                  ) : null}
                </View>
              </Settle>
              {offline ? <T v="caption" tone="tertiary">{en.playerCard.offline(clock(new Date(q.dataUpdatedAt || Date.now()).toISOString()))}</T> : null}
            </View>
          ) : (
            <View style={{ alignItems: "center" }}>
              <Async q={q} skeleton={<PlayerCardSkeleton width={width} />}>{() => null}</Async>
            </View>
          )}
        </View>
      </Screen>
    </Shell>
  );
}
