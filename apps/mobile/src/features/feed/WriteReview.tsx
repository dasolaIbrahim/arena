// P23 Write a review: only after you've played there. Big stars, a few quick words, a comment if you want, Post.
import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import type { Booking } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, day } from "@arena/format";
import { Button, Chip, EmptyState, Icon, Input, RatingStars, T, buzz, c, space, stack } from "@arena/ui-native";
import { keys } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, BottomBar, ChipRow, Headline, RowsSkeleton, Settle, Shell, useScenarioParam } from "@/features/bookings/lib";
import { getBooking } from "@/features/bookings/data";
import { useGoBack } from "@/features/shared/actions";

const played = (b: Booking) => !!b.checkIn.checkedInAt || b.status === "completed";

export function WriteReviewScreen({ bookingId }: { bookingId: string }) {
  useScenarioParam();
  const router = useRouter();
  const goBack = useGoBack("/bookings");
  const q = useQuery({ queryKey: keys.booking(bookingId), queryFn: () => getBooking(bookingId) });
  const [rating, setRating] = useState(0);
  const [tags, setTags] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [photo, setPhoto] = useState(false);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const post = () => {
    // TODO(api): POST /reviews { bookingId, rating, tags, comment, photo }.
    setSending(true);
    setTimeout(() => { setSending(false); setDone(true); buzz("success"); }, 700);
  };
  const b = q.data;
  const bar = !b || !played(b) ? undefined : done
    ? <BottomBar><Button variant="go" onPress={goBack}>{en.actions.done}</Button></BottomBar>
    : <BottomBar><Button variant="go" loading={sending} disabled={rating === 0} onPress={post}>{en.live.postReview}</Button></BottomBar>;
  return (
    <Shell bar={bar}>
      <Screen bottom={bar ? "bar" : "none"}>
        <TopBar onBack="router" />
        <Async q={q} skeleton={<RowsSkeleton rows={2} />}>
          {(b) => {
            if (!played(b)) return <EmptyState title={en.emptyStates.review.title} body={en.live.notYet} action={en.actions.back} onAction={goBack} />;
            if (done) {
              return (
                <Settle style={{ gap: stack.block, paddingTop: space[6] }}>
                  <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}><Icon name="check" size={24} /></View>
                  <Headline style={{ marginTop: 0, marginBottom: 0 }}>{en.live.reviewed}</Headline>
                  <T v="body" tone="secondary">{arenaName(b.arena)} · {day(b.start)}</T>
                </Settle>
              );
            }
            return (
              <Settle style={{ gap: stack.block }}>
                <View style={{ gap: stack.pair }}>
                  <Headline style={{ marginBottom: 0 }}>{en.live.reviewFor(b.arena.name)}</Headline>
                  <T v="body" tone="secondary">{arenaName(b.arena)} · {day(b.start)}</T>
                </View>
                <View style={{ gap: stack.item }}>
                  <T v="label" tone="secondary">{en.live.rating}</T>
                  <RatingStars value={rating} onChange={(v) => { buzz("light"); setRating(v); }} size={24} label={en.live.rating} />
                </View>
                <ChipRow>
                  {en.live.tags.map((t) => <Chip key={t} selected={tags.includes(t)} onPress={() => setTags((s) => (s.includes(t) ? s.filter((x) => x !== t) : [...s, t]))}>{t}</Chip>)}
                </ChipRow>
                <Input label={en.live.comment} placeholder={en.live.commentHint} value={comment} onChangeText={setComment} multiline />
                <Button variant="secondary" size="m" icon={photo ? "check" : "camera"} full={false} onPress={() => setPhoto((v) => !v)}>{photo ? en.strike.photoAdded : en.strike.addPhoto}</Button>
              </Settle>
            );
          }}
        </Async>
      </Screen>
    </Shell>
  );
}
