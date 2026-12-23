// Shared by the player's bookings, tournaments, feed and account screens (P13–P27): the async states, a scenario clock
// for the check-in states, small layout pieces (headline, grouped rows, bottom bar, settle-in) and the dev-only
// `?scenario=` hook the studio uses for screenshots (the Scenarios row in the Menu does the same by hand).
import { useMemo, type ComponentProps, type ReactNode } from "react";
import { View, type StyleProp, type TextStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLocalSearchParams, usePathname, useRouter, type Href } from "expo-router";
import type { UseQueryResult } from "@tanstack/react-query";
import { ApiError } from "@arena/api";
import { en } from "@arena/copy";
import { clock } from "@arena/format";
import type { IconName } from "@arena/icons";
import { SCENARIOS, scenarios, setScenarios, type Scenario } from "@arena/mocks";
import { Banner, EmptyState, Glass, Icon, Press, Rise, Rows, Skeleton, Switch, T, c, gutter, radius, space, stack, useNow } from "@arena/ui-native";
import { useScenarios } from "@/dev/ScenarioSheet";
import { queryClient } from "@/lib/query";
import { useApp } from "@/lib/store";

/** Routes built from ids, or owned by another builder: typed routes can't check them, so they pass through here. */
export const href = (path: string) => path as Href;
/** The first value of a route param. */
export const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/** A section settles in on mount: Rise (opacity and an 8 pt lift), sections 30 ms apart, six at most. Keeps its place in the layout. */
export function Settle({ i = 0, ...rest }: Omit<ComponentProps<typeof Rise>, "delay" | "from"> & { i?: number }) {
  return <Rise delay={Math.min(i, 6) * 30} from={8} {...rest} />;
}

/** Holds a scrolling Screen and the bar that floats over it: the bar is a sibling of the scroll, never inside it. */
export function Shell({ children, bar }: { children: ReactNode; bar?: ReactNode }) {
  return <View style={{ flex: 1, backgroundColor: c.surface.canvas }}>{children}{bar}</View>;
}

/** Studio: `?scenario=offline,strike_1` puts the mock in that state before the first query. Dev builds only. */
export function useScenarioParam(): ReadonlySet<Scenario> {
  const { scenario } = useLocalSearchParams<{ scenario?: string }>();
  useMemo(() => {
    if (!__DEV__ || typeof scenario !== "string") return;
    const want = scenario.split(",").map((s) => s.trim()).filter((s): s is Scenario => s in SCENARIOS);
    if (want.join(",") === [...scenarios()].join(",")) return;
    setScenarios(want);
    queryClient.clear();
  }, [scenario]);
  return useScenarios();
}

/** The check-in scenarios pin the clock inside, before or after the window, so the ticket and the radar agree. */
export function useScenarioNow(b?: { checkIn: { opensAt: string; closesAt: string } }, everyMs = 30_000): number {
  const now = useNow(everyMs);
  const on = useScenarios();
  if (!b) return now;
  if (on.has("checkin_too_early")) return Date.parse(b.checkIn.opensAt) - 38 * 60_000;
  if (on.has("checkin_closed")) return Date.parse(b.checkIn.closesAt) + 9 * 60_000;
  if (on.has("checkin_open") || on.has("checkin_far") || on.has("location_denied")) return Date.parse(b.checkIn.opensAt) + 4 * 60_000;
  return now;
}

/** A booking action needs an account: run it, or send the player to sign up and back here. */
export function useRequireSession() {
  const router = useRouter();
  const path = usePathname();
  const session = useApp((s) => s.session);
  return (fn: () => void) => {
    if (session) fn();
    else router.push({ pathname: "/sign-up", params: { returnTo: path } });
  };
}

/** Skeleton while loading, the designed error with retry, the offline banner over cached data, or the content. */
export function Async<T>({ q, skeleton, empty, children }: { q: UseQueryResult<T>; skeleton: ReactNode; empty?: (d: T) => ReactNode; children: (d: T) => ReactNode }) {
  const offline = useScenarios().has("offline");
  const now = useNow(60_000);
  if (q.data !== undefined) {
    const e = empty?.(q.data);
    return (
      <>
        {offline && <View style={{ marginBottom: stack.group }}><Banner tone="offline">{en.offline.banner(clock(new Date(q.dataUpdatedAt || now).toISOString()))}</Banner></View>}
        {e ?? children(q.data)}
      </>
    );
  }
  if (q.isPending) return <>{skeleton}</>;
  const code = q.error instanceof ApiError ? q.error.code : "server_error";
  return <EmptyState title={code === "offline" ? en.common.offlineTitle : en.common.errorTitle} body={code === "offline" ? en.common.offlineBody : en.errors[code]} action={en.actions.retry} onAction={() => void q.refetch()} />;
}

/** The one headline on a screen: display caps, only as big as its job (24). */
export function Headline({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <T v="displayM" accessibilityRole="header" style={[{ marginTop: space[3], marginBottom: stack.group }, style]}>{children}</T>;
}

export const SectionLabel = ({ children }: { children: ReactNode }) => <T v="label" tone="secondary">{children}</T>;

/** A grouped list, as in the Menu: one step up in surface, quiet dividers inset to where the text starts, no outline. */
export function Group({ children, inset = space[5] }: { children: ReactNode; inset?: number }) {
  return <View style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}><Rows inset={inset}>{children}</Rows></View>;
}

/** A setting row with a switch. The switch carries its own label, so the row doesn't repeat it. */
export function SwitchRow(props: ComponentProps<typeof Switch>) {
  return <View style={{ paddingHorizontal: space[5], paddingVertical: space[1.5] }}><Switch {...props} /></View>;
}

export function GroupRow({ label, value, icon, leading, onPress, trailing, tone = "primary", chevron }: {
  label: string; value?: string; icon?: IconName; /** Your own mark before the label, in place of the icon (a team's avatar). */ leading?: ReactNode; onPress?: () => void; trailing?: ReactNode; tone?: "primary" | "error" | "secondary"; chevron?: boolean;
}) {
  const chev = chevron ?? (!!onPress && !trailing);
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : "none"} accessibilityLabel={value ? `${label}, ${value}` : label}
      style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[5], paddingVertical: space[3] }}>
      {leading ?? (icon && <Icon name={icon} size={20} color={c.text.secondary} />)}
      {/* The label keeps its width; a long value wraps to a second line, never an ellipsis (money must read in full at 1.3×). */}
      <T v="body" tone={tone} style={value ? { flexShrink: 0 } : { flex: 1 }}>{label}</T>
      {value && <T v="body" tone="secondary" style={{ flex: 1, textAlign: "right" }}>{value}</T>}
      {trailing}
      {chev && <Icon name="chevron" size={20} color={c.text.tertiary} />}
    </Press>
  );
}

/** A quick action, as in the Menu: a round quiet tile and a caption. */
export function QuickAction({ icon, label, onPress }: { icon: IconName; label: string; onPress?: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={{ flex: 1, alignItems: "center", gap: space[2] }}>
      <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: c.surface.base, alignItems: "center", justifyContent: "center" }}>
        <Icon name={icon} size={24} />
      </View>
      <T v="caption" tone="secondary" numberOfLines={1}>{label}</T>
    </Press>
  );
}

/** The glass bar that holds a screen's one primary action. Render it as `Shell`'s `bar`, with `Screen bottom="bar"` inside. */
export function BottomBar({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={{ position: "absolute", left: 0, right: 0, bottom: 0 }}>
      <Glass variant="sheetHeader" style={{ paddingHorizontal: gutter, paddingTop: space[4], paddingBottom: insets.bottom + space[4], gap: space[3] }}>{children}</Glass>
    </View>
  );
}

export const ChipRow = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: "row", flexWrap: "wrap", gap: space[2] }}>{children}</View>;

export function RowsSkeleton({ rows = 3, height = 72 }: { rows?: number; height?: number }) {
  return <View style={{ gap: stack.item }} aria-hidden>{Array.from({ length: rows }, (_, i) => <Skeleton key={i} height={height} radius={radius.lg} />)}</View>;
}
export const TicketSkeleton = () => <Skeleton height={340} radius={radius.lg} />;
