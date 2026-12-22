// The parts of the referral screens, shared by the player's Invite and the owner's Referrals (owner, 22 Dec 2026, 14:45):
// the code on its Night panel, three figures as plain type, a person's row with their status as a symbol and a word, the
// quiet "Got a code?" row and its sheet, and the loading shape. Shown in the phone kit (dev/kit/Referral.tsx).
import { useEffect, useState } from "react";
import { View } from "react-native";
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

/** A status's symbol: an icon or the Signal dot, in Signal when something has happened, grey while it waits. */
export type MarkKind = { icon: IconName; on: boolean } | { dot: true };
export function StatusMark({ mark }: { mark: MarkKind }) {
  if ("dot" in mark) {
    return <View aria-hidden style={{ width: space[4], height: space[4], alignItems: "center", justifyContent: "center" }}><View style={{ width: space[2], height: space[2], borderRadius: radius.pill, backgroundColor: c.status.live.dot }} /></View>;
  }
  return <Icon name={mark.icon} size={16} color={mark.on ? c.status.live.fg : c.text.secondary} />;
}

/**
 * A person in the list: the name (with their initials in a plain circle for players), one grey line under it, the status
 * at the right as a symbol and a word. Names and lines take two lines before they would be cut.
 */
export function PersonRow({ name, line, status, mark, done, label, avatar = true }: { name: string; line: string; status: string; mark: MarkKind; done: boolean; label: string; avatar?: boolean }) {
  return (
    <Row accessibilityRole="summary" accessible accessibilityLabel={label} style={{ minHeight: layout.rowMinHeight, gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] }}>
      {avatar && <Avatar name={name} size={AVATAR} />}
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2}>{name}</T>
        <T v="caption" tone="secondary" numberOfLines={2}>{line}</T>
      </View>
      <Row style={{ gap: space[2], flexShrink: 0 }}>
        <StatusMark mark={mark} />
        {/* Regular weight: the name is the one strong word in the row; the mark carries the state. */}
        <T v="caption" tone={done ? "primary" : "secondary"}>{status}</T>
      </Row>
    </Row>
  );
}
const AVATAR = 40;
/** Where the dividers start in a list of PersonRows: where the text starts, as in iOS lists. */
export const PERSON_INSET = space[5] + AVATAR + space[4];
export const PERSON_INSET_PLAIN = space[5];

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
