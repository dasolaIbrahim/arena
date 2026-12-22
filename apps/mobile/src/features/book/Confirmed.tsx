// P12 Booking confirmed: the matchday ticket rises on Night, a short chalk burst, three ways to get there, Done.
import { useEffect, useRef } from "react";
import { Linking, View } from "react-native";
import { useRouter } from "expo-router";
import { useQuery } from "@tanstack/react-query";
import Animated, { FadeIn } from "react-native-reanimated";
import { ApiError, type Booking } from "@arena/api";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { arenaName, clock, when } from "@arena/format";
import { Button, EmptyState, Icon, MatchdayTicket, Press, Rise, Row, Skeleton, T, buzz, c, dur, ease, radius, space, stack } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys, queryClient } from "@/lib/query";
import { BarScreen } from "./BottomBar";
import { Confetti } from "./Confetti";
import { shareText } from "@/features/shared/actions";

const gcal = (d: string) => d.replace(/[-:]|\.\d{3}/g, "");

export function Confirmed({ id }: { id: string }) {
  const router = useRouter();
  const booking = useQuery({ queryKey: keys.booking(id), queryFn: () => api().bookings.get(id), initialData: () => queryClient.getQueryData<Booking>(keys.booking(id)) });
  const b = booking.data;
  const arena = useQuery({ queryKey: keys.arena(b?.arena.id ?? ""), queryFn: () => api().arenas.get(b!.arena.id), enabled: !!b });
  const buzzed = useRef(false);
  useEffect(() => { if (b && !buzzed.current) { buzzed.current = true; buzz("success"); } }, [b]);
  const code = booking.error instanceof ApiError ? booking.error.code : booking.error ? "server_error" : undefined;

  const team = b?.bookedFor.kind === "team" ? b.bookedFor.team : undefined;
  const whenLine = b ? `${when(b.start)}, ${clock(b.start)}` : "";
  const share = () => b && void shareText(team ? en.core.confirmed.shareTeam(team.name, arenaName(b.arena), whenLine) : en.core.confirmed.share(arenaName(b.arena), whenLine));
  const directions = () => arena.data && void Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${arena.data.location.lat},${arena.data.location.lng}`);
  const calendar = () => b && void Linking.openURL(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(en.core.confirmed.calendarTitle(arenaName(b.arena)))}&dates=${gcal(b.start)}/${gcal(b.end)}&location=${encodeURIComponent(arena.data?.address ?? b.arena.area)}`);

  const actions: ReadonlyArray<{ label: string; a11y?: string; icon: IconName; go: () => void }> = [
    { label: en.core.confirmed.calendar, a11y: en.core.confirmed.calendarLabel, icon: "calendar", go: calendar },
    { label: en.actions.directions, icon: "location", go: directions },
    { label: en.actions.share, icon: "share", go: share },
  ];

  const bar = (
    <>
        <Button variant="go" onPress={() => router.replace("/bookings")}>{en.actions.done}</Button>
    </>
  );

  return (
    <BarScreen bar={bar}>
      <View style={{ marginTop: stack.group, gap: stack.block }}>
        {/* The headline belongs to a booking we can show; an error stands alone (QA 22 Dec 2026). */}
        {!(code && !b) && <T v="displayM" accessibilityRole="header">{en.core.confirmed.title}</T>}
        {code && !b ? (
          <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void booking.refetch()} />
        ) : !b ? (
          <Skeleton height={360} radius={radius.lg} />
        ) : (
          <>
            <View>
              <Rise from={space[12]}>
                <MatchdayTicket booking={b} />
              </Rise>
              <Confetti play />
            </View>

            {team && (
              <Animated.View entering={FadeIn.delay(dur.enter).duration(dur.change)} style={{ flexDirection: "row", alignItems: "center", gap: space[3], padding: space[4], borderRadius: radius.md, backgroundColor: c.surface.base }}>
                <Icon name="team" size={20} color={c.text.secondary} />
                <View style={{ flex: 1, gap: stack.pair }}>
                  <T v="caption" tone="secondary">{en.ticket.team}</T>
                  <T v="bodyStrong">{team.name} · {en.core.checkout.players(team.members)}</T>
                </View>
              </Animated.View>
            )}

            <Animated.View entering={FadeIn.delay(dur.enter).duration(dur.change)} style={{ gap: stack.group }}>
              <Row style={{ justifyContent: "space-around" }}>
                {actions.map((x) => (
                  <Press key={x.label} onPress={x.go} accessibilityLabel={x.a11y ?? x.label} style={{ alignItems: "center", gap: stack.item, width: 96 }}>
                    <View style={{ width: 56, height: 56, borderRadius: radius.pill, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
                      <Icon name={x.icon} size={24} />
                    </View>
                    <T v="caption" numberOfLines={1}>{x.label}</T>
                  </Press>
                ))}
              </Row>
              <T v="caption" tone="secondary" style={{ textAlign: "center" }}>{en.core.confirmed.checkInNote(clock(b.checkIn.opensAt))}</T>
            </Animated.View>
          </>
        )}
      </View>

    </BarScreen>
  );
}
