// P21 Live feed: one post per row, full width. Near me · Following · Arena. One video plays at a time and never by itself
// on cellular ("Tap to play · 2.4 MB"). Double-tap likes with a short heart; the ⋯ offers Report. Your own uploads sit on
// top with their progress.
import { useState } from "react";
import { FlashList } from "@shopify/flash-list";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { View, type LayoutChangeEvent } from "react-native";
import { Image } from "expo-image";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { ReduceMotion, runOnJS, useAnimatedStyle, useSharedValue, withSequence, withTiming } from "react-native-reanimated";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import { en } from "@arena/copy";
import { arenaName, clock, when } from "@arena/format";
import { shareFallback, shareFor, type FeedPostFixture } from "@arena/mocks";
import { StatusSymbol } from "@arena/brand/native";
import { BottomSheet, Button, buzz, c, Chip, dur, ease, EmptyState, fadeIn, fadeOut, FeedPost, gutter, Icon, IconButton, photoUri, Press, radius, Row, settle, space, stack, T, Toast } from "@arena/ui-native";
import { Screen, useBottomPad, useHideTabBarOnScroll } from "@/features/shared/Screen";
import { Async, Headline, RowsSkeleton, Settle, href, useScenarioParam } from "@/features/bookings/lib";
import { arenaOf, listFeed, megabytes, startUpload, useFeedLocal, type FeedFilter, type LocalPost } from "./data";
import { shareThing } from "@/features/share";

/** A module-level separator: an inline one is a new component on every render. */
const PostGap = () => <View style={{ height: stack.section }} />;

export function LiveFeedScreen() {
  useScenarioParam();
  const router = useRouter();
  const [filter, setFilter] = useState<FeedFilter>("near");
  const [playing, setPlaying] = useState<string>();
  const [report, setReport] = useState<string>();
  const [toast, setToast] = useState<string>();
  const posts = useFeedLocal((s) => s.posts);
  const dataSaver = useFeedLocal((s) => s.dataSaver);
  const liked = useFeedLocal((s) => s.liked);
  const toggleLike = useFeedLocal((s) => s.toggleLike);
  const q = useQuery({ queryKey: ["feed", filter], queryFn: () => listFeed(filter) });
  const pad = useBottomPad("tabs");
  const insets = useSafeAreaInsets();
  const onScroll = useHideTabBarOnScroll();
  const header = (
    <View>
      <Settle>
        <Row style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
          <Headline>{en.live.title}</Headline>
          <View style={{ marginTop: space[3] }}><IconButton icon="camera" label={en.live.newPost} onPress={() => router.push(href("/post/new"))} /></View>
        </Row>
      </Settle>
      <Settle i={1}>
        <Row style={{ gap: space[2] }}>
          {(Object.keys(en.live.filters) as FeedFilter[]).map((k) => <Chip key={k} selected={filter === k} onPress={() => setFilter(k)}>{en.live.filters[k]}</Chip>)}
        </Row>
      </Settle>
      <View style={{ marginTop: stack.block, gap: stack.section, paddingBottom: posts.length ? stack.section : 0 }}>
        {posts.map((p) => <UploadCard key={p.id} p={p} />)}
      </View>
    </View>
  );
  return (
    <>
      {/* One post per row, windowed (FlashList): a feed of 4:5 photos is the heaviest list in the app. */}
      <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
        <FlashList
          style={{ flex: 1 }}
          data={q.data ?? []}
          keyExtractor={(p) => p.id}
          extraData={[playing, liked, dataSaver]}
          renderItem={({ item: p }) => (
            <Post p={p} playing={playing === p.id} dataSaver={dataSaver} liked={!!liked[p.id]} onLike={() => toggleLike(p.id)}
              onPlay={() => setPlaying(playing === p.id ? undefined : p.id)} onReport={() => setReport(p.id)} />
          )}
          ItemSeparatorComponent={PostGap}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <Async q={q} skeleton={<RowsSkeleton rows={2} height={420} />} empty={(list) => list.length || posts.length ? null : <EmptyState title={en.live.noPosts} body={en.live.noPostsBody} action={en.live.post} onAction={() => router.push(href("/post/new"))} />}>
              {() => null}
            </Async>
          }
          contentContainerStyle={{ paddingTop: insets.top + space[3], paddingBottom: pad, paddingHorizontal: gutter }}
          onScroll={onScroll}
          scrollEventThrottle={32}
          showsVerticalScrollIndicator={false}
        />
      </Screen>
      {toast && (
        <View pointerEvents="box-none" style={{ position: "absolute", left: space[4], right: space[4], bottom: pad }}>
          <Toast tone="success" onDismiss={() => setToast(undefined)}>{toast}</Toast>
        </View>
      )}
      <BottomSheet open={!!report} onClose={() => setReport(undefined)} title={en.live.report} closeLabel={en.menu.close}>
        <View style={{ gap: space[2], paddingBottom: space[2] }}>
          {en.live.reportReasons.map((r) => (
            <Button key={r} variant="secondary" size="m" onPress={() => { setReport(undefined); setToast(en.live.reportDone); }}>{r}</Button>
          ))}
        </View>
      </BottomSheet>
    </>
  );
}

/** A post with the double-tap like laid over it, the "tap to play" line on cellular, and the ⋯ for Report. */
function Post({ p, playing, dataSaver, liked, onLike, onPlay, onReport }: { p: FeedPostFixture; playing: boolean; dataSaver: boolean; liked: boolean; onLike: () => void; onPlay: () => void; onReport: () => void }) {
  const [w, setW] = useState(0);
  const burst = useSharedValue(0);
  const fire = () => {
    buzz("light");
    if (!liked) onLike();
    burst.value = withSequence(withTiming(1, { duration: dur.change, easing: ease, reduceMotion: ReduceMotion.System }), withTiming(0, { duration: dur.enter, easing: ease, reduceMotion: ReduceMotion.System }));
  };
  const tap = Gesture.Tap().numberOfTaps(2).maxDelay(260).onEnd(() => runOnJS(fire)());
  const heart = useAnimatedStyle(() => ({ opacity: burst.value, transform: [{ scale: 0.7 + 0.3 * burst.value }] }));
  const arena = arenaOf(p.arenaId);
  // The media sits under a 40 pt header and a 16 pt gap, 4:5 of the width: the play line goes just above its foot.
  const mediaBottom = 40 + space[4] + (w * 5) / 4;
  return (
    <GestureDetector gesture={tap}>
      <View onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}>
        <FeedPost user={p.user} arena={arena ? arenaName(arena) : ""} time={`${when(p.at)} · ${clock(p.at)}`} media={p.media} caption={p.caption} likes={p.likes + (liked ? 1 : 0)}
          onShare={() => shareThing(shareFor.post(p) ?? shareFallback("post"))} onPlay={onPlay} />
        <View style={{ position: "absolute", top: -2, right: -space[3] }}>
          <IconButton icon="more" label={en.live.more} tone="plain" onPress={onReport} />
        </View>
        {p.media.kind === "video" && w > 0 && (
          <View pointerEvents="none" style={{ position: "absolute", left: space[4], top: mediaBottom - 44 }}>
            <Row style={{ gap: space[2], minHeight: 32, paddingHorizontal: space[3], borderRadius: radius.pill, backgroundColor: c.surface.scrim }}>
              {playing ? <StatusSymbol status="live" size={12} pulse /> : null}
              <T v="label">{playing ? en.live.playing : dataSaver ? en.live.tapToPlay(megabytes(p.media.bytes)) : en.feed.play}</T>
            </Row>
          </View>
        )}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", left: w / 2 - 36, top: 40 + space[4] + (w * 5) / 8 - 36, width: 72, height: 72, borderRadius: 36, backgroundColor: c.surface.scrim, alignItems: "center", justifyContent: "center" }, heart]}>
          <Icon name="heart" size={32} color={c.status.live.fg} />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/** Your own post on its way up: thumbnail, caption, a thin progress line, then the moderation note or Retry. */
function UploadCard({ p }: { p: LocalPost }) {
  const arena = arenaOf(p.arenaId);
  const bar = useAnimatedStyle(() => ({ transform: [{ scaleX: withTiming(p.progress, { duration: dur.change, easing: ease }) }] }), [p.progress]);
  return (
    <Animated.View entering={fadeIn(dur.enter)} exiting={fadeOut(dur.change)} layout={settle()}
      style={{ flexDirection: "row", gap: space[4], padding: space[4], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <Image source={photoUri(p.photo, 56)} alt="" accessible={false} style={{ width: 56, height: 70, borderRadius: radius.xs }} contentFit="cover" />
      <View style={{ flex: 1, gap: space[2], justifyContent: "center" }}>
        <T v="body" numberOfLines={1}>{p.caption || (arena ? arenaName(arena) : "")}</T>
        {p.status === "uploading" && (
          <>
            <View style={{ height: 2, borderRadius: 1, backgroundColor: c.surface.raised, overflow: "hidden" }}>
              <Animated.View style={[{ height: 2, width: "100%", backgroundColor: c.text.primary, transformOrigin: "left" }, bar]} />
            </View>
            <T v="caption" tone="secondary">{en.live.uploading}</T>
          </>
        )}
        {p.status === "checking" && <T v="caption" tone="secondary">{en.live.checking}</T>}
        {p.status === "live" && <Row style={{ gap: space[1] }}><Icon name="check" size={16} color={c.status.live.fg} /><T v="caption" tone="secondary">{en.feed.likes(0)}</T></Row>}
        {p.status === "failed" && (
          <Row style={{ gap: space[3] }}>
            <T v="caption" tone="error" style={{ flex: 1 }}>{en.live.failed}</T>
            <Press onPress={() => { useFeedLocal.getState().update(p.id, { status: "uploading", progress: 0 }); startUpload(p.id); }} style={{ minHeight: 44, justifyContent: "center" }}><T v="label">{en.actions.retry}</T></Press>
          </Row>
        )}
      </View>
    </Animated.View>
  );
}
