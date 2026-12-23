import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from "react-native-reanimated";
import { EMPTY_ART, EMPTY_ART_BOX, ICON_STROKE, type EmptyArt, type IconName } from "@arena/icons";
import { STATUS_LABEL, StatusSymbol, svgA11y, type Status } from "@arena/brand/native";
import { c, dur, ease, radius, space, stack } from "./theme";
import { Icon, Press, Row, T } from "./primitives";
import { Button, IconButton } from "./buttons";
import { Glass } from "./chrome";

/** A status is a symbol plus words, never colour alone. Dot: symbol only (words for screen readers). Full: the pill over photos. */
export function StatusBadge({ status, size = "compact", tone = "quiet", pulse, children }: { status: Status; size?: "dot" | "compact" | "pill" | "full"; tone?: "quiet" | "inverse"; pulse?: boolean; children?: ReactNode }) {
  const label = children ?? STATUS_LABEL[status];
  const live = status === "live" && pulse !== false;
  if (size === "dot") return <View accessibilityRole="summary" accessibilityLabel={String(label)}><StatusSymbol status={status} size={16} pulse={live} /></View>;
  const full = size === "full";
  // "pill": the compact badge on a raised pill, small enough to sit beside a card's title (the tournament card, 22 Dec 2026).
  const pill = size === "pill";
  const bg = tone === "inverse" ? c.surface.inverse : c.surface.raised;
  return (
    <Row accessibilityRole="summary" accessibilityLabel={String(label)} style={[{ gap: space[2] }, full && { gap: space[3], paddingVertical: space[2], paddingLeft: space[3], paddingRight: space[4], borderRadius: radius.pill, backgroundColor: bg }, pill && { paddingVertical: space[1], paddingLeft: space[2], paddingRight: space[3], borderRadius: radius.pill, backgroundColor: bg }]}>
      <StatusSymbol status={status} size={full ? 20 : 16} pulse={live} />
      <T v={full ? "button" : "label"} tone={full && tone === "inverse" ? "inverse" : "primary"}>{label}</T>
    </Row>
  );
}

/** The cancellation policy in two lines: its name, then what it means in naira and hours. */
export function PolicyBadge({ name, line, infoLabel, onInfo }: { name: string; line: string; infoLabel: string; onInfo?: () => void }) {
  return (
    <Row style={{ alignItems: "flex-start", justifyContent: "space-between", gap: space[4] }}>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="bodyStrong">{name}</T>
        <T v="body" tone="secondary">{line}</T>
      </View>
      {onInfo && <IconButton icon="info" label={infoLabel} tone="plain" onPress={onInfo} />}
    </Row>
  );
}

export type BannerTone = "offline" | "warning" | "info" | "pending";
const BANNER_ICON: Record<BannerTone, IconName> = { offline: "offline", warning: "alert", info: "info", pending: "clock" };
const BANNER_COLOR: Record<BannerTone, string> = { offline: c.text.secondary, warning: c.feedback.warning, info: c.feedback.info, pending: c.text.secondary };

/** A quiet raised strip at the top of a screen: offline, a warning, a pending payment. */
export function Banner({ tone, children, leading, action, onAction, onDismiss, dismissLabel }: { tone: BannerTone; children: ReactNode; /** Your own mark in place of the tone's icon (a team's avatar for "You're in as…"). */ leading?: ReactNode; action?: string; onAction?: () => void; onDismiss?: () => void; dismissLabel?: string }) {
  return (
    <Row accessibilityRole={tone === "warning" ? "alert" : "summary"} style={{ gap: space[3], paddingVertical: space[4], paddingLeft: space[4], paddingRight: space[3], borderRadius: radius.md, backgroundColor: c.surface.base }}>
      {leading ?? <Icon name={BANNER_ICON[tone]} size={20} color={BANNER_COLOR[tone]} />}
      <T v="body" style={{ flex: 1 }}>{children}</T>
      {action && <Button variant="secondary" size="s" full={false} onPress={onAction}>{action}</Button>}
      {onDismiss && <IconButton icon="close" label={dismissLabel ?? "Dismiss"} tone="plain" onPress={onDismiss} />}
    </Row>
  );
}

export type ToastTone = "success" | "error" | "info";
const TOAST_ICON: Record<ToastTone, IconName> = { success: "check", error: "alert", info: "info" };
const TOAST_COLOR: Record<ToastTone, string> = { success: c.status.live.fg, error: c.feedback.error, info: c.text.secondary };

/** Glass toast above the tab bar: 4 s, or 6 s when it offers Undo. Rises in, sinks out. */
export function Toast({ tone = "success", children, undoLabel, onUndo, onDismiss, static: isStatic }: { tone?: ToastTone; children: ReactNode; undoLabel?: string; onUndo?: () => void; onDismiss?: () => void; static?: boolean }) {
  useEffect(() => {
    if (isStatic || !onDismiss) return;
    const t = setTimeout(onDismiss, onUndo ? 6000 : 4000);
    return () => clearTimeout(t);
  }, [isStatic, onDismiss, onUndo]);
  return (
    <Animated.View entering={FadeInDown.duration(dur.enter).easing(ease).reduceMotion(ReduceMotion.System)} exiting={FadeOutDown.duration(dur.change).easing(ease)} accessibilityLiveRegion="polite" accessibilityRole={tone === "error" ? "alert" : "summary"}>
      <Glass variant="toast" style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space[3], paddingVertical: space[3], paddingLeft: space[4], paddingRight: space[3] }}>
        <Icon name={TOAST_ICON[tone]} size={20} color={TOAST_COLOR[tone]} />
        <T v="body" style={{ flex: 1 }}>{children}</T>
        {onUndo && (
          <Press onPress={onUndo} style={{ minHeight: 44, paddingHorizontal: space[3], justifyContent: "center" }}>
            <T v="button">{undoLabel ?? "Undo"}</T>
          </Press>
        )}
      </Glass>
    </Animated.View>
  );
}

export type { EmptyArt };

/** One empty-state drawing (@arena/icons EMPTY_ART), in the quiet line tone. */
export function EmptyArtLines({ art = "pitch", width = EMPTY_ART_BOX.width, color = c.line.strong }: { art?: EmptyArt; width?: number; color?: string }) {
  const a = EMPTY_ART[art];
  return (
    <Svg width={width} height={(width * EMPTY_ART_BOX.height) / EMPTY_ART_BOX.width} viewBox={`0 0 ${EMPTY_ART_BOX.width} ${EMPTY_ART_BOX.height}`} {...svgA11y()}>
      <Path d={a.d} stroke={color} strokeWidth={ICON_STROKE} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {a.circle && <Circle {...a.circle} stroke={color} strokeWidth={ICON_STROKE} fill="none" />}
    </Svg>
  );
}

/** One stroke of court lines: the empty pitch. */
export function CourtLines({ width = 160, color = c.line.strong }: { width?: number; color?: string }) {
  return <EmptyArtLines art="pitch" width={width} color={color} />;
}

/** A drawing in court lines, the reason, at most one way forward. `art` picks the drawing (default: the pitch). */
export function EmptyState({ title, body, action, onAction, actionVariant = "secondary", art = "pitch" }: { title: string; body?: string; action?: string; onAction?: () => void; actionVariant?: "go" | "secondary"; art?: EmptyArt }) {
  return (
    <View style={{ alignItems: "center", gap: space[6], paddingVertical: space[10], paddingHorizontal: space[6] }}>
      <EmptyArtLines art={art} />
      <View style={{ alignItems: "center", gap: space[2] }}>
        <T v="titleM" style={{ textAlign: "center" }}>{title}</T>
        {body && <T v="body" tone="secondary" style={{ textAlign: "center" }}>{body}</T>}
      </View>
      {action && <Button variant={actionVariant} size="m" full={false} onPress={onAction} style={{ alignSelf: "center" }}>{action}</Button>}
    </View>
  );
}
