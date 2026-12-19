// The end of an endless arena list (lib/arenas.ts): a card skeleton while the next page is on its way, a quiet Try again
// if it failed, and nothing at the end of the list.
import { View } from "react-native";
import { en } from "@arena/copy";
import { ArenaCardSkeleton, Press, T, space, stack } from "@arena/ui-native";

type Feed = { isFetchingNextPage: boolean; isFetchNextPageError: boolean; fetchNextPage: () => unknown };

export function FeedFooter({ feed, inset = 0 }: { feed: Feed; inset?: number }) {
  if (feed.isFetchingNextPage) {
    return <View style={{ paddingTop: stack.group, paddingHorizontal: inset }} aria-busy><ArenaCardSkeleton /></View>;
  }
  if (feed.isFetchNextPageError) {
    return (
      <View style={{ paddingTop: stack.group, paddingHorizontal: inset, alignItems: "center", gap: space[1] }}>
        <T v="caption" tone="secondary">{en.core.moreFailed}</T>
        <Press onPress={() => void feed.fetchNextPage()} style={{ minHeight: 44, justifyContent: "center", paddingHorizontal: space[4] }}>
          <T v="label" tone="link">{en.actions.retry}</T>
        </Press>
      </View>
    );
  }
  return null;
}
