// P09 Arena detail: the photos first, then trust (name, rating, policy), then a taste of today's hours, and See times
// always in reach. The hero parallaxes under the content; a solid title bar fades in once the photo has scrolled away.
import { useMemo, useRef, useState, type ComponentRef } from "react";
import { Linking, Platform, ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { G, Path } from "react-native-svg";
import Animated, { Extrapolation, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useReducedMotion, useSharedValue } from "react-native-reanimated";
import { useQueries, useQuery } from "@tanstack/react-query";
import { ApiError, type Arena, type Slot } from "@arena/api";
import { PinMark, svgA11y } from "@arena/brand/native";
import { en, statusLine } from "@arena/copy";
import { AMENITY_ICON } from "@arena/icons";
import { arenaName, clock, day, km, naira, rating as fmtRating, time } from "@arena/format";
import { shareFor, showcase } from "@arena/mocks";
import { palette } from "@arena/tokens";
import { ArenaRow, Avatar, Banner, BottomSheet, Button, c, CourtLines, dur, ease, EmptyState, fadeIn, Glass, gutter, Icon, IconButton, imageFade, photoUri, PolicyBadge, Press, radius, RatingStars, Row, ROW_INSET, Rows, Skeleton, SlotChip, space, stack, StatusBadge, T, Toast, useNow } from "@arena/ui-native";
import { api } from "@/lib/api";
import { keys } from "@/lib/query";
import { useApp } from "@/lib/store";
import { useScenarios } from "@/dev/ScenarioSheet";
import { Screen, useBottomPad } from "@/features/shared/Screen";
import { useRequireSession } from "@/features/auth/session";
import { BottomBar } from "@/features/book/BottomBar";
import { ownerContact, reviews } from "./data";
import { useRefetchOnScenario } from "@/features/home/refetch";
import { useGoBack } from "@/features/shared/actions";
import { shareThing } from "@/features/share";
import { ReviewList } from "@/features/account/sheets";

const BAR_H = 56;
const POLICY_HOURS = { flexible: 2, moderate: 24, strict: 48 } as const;

function Label({ children }: { children: string }) {
  return <T v="label" tone="secondary">{children}</T>;
}

/** A small Night map with the pin on it: tap for directions. */
function Where({ a, onPress }: { a: Arena; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={`${a.address}. ${en.actions.directions}`} style={{ height: 120, borderRadius: radius.md, overflow: "hidden", backgroundColor: c.surface.map, alignItems: "center", justifyContent: "center" }}>
      <Svg style={StyleSheet.absoluteFill} viewBox="0 0 342 120" preserveAspectRatio="xMidYMid slice" {...svgA11y()}>
        <G fill="none" stroke={palette.green[700]} strokeLinecap="round">
          <Path d="M-10 70C80 60 180 90 360 60" strokeWidth={5} />
          <Path d="M120-10C110 40 140 90 130 130" strokeWidth={3} opacity={0.7} />
          <Path d="M-10 28C100 22 220 40 360 20" strokeWidth={3} opacity={0.7} />
          <Path d="M250-10C240 50 270 90 260 130" strokeWidth={3} opacity={0.7} />
        </G>
      </Svg>
      <PinMark size={44} sport={a.sport} status={a.status} />
    </Press>
  );
}

export function ArenaDetail({ id }: { id: string }) {
  const router = useRouter();
  const goBack = useGoBack("/explore");
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const padBottom = useBottomPad("bar");
  const session = useApp((s) => s.session);
  const sc = useScenarios();
  const requireSession = useRequireSession();
  useRefetchOnScenario();
  // The photo covers 65 % of the screen (owner, 19 Dec 2026: "the hero image for arena profle should cover 65% of the screen").
  const HERO = Math.round(height * 0.65);

  const arena = useQuery({ queryKey: keys.arena(id), queryFn: () => api().arenas.get(id) });
  const a = arena.data;
  const avail = useQuery({ queryKey: keys.availability(id, showcase.TODAY, 60), queryFn: () => api().arenas.availability(id, showcase.TODAY, 60), enabled: !!a && a.status !== "closed" });
  const me = useQuery({ queryKey: keys.me, queryFn: () => api().auth.me(), enabled: !!session });
  const siblings = useQueries({ queries: (a?.siblings ?? []).map((s) => ({ queryKey: keys.arena(s.id), queryFn: () => api().arenas.get(s.id) })) });

  const [photo, setPhoto] = useState(0);
  const [policySheet, setPolicySheet] = useState(false);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState<string | undefined>();
  const [allReviews, setAllReviews] = useState(false);

  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => { y.value = e.contentOffset.y; });
  // Scroll-linked motion does not go through Reanimated's reduce-motion option, so the parallax and the overscroll stretch are
  // gated here: under reduce motion the photo scrolls with the page, still.
  const still = useReducedMotion();
  const hero = useAnimatedStyle(() => (still ? {} : {
    transform: [
      { translateY: interpolate(y.value, [-HERO, 0, HERO], [-HERO / 2, 0, HERO * 0.4]) },
      { scale: interpolate(y.value, [-HERO, 0], [2, 1], Extrapolation.CLAMP) },
    ],
  }));
  // The photo arrows fade as the page scrolls, so they never slide under the top bar's buttons.
  const arrows = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [0, HERO * 0.2], [1, 0], Extrapolation.CLAMP) }));
  const bar = useAnimatedStyle(() => ({ opacity: interpolate(y.value, [HERO - BAR_H - insets.top - 48, HERO - BAR_H - insets.top], [0, 1], Extrapolation.CLAMP) }));

  const code = arena.error instanceof ApiError ? arena.error.code : arena.error ? "server_error" : undefined;
  const offline = sc.has("offline") && !!a;
  const now = useNow(60_000);
  const blocked = sc.has("blocked_by_arena") || (me.data?.standing.blockedByArenaIds.includes(id) ?? false);
  const todaySlots = useMemo<Slot[]>(() => (avail.data ?? []).filter((s) => s.state !== "past").slice(0, 8), [avail.data]);
  const freeToday = todaySlots.some((s) => s.state === "free");
  const contact = a ? ownerContact(a) : undefined;

  const seeTimes = () => { if (requireSession(`/arena/${id}/times`)) router.push(`/arena/${id}/times`); };
  const directions = () => a && void Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${a.location.lat},${a.location.lng}`);
  const call = () => contact && void Linking.openURL(`tel:${contact.phone}`);
  const whatsapp = () => contact && void Linking.openURL(`https://wa.me/${contact.whatsapp}`);
  const onPage = (e: NativeSyntheticEvent<NativeScrollEvent>) => setPhoto(Math.round(e.nativeEvent.contentOffset.x / width));
  // Swipe on phones; on the web (a mouse can't swipe) two arrows step the photos (owner, 19 Dec 2026: "no way to see the
  // rest of the pictures").
  const gallery = useRef<ComponentRef<typeof ScrollView>>(null);
  const goPhoto = (i: number) => {
    const n = Math.max(0, Math.min((a?.photos.length ?? 1) - 1, i));
    gallery.current?.scrollTo({ x: n * width, animated: true });
    setPhoto(n);
  };

  const tomorrow = new Date(Date.parse(`${showcase.TODAY}T12:00:00+01:00`) + 864e5).toISOString();

  return (
    <Screen scroll={false} gutters={false} top={false} style={{ paddingBottom: 0 }}>
      {code && !a ? (
        <View style={{ flex: 1, justifyContent: "center" }}>
          <EmptyState title={en.errors[code]} action={en.actions.retry} onAction={() => void arena.refetch()} />
        </View>
      ) : (
        <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: padBottom }}>
          {/* Hero: swipe the photos; the whole block parallaxes under the content. */}
          <Animated.View style={[{ height: HERO, backgroundColor: c.surface.base }, hero]}>
            {!a ? <Skeleton height={HERO} radius={0} /> : a.photos.length ? (
              <ScrollView ref={gallery} horizontal pagingEnabled showsHorizontalScrollIndicator={false} onScroll={onPage} scrollEventThrottle={32} onMomentumScrollEnd={onPage} accessibilityLabel={en.core.arena.gallery}>
                {a.photos.map((p) => <Image key={p.url} source={photoUri(p.url)} accessibilityLabel={p.alt} style={{ width, height: HERO }} contentFit="cover" transition={imageFade()} placeholder={p.thumbhash ? { thumbhash: p.thumbhash } : undefined} />)}
              </ScrollView>
            ) : (
              <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: space[3] }}>
                <CourtLines width={160} />
                <T v="caption" tone="secondary">{en.arena.noPhotos}</T>
              </View>
            )}
            {a && a.status === "live" && (
              <Press onPress={() => router.push("/live")} style={{ position: "absolute", left: gutter, bottom: space[4] - (44 - 40) / 2, minHeight: 44, justifyContent: "center" }}>
                <StatusBadge status="live" size="full" tone="inverse">{statusLine(a)}</StatusBadge>
              </Press>
            )}
            {a && a.photos.length > 1 && Platform.OS === "web" && (
              <Animated.View pointerEvents="box-none" style={[StyleSheet.absoluteFill, arrows]}>
                {photo > 0 && <View style={{ position: "absolute", left: gutter, top: HERO / 2 - 22 }}><IconButton icon="back" tone="glass" label={en.core.arena.prevPhoto} onPress={() => goPhoto(photo - 1)} /></View>}
                {photo < a.photos.length - 1 && <View style={{ position: "absolute", right: gutter, top: HERO / 2 - 22 }}><IconButton icon="chevron" tone="glass" label={en.core.arena.nextPhoto} onPress={() => goPhoto(photo + 1)} /></View>}
              </Animated.View>
            )}
            {a && a.photos.length > 1 && (
              <Glass variant="control" style={{ position: "absolute", right: gutter, bottom: space[4], height: 32, paddingHorizontal: space[3], justifyContent: "center" }}>
                <T v="caption" style={{ fontVariant: ["tabular-nums"] }}>{en.core.arena.photo(photo + 1, a.photos.length)}</T>
              </Glass>
            )}
          </Animated.View>

          <View style={{ backgroundColor: c.surface.canvas, paddingHorizontal: gutter, paddingTop: stack.group, gap: stack.block }}>
            {offline && <Banner tone="offline">{en.offline.banner(clock(new Date(arena.dataUpdatedAt || now).toISOString()))}</Banner>}
            {!a ? (
              <View style={{ gap: stack.item }} aria-busy>
                <Skeleton width="70%" height={28} />
                <Skeleton width="45%" height={16} />
                <Skeleton width="30%" height={16} />
              </View>
            ) : (
              <>
                <View style={{ gap: stack.item }}>
                  <View style={{ gap: stack.pair }}>
                    <Row style={{ gap: space[2] }}>
                      <T v="titleL" style={{ flexShrink: 1 }}>{arenaName(a)}</T>
                      {a.verified && <Icon name="verified" size={20} color={c.text.secondary} />}
                    </Row>
                    <Row style={{ gap: space[1.5], flexWrap: "wrap" }}>
                      <T v="caption" tone="secondary">{a.area}{a.distanceKm !== undefined ? ` · ${km(a.distanceKm)}` : ""} ·</T>
                      <Icon name="star" size={16} />
                      <T v="label">{fmtRating(a.rating.avg)}</T>
                      <T v="caption" tone="secondary">({a.rating.count})</T>
                    </Row>
                  </View>
                  <StatusBadge status={a.status} pulse={a.status === "live"}>{statusLine(a)}</StatusBadge>
                </View>

                <View style={{ gap: stack.pair }}>
                  <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{en.arena.from(naira(a.priceWeekday.amount))}{en.arena.perHour}</T>
                  <T v="caption" tone="secondary">{en.core.arena.weekends(naira(a.priceWeekend.amount))} · {en.core.arena.buffer(a.bufferMinutes)}</T>
                </View>

                <View style={{ padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
                  <PolicyBadge name={en.policyName[a.cancellationPreset]} line={en.policy[a.cancellationPreset]} infoLabel={en.core.arena.policyInfo} onInfo={() => setPolicySheet(true)} />
                  <View style={{ height: 1, backgroundColor: c.line.divider, marginVertical: space[4] }} />
                  <View style={{ gap: stack.pair }}>
                    <T v="bodyStrong">{a.paymentMode === "prepay" ? en.policy.prepay : en.policy.payAtVenue}</T>
                    {a.paymentMode === "prepay" && <T v="body" tone="secondary">{en.core.checkout.paystackWays}</T>}
                  </View>
                </View>

                {a.status !== "closed" && !blocked && (
                  <View style={{ gap: stack.item }}>
                    <Label>{en.core.arena.today}</Label>
                    {avail.isPending ? (
                      <Row style={{ gap: space[2] }}>{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} width={56} height={48} radius={radius.pill} />)}</Row>
                    ) : freeToday ? (
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: space[2] }}>
                        {todaySlots.map((s) => <SlotChip key={s.start} slot={s} onPress={seeTimes} onTaken={seeTimes} />)}
                      </ScrollView>
                    ) : (
                      <T v="body" tone="secondary">{en.core.arena.nothingToday}</T>
                    )}
                  </View>
                )}

                {siblings.length > 0 && siblings.every((q) => q.data) && (
                  <View style={{ gap: stack.item }}>
                    <Label>{en.arena.alsoHere}</Label>
                    <Rows inset={ROW_INSET}>
                      {siblings.map((q) => <ArenaRow key={q.data!.id} arena={q.data!} onOpen={() => router.push(`/arena/${q.data!.id}`)} />)}
                    </Rows>
                  </View>
                )}

                {a.amenities.length > 0 && (
                  <View style={{ gap: stack.item }}>
                    <Label>{en.core.arena.whatsHere}</Label>
                    <Row style={{ flexWrap: "wrap" }}>
                      {a.amenities.map((x) => (
                        <Row key={x} style={{ width: "50%", minHeight: 44, gap: space[3] }}>
                          <Icon name={AMENITY_ICON[x]} size={20} color={c.text.secondary} />
                          <T v="body" style={{ flexShrink: 1 }}>{en.amenity[x]}</T>
                        </Row>
                      ))}
                    </Row>
                  </View>
                )}

                <View style={{ gap: stack.item }}>
                  <Label>{en.core.arena.where}</Label>
                  <Where a={a} onPress={directions} />
                  <T v="body" tone="secondary">{a.address}</T>
                  <Row><Button variant="secondary" size="s" full={false} icon="location" onPress={directions}>{en.actions.directions}</Button></Row>
                </View>

                <View style={{ gap: stack.item }}>
                  <Label>{en.core.arena.runBy}</Label>
                  <Row style={{ gap: space[4] }}>
                    <Avatar name={a.owner.name} size={44} />
                    <View style={{ flex: 1, gap: stack.pair }}>
                      <Row style={{ gap: space[1.5] }}>
                        <T v="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>{a.owner.name}</T>
                        {a.owner.verified && <Icon name="verified" size={16} color={c.text.secondary} />}
                      </Row>
                      <T v="caption" tone="secondary">{en.core.arena.repliesIn(contact!.repliesIn)}</T>
                    </View>
                  </Row>
                  <Row style={{ gap: space[2] }}>
                    <Button variant="secondary" size="s" full={false} onPress={call}>{en.core.arena.call}</Button>
                    <Button variant="secondary" size="s" full={false} onPress={whatsapp}>{en.core.arena.whatsapp}</Button>
                  </Row>
                </View>

                <View style={{ gap: stack.item }}>
                  <Label>{en.core.arena.reviews}</Label>
                  {a.rating.count === 0 ? <T v="body" tone="secondary">{en.emptyStates.arenaReviews}</T> : (
                    <>
                      <Row style={{ gap: space[3], alignItems: "baseline" }}>
                        <T v="titleM" style={{ fontVariant: ["tabular-nums"] }}>{fmtRating(a.rating.avg)}</T>
                        <RatingStars value={a.rating.avg} label={en.arena.rating(fmtRating(a.rating.avg), a.rating.count)} />
                        <T v="caption" tone="secondary">{en.arena.rating(fmtRating(a.rating.avg), a.rating.count).split(" · ")[1]}</T>
                      </Row>
                      <Rows pad={space[4]}>
                        {reviews(a).map((r) => (
                          <View key={r.name} style={{ gap: stack.pair }}>
                            <Row style={{ justifyContent: "space-between" }}>
                              <T v="bodyStrong">{r.name}</T>
                              <T v="caption" tone="secondary">{r.when}</T>
                            </Row>
                            <T v="body" tone="secondary">{r.text}</T>
                          </View>
                        ))}
                      </Rows>
                      <Press onPress={() => setAllReviews(true)} accessibilityRole="link" style={{ minHeight: 44, justifyContent: "center", alignSelf: "flex-start" }}>
                        <T v="label" tone="link">{en.core.arena.seeAllReviews(a.rating.count)}</T>
                      </Press>
                    </>
                  )}
                </View>
              </>
            )}
          </View>
        </Animated.ScrollView>
      )}

      {/* The floating controls, and the solid bar that fades in behind them once the photo has gone. */}
      <View pointerEvents="box-none" style={{ position: "absolute", top: 0, left: 0, right: 0, paddingTop: insets.top, height: insets.top + BAR_H }}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: c.surface.canvas }, bar]} />
        <Row style={{ height: BAR_H, paddingHorizontal: space[3], gap: space[3] }}>
          <Glass variant="control"><IconButton icon="back" label={en.actions.back} tone="plain" onPress={goBack} /></Glass>
          <Animated.View style={[{ flex: 1 }, bar]}><T v="titleM" numberOfLines={1}>{a ? arenaName(a) : ""}</T></Animated.View>
          <Glass variant="control"><IconButton icon="heart" label={saved ? en.arena.saved : en.arena.save} tone="plain" selected={saved} color={saved ? c.status.live.fg : c.text.primary} onPress={() => { setSaved((s) => !s); if (!saved) setToast(en.arena.saved); }} /></Glass>
          <Glass variant="control"><IconButton icon="share" label={en.actions.share} tone="plain" onPress={() => a && shareThing(shareFor.arena(a))} /></Glass>
        </Row>
      </View>

      {a && (
        <BottomBar>
          {blocked ? (
            <T v="body" tone="secondary" style={{ textAlign: "center", paddingVertical: space[3] }}>{en.core.arena.cantBook}</T>
          ) : a.status === "closed" ? (
            <Row style={{ justifyContent: "space-between", gap: space[4] }}>
              <View style={{ flex: 1, gap: stack.pair }}>
                <StatusBadge status="closed">{en.status.closed}</StatusBadge>
                <T v="caption" tone="secondary">{en.status.opens(`${day(tomorrow)} ${time(a.openFrom)}`)}</T>
              </View>
              <Button variant="secondary" size="m" full={false} onPress={() => setToast(en.core.arena.notified)}>{en.core.arena.notifyMe}</Button>
            </Row>
          ) : a.status === "ask" ? (
            <Row style={{ gap: space[3] }}>
              <View style={{ flex: 1 }}><Button variant="secondary" size="m" onPress={call}>{en.core.arena.call}</Button></View>
              <View style={{ flex: 1 }}><Button variant="go" size="m" onPress={whatsapp}>{en.core.arena.whatsapp}</Button></View>
            </Row>
          ) : (
            <Row style={{ justifyContent: "space-between", gap: space[4] }}>
              <View style={{ gap: stack.pair }}>
                <T v="caption" tone="secondary">{en.arena.from("").trim()}</T>
                <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{naira(a.priceWeekday.amount)}{en.arena.perHour}</T>
              </View>
              <Button variant="go" full={false} onPress={seeTimes}>{en.core.arena.seeTimes}</Button>
            </Row>
          )}
        </BottomBar>
      )}

      {toast && (
        <Animated.View entering={fadeIn(dur.change)} style={{ position: "absolute", left: space[3], right: space[3], bottom: insets.bottom + space[3] + 88 + space[3] }}>
          <Toast tone="success" onDismiss={() => setToast(undefined)}>{toast}</Toast>
        </Animated.View>
      )}

      {a && (
        <BottomSheet open={policySheet} onClose={() => setPolicySheet(false)} title={en.core.arena.policyInfo} closeLabel={en.menu.close}>
          <View style={{ gap: stack.group, paddingBottom: space[2] }}>
            <PolicyBadge name={en.policyName[a.cancellationPreset]} line={en.policy[a.cancellationPreset]} infoLabel="" />
            <T v="body" tone="secondary">
              {a.cancellationPreset === "strict" ? en.core.arena.policyExampleStrict(naira(a.priceWeekday.amount)) : en.core.arena.policyExample(POLICY_HOURS[a.cancellationPreset], naira(a.priceWeekday.amount))}
            </T>
          </View>
        </BottomSheet>
      )}

      {a && (
        <BottomSheet open={allReviews} onClose={() => setAllReviews(false)} title={en.core.arenaReviews(a.rating.count)} closeLabel={en.menu.close}>
          <ScrollView style={{ maxHeight: 480 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: stack.group }}>
            <Row style={{ gap: space[3], alignItems: "baseline" }}>
              <T v="titleM" style={{ fontVariant: ["tabular-nums"] }}>{fmtRating(a.rating.avg)}</T>
              <RatingStars value={a.rating.avg} label={en.arena.rating(fmtRating(a.rating.avg), a.rating.count)} />
            </Row>
            <ReviewList items={reviews(a)} />
          </ScrollView>
        </BottomSheet>
      )}
    </Screen>
  );
}
void ease;
