// P15 Check-in: the radar (docs/05 §6). The pitch in the centre, the 200 m ring, your dot coming in; inside the ring the
// ring turns Signal and the hold unlocks; let go at the end and you're live. Every other state is calm words under the
// same radar: too early (a countdown), too far, closed, location off, a weak signal. Never a red screen.
// TODO(api): real coordinates come from expo-location (not installed yet); the demo walks the distance in from 640 m.
import { useEffect, useRef, useState } from "react";
import { Linking, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { Booking } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, clock, clockRange, countdown } from "@arena/format";
import { HERE, OWNER_CONTACT } from "@arena/mocks";
import { Button, CheckInRadar, HoldButton, T, buzz, space, stack, type RadarState } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { keys, queryClient } from "@/lib/query";
import { Screen, TopBar } from "@/features/shared/Screen";
import { Async, Headline, TicketSkeleton, one, Settle, useScenarioNow, useScenarioParam } from "./lib";
import { checkInBooking, getBooking } from "./data";

type Phase = "locating" | "weak" | "denied" | "early" | "closed" | "far" | "near" | "live";
const RING_M = 200;
/** The demo walk: from 640 m to 120 m in a few steps, the way a player crossing the car park would read. */
const WALK = [640, 540, 430, 320, 240, 180, 150, 120];

export function CheckInScreen({ id }: { id: string }) {
  useScenarioParam();
  const q = useQuery({ queryKey: keys.booking(id), queryFn: () => getBooking(id) });
  return (
    <Screen bottom="none">
      <TopBar onBack="router" />
      <Async q={q} skeleton={<TicketSkeleton />}>{(b) => <Radar b={b} />}</Async>
    </Screen>
  );
}

function Radar({ b }: { b: Booking }) {
  const router = useRouter();
  const on = useScenarios();
  const { gps } = useLocalSearchParams<{ gps?: string }>();
  const now = useScenarioNow(b, 1000);
  const opens = Date.parse(b.checkIn.opensAt);
  const closes = Date.parse(b.checkIn.closesAt);
  const [distance, setDistance] = useState<number>();
  const [located, setLocated] = useState(false);
  const [weak, setWeak] = useState(false);
  const [live, setLive] = useState(b.status === "live" || !!b.checkIn.checkedInAt);
  const warned = useRef(false);

  const far = on.has("checkin_far");
  const phase: Phase = live ? "live" : on.has("location_denied") ? "denied" : now < opens ? "early" : now > closes ? "closed"
    : weak ? "weak" : !located || distance === undefined ? "locating" : distance > RING_M ? "far" : "near";

  // Locate, then walk in (or stay 2 km away in the far scenario; or never get a fix with ?gps=weak).
  useEffect(() => {
    if (phase !== "locating" && phase !== "far") return;
    if (one(gps) === "weak") { const t = setTimeout(() => setWeak(true), 1200); return () => clearTimeout(t); }
    let i = 0;
    const first = setTimeout(() => { setLocated(true); setDistance(far ? 2000 : WALK[0]); if (far) buzz("warning"); }, 1200);
    const walk = far ? undefined : setInterval(() => { i = Math.min(WALK.length - 1, i + 1); setDistance(WALK[i]); if (i === WALK.length - 1) clearInterval(walk); }, 420);
    return () => { clearTimeout(first); if (walk) clearInterval(walk); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [far, gps]);
  useEffect(() => { if (phase === "far" && distance === 2000 && !warned.current) { warned.current = true; } }, [phase, distance]);

  const checkIn = useMutation({
    mutationFn: () => checkInBooking(b, HERE),
    onSuccess: () => { setLive(true); void queryClient.invalidateQueries({ queryKey: ["bookings"] }); void queryClient.invalidateQueries({ queryKey: keys.booking(b.id) }); },
    onError: () => buzz("error"),
  });

  const name = b.arena.name;
  const radarState: RadarState = phase === "live" ? "live" : phase === "near" ? "near" : phase === "far" ? "far" : phase === "locating" ? "locating" : "off";
  // "from Court 1" only ever sits under a distance (QA 22 Dec 2026: it showed alone before the first fix). Before check-in
  // opens or after it closes the block under the radar says what to do, so the radar carries no line of its own.
  const caption = phase === "live" ? en.radar.liveNote(clockRange(b.start, b.end).split(" to ")[1] ?? "")
    : phase === "near" ? en.radar.inRange
    : phase === "far" ? en.radar.from(name)
    : phase === "locating" || phase === "weak" ? en.radar.locating
    : phase === "denied" ? en.radar.locationOff
    : "";

  return (
    <View style={{ flex: 1, gap: stack.block }}>
      <Settle i={0} style={{ gap: stack.pair }}>
        <Headline style={{ marginBottom: 0 }}>{phase === "live" ? en.checkIn.live(name) : en.radar.title}</Headline>
        <T v="body" tone="secondary">{arenaName(b.arena)} · {clockRange(b.start, b.end)}</T>
      </Settle>

      <Settle i={1} style={{ alignItems: "center", paddingVertical: space[4] }}>
        <CheckInRadar state={radarState} distanceM={phase === "early" || phase === "closed" || phase === "denied" || phase === "weak" ? undefined : distance} radiusM={RING_M} caption={caption} label={`${en.radar.title}, ${name}`} />
      </Settle>

      <Settle key={phase} i={2} style={{ marginTop: "auto", gap: stack.group, alignItems: "stretch" }}>
        {phase === "early" && (
          <View style={{ alignItems: "center", gap: stack.pair }}>
            {opens - now > 3_600_000 ? (
              <T v="bodyStrong">{en.checkIn.opensAt(clock(b.checkIn.opensAt))}</T>
            ) : (
              <>
                <T v="label" tone="secondary">{en.radar.opensIn}</T>
                <T v="scoreM">{countdown(opens - now)}</T>
              </>
            )}
            <T v="body" tone="secondary">{en.radar.remind}</T>
          </View>
        )}
        {phase === "closed" && (
          <>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{en.errors.checkin_closed}</T>
            <Button variant="secondary" icon="phone" onPress={() => void Linking.openURL(`tel:${OWNER_CONTACT.phone}`)}>{en.radar.callVenue}</Button>
          </>
        )}
        {phase === "denied" && (
          <>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{en.permission.location}</T>
            <Button variant="go" icon="location" onPress={() => void Linking.openSettings()}>{en.permission.locationAction}</Button>
          </>
        )}
        {phase === "weak" && (
          <>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{en.radar.weak}</T>
            <Button variant="secondary" icon="phone" onPress={() => void Linking.openURL(`tel:${OWNER_CONTACT.phone}`)}>{en.radar.callVenue}</Button>
          </>
        )}
        {phase === "far" && distance !== undefined && (
          <>
            <T v="body" tone="secondary" style={{ textAlign: "center" }}>{en.checkIn.tooFar(distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${distance} m`)}</T>
            <View style={{ alignSelf: "center" }}><HoldButton label={en.checkIn.hold} doneLabel={en.checkIn.live(name)} icon="scan" disabled /></View>
          </>
        )}
        {(phase === "near" || phase === "locating") && (
          <View style={{ alignSelf: "center" }}>
            <HoldButton label={en.checkIn.hold} doneLabel={en.checkIn.live(name)} icon="scan" disabled={phase !== "near" || checkIn.isPending} onComplete={() => checkIn.mutate()} />
          </View>
        )}
        {phase === "live" && <Button variant="go" icon="check" onPress={() => router.replace("/bookings")}>{en.radar.done}</Button>}
        {checkIn.isError && <T v="caption" tone="error" style={{ textAlign: "center" }}>{en.errors.server_error}</T>}
      </Settle>
    </View>
  );
}
