// The parts of the referral screens, shared by the player's Invite and the owner's Referrals (owner, 22 Dec 2026, 14:45):
// the code on its Night panel, three figures as plain type, a history row (who, where they stand as a symbol and a word with
// the date, and the reward or Remind at the right), the quiet "Got a code?" row and its sheet, and the loading shapes.
// Shown in the phone kit (dev/kit/Referral.tsx).
import { useEffect, useState } from "react";
import { View } from "react-native";
import type { ReferralStage } from "@arena/api";
import { en } from "@arena/copy";
import type { IconName } from "@arena/icons";
import { Avatar, BottomSheet, Button, Icon, Input, Press, Row, Skeleton, T, buzz, c, layout, radius, space, stack } from "@arena/ui-native";
import { cleanCode, redeemError, useRedeem, type Role } from "./data";

const R = en.referral;

/** The code, as large as it can be on one line: display 40, set a little open, scaled down (transform only) when long. */
function FitCode({ code }: { code: string }) {
  const [box, setBox] = useState(0);
  const [w, setW] = useState(0);
  const scale = box && w > box ? box / w : 1;
  return (
    <View onLayout={(e) => setBox(e.nativeEvent.layout.width)} style={{ flexDirection: "row" }}>
      <T v="displayL" tone="onPanel" onLayout={(e) => setW(e.nativeEvent.layout.width)}
        style={{ flexShrink: 0, letterSpacing: space[1], transform: [{ scale }], transformOrigin: "left center", opacity: box && w ? 1 : 0 }}>
        {code}
      </T>
    </View>
  );
}

/** The code on Night: a small caption and the code, nothing else. Tapping it copies it. */
export function CodePanel({ code, onCopy }: { code: string; onCopy: () => void }) {
  return (
    <Press onPress={() => { buzz("light"); onCopy(); }} accessibilityLabel={R.codeA11y(code)}
      style={{ backgroundColor: c.surface.panel, borderRadius: radius.lg, paddingHorizontal: space[6], paddingTop: space[6], paddingBottom: space[8], gap: space[3] }}>
      <T v="caption" tone="onPanelMuted">{R.yourCode}</T>
      <FitCode code={code} />
    </Press>
  );
}

export interface Figure { value: string; label: string }

/** Three figures in one row, each a number over its label. Plain type on the canvas: no cards, no boxes. */
export function Figures({ items }: { items: readonly Figure[] }) {
  return (
    <Row accessibilityRole="summary" accessible accessibilityLabel={R.figuresA11y(items.map((f) => `${f.value} ${f.label}`))} style={{ alignItems: "flex-start", gap: space[4] }}>
      {items.map((f) => (
        <View key={f.label} style={{ flex: 1, gap: space[1] }}>
          <T v="scoreM">{f.value}</T>
          <T v="caption" tone="secondary" numberOfLines={1}>{f.label}</T>
        </View>
      ))}
    </Row>
  );
}

/** A stage's symbol: an icon or the Signal dot, in Signal when something has happened, grey while it waits or has lapsed. */
export type MarkKind = { icon: IconName; on: boolean } | { dot: true };
export function StatusMark({ mark }: { mark: MarkKind }) {
  if ("dot" in mark) {
    return <View aria-hidden style={{ width: space[4], height: space[4], alignItems: "center", justifyContent: "center" }}><View style={{ width: space[2], height: space[2], borderRadius: radius.pill, backgroundColor: c.status.live.dot }} /></View>;
  }
  return <Icon name={mark.icon} size={16} color={mark.on ? c.status.live.fg : c.text.secondary} />;
}

/** Invited waits on a clock, joined is the Signal dot, the middle step is a booked game or a live arena, earned is a check, expired a cross. */
export function stageMark(stage: ReferralStage, role: Role): MarkKind {
  switch (stage) {
    case "invited": return { icon: "clock", on: false };
    case "joined": return { dot: true };
    case "active": return { icon: role === "owner" ? "pitch" : "calendar", on: true };
    case "earned": return { icon: "check", on: true };
    case "expired": return { icon: "close", on: false };
  }
}

const AVATAR = 40;
/** Someone who hasn't joined: no name to take initials from, so a plain circle with the person glyph. */
function UnknownPerson() {
  return (
    <View aria-hidden style={{ width: AVATAR, height: AVATAR, borderRadius: AVATAR / 2, backgroundColor: c.surface.raised, alignItems: "center", justifyContent: "center" }}>
      <Icon name="profile" size={20} color={c.text.secondary} />
    </View>
  );
}

/**
 * One entry in the history: who (their name and initials, or the masked phone or email before they join), the arena for an
 * owner, and under it where they stand as a symbol and a word with the date. At the right, the reward (primary once
 * earned, grey while it is on the way). On an invite nobody has used, Remind sits in that line after the date, a quiet
 * word rather than a button, so a masked email keeps the row's full width. Names and lines take two lines before they
 * would be cut; the reward never wraps.
 */
export function HistoryRow({ name, contact, arena, stage, stageLabel, mark, date, reward, onRemind, label, avatar = true }: {
  name?: string; contact?: string; arena?: string; stage: ReferralStage; stageLabel: string; mark: MarkKind; date: string;
  /** The amount: "₦1,000", "30 free days". Grey until the stage is "earned". */
  reward?: string;
  /** Only an invite nobody has used (stage "invited") offers it. */
  onRemind?: () => void;
  /** The whole row, spoken. Left off a row with Remind, so the word stays reachable. */
  label: string;
  avatar?: boolean;
}) {
  const who = name ?? contact ?? "";
  const earned = stage === "earned";
  const remind = stage === "invited" ? onRemind : undefined;
  return (
    <Row accessible={!remind} accessibilityRole={remind ? undefined : "summary"} accessibilityLabel={remind ? undefined : label}
      style={{ minHeight: layout.rowMinHeight, gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] }}>
      {avatar && (name ? <Avatar name={name} size={AVATAR} /> : <UnknownPerson />)}
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2} accessibilityLabel={name ? undefined : R.history.contactA11y(who)}>{who}</T>
        {arena && <T v="caption" tone="secondary" numberOfLines={2}>{arena}</T>}
        <Row style={{ gap: space[2], flexWrap: "wrap" }}>
          <Row style={{ gap: space[2], flexShrink: 1 }}>
            <StatusMark mark={mark} />
            {/* Regular weight: the name is the one strong word in the row; the symbol carries the stage. */}
            <T v="caption" tone={earned ? "primary" : "secondary"} style={{ flexShrink: 1 }}>{`${stageLabel} · ${date}`}</T>
          </Row>
          {remind && (
            <Row style={{ gap: space[2] }}>
              <T v="caption" tone="secondary" aria-hidden>·</T>
              {/* 44 tall to touch, the height of a line to look at. */}
              <Press onPress={() => { buzz("light"); remind(); }} accessibilityLabel={R.history.remindA11y(name ?? R.history.contactA11y(contact ?? ""))}
                style={{ minHeight: 44, justifyContent: "center", marginVertical: -space[3] }}>
                <T v="label">{R.history.remind}</T>
              </Press>
            </Row>
          )}
        </Row>
      </View>
      {reward && <T v="body" tone={earned ? "primary" : "secondary"} style={{ flexShrink: 0, fontVariant: ["tabular-nums"] }}>{reward}</T>}
    </Row>
  );
}
/** Where the dividers start in a list of HistoryRows: where the text starts, as in iOS lists. */
export const HISTORY_INSET = space[5] + AVATAR + space[4];
export const HISTORY_INSET_PLAIN = space[5];

/** Loading the history: four rows in their own shape (a circle, two lines, a short amount). */
export function HistorySkeleton({ avatar = true }: { avatar?: boolean }) {
  return (
    <View aria-hidden style={{ borderRadius: radius.lg, backgroundColor: c.surface.base, overflow: "hidden" }}>
      {[0, 1, 2, 3].map((i) => (
        <Row key={i} style={{ minHeight: layout.rowMinHeight, gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] }}>
          {avatar && <Skeleton width={AVATAR} height={AVATAR} radius={AVATAR / 2} />}
          <View style={{ flex: 1, gap: space[2] }}><Skeleton height={16} width="55%" /><Skeleton height={14} width="38%" /></View>
          <Skeleton height={16} width={space[12]} />
        </Row>
      ))}
    </View>
  );
}

/** The quiet row for someone new: "Got a code?" opens the sheet; once a code is in, what it's worth, with a check. */
export function CodeRow({ done, onPress }: { done?: { title: string; line?: string }; onPress: () => void }) {
  if (done) {
    return (
      <Row accessibilityRole="summary" accessible accessibilityLabel={done.line ? `${done.title}. ${done.line}` : done.title}
        style={{ minHeight: layout.rowMinHeight, gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
        <Icon name="check" size={20} color={c.status.live.fg} />
        <View style={{ flex: 1, gap: space[0.5] }}>
          <T v="bodyStrong">{done.title}</T>
          {done.line && <T v="caption" tone="secondary">{done.line}</T>}
        </View>
      </Row>
    );
  }
  return (
    <Press onPress={onPress} accessibilityLabel={R.gotCode} accessibilityHint={R.sheet.title}
      style={{ minHeight: layout.rowMinHeight, flexDirection: "row", alignItems: "center", gap: space[3], paddingHorizontal: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <T v="body" style={{ flex: 1 }}>{R.gotCode}</T>
      <Icon name="chevron" size={20} color={c.text.tertiary} />
    </Press>
  );
}

/** The field on its own, for the sheet and the kit: capitals as you type, the error under it. */
export function CodeField({ value, onChange, helper, error, onSubmit }: { value: string; onChange: (v: string) => void; helper: string; error?: string; onSubmit?: () => void }) {
  return (
    <Input label={R.sheet.label} value={value} onChangeText={(t) => onChange(cleanCode(t))} helper={helper} error={error}
      autoCapitalize="characters" autoCorrect={false} autoComplete="off" spellCheck={false} returnKeyType="done" onSubmitEditing={onSubmit} />
  );
}

/** Enter a code: one field, the two errors inline, Apply. Success closes the sheet; the screen's row shows the result. */
export function CodeSheet({ open, onClose, role, helper }: { open: boolean; onClose: () => void; role: Role; helper: string }) {
  const [code, setCode] = useState("");
  const [empty, setEmpty] = useState(false);
  const redeem = useRedeem(role);
  const { reset } = redeem;
  useEffect(() => { if (open) { setCode(""); setEmpty(false); reset(); } }, [open, reset]);
  const apply = () => {
    if (!code) { setEmpty(true); return; }
    redeem.mutate(code, { onSuccess: () => { buzz("success"); onClose(); }, onError: () => buzz("error") });
  };
  const error = empty ? R.errors.empty : redeem.isPending ? undefined : redeemError(redeem.error);
  return (
    <BottomSheet open={open} onClose={onClose} title={R.sheet.title} closeLabel={en.menu.close}
      footer={<Button loading={redeem.isPending} onPress={apply}>{R.sheet.apply}</Button>}>
      <View style={{ paddingTop: space[2], paddingBottom: stack.item }}>
        <CodeField value={code} onChange={(v) => { setCode(v); setEmpty(false); if (redeem.isError) reset(); }} helper={helper} error={error} onSubmit={apply} />
      </View>
    </BottomSheet>
  );
}

/** Loading: the headline, the panel, the figures and three rows, in their own shapes. */
export function ReferralSkeleton() {
  return (
    <View style={{ gap: stack.block }} aria-hidden>
      <View style={{ gap: space[3], marginTop: space[3] }}>
        <Skeleton height={28} width="72%" />
        <Skeleton height={20} width="90%" />
      </View>
      <Skeleton height={140} radius={radius.lg} />
      <Row style={{ gap: space[4] }}>
        {[0, 1, 2].map((i) => <View key={i} style={{ flex: 1, gap: space[2] }}><Skeleton height={26} width="60%" /><Skeleton height={14} width="80%" /></View>)}
      </Row>
      <View style={{ gap: stack.item }}>
        <Skeleton height={space[6]} width="40%" />
        <Skeleton height={layout.rowMinHeight * 3} radius={radius.lg} />
      </View>
    </View>
  );
}
