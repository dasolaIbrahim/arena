// Pieces the team screens share: the avatar editor (initials, badge or photo, with the preview kept by the screen), the
// team link, a game row, the confirm sheet and the skeletons. Each one is in the phone kit too (dev/kit/Teams.tsx).
import { useState } from "react";
import { View } from "react-native";
import type { Sport } from "@arena/api";
import { en } from "@arena/copy";
import { Banner, BottomSheet, Button, Icon, Press, Row, SegmentedControl, ShapePicker, Skeleton, T, TonePicker, c, radius, space, stack } from "@arena/ui-native";
import { copyText } from "@/features/merchant/arenas";
import { Group, RowsSkeleton } from "@/features/bookings/lib";
import { toAvatar, type AvatarDraft, type AvatarKind } from "./avatar";
import { pickTeamPhoto } from "./photo";

const A = en.teams.avatar;
const KINDS: readonly AvatarKind[] = ["initials", "badge", "image"];

/**
 * The avatar's choices under its live preview: Initials (a tone), Badge (a shape, a tone, and whether it shows the
 * initials or the sport's icon) or Photo (add one; cropped to a square). Skipping it all leaves the initials.
 */
export function AvatarEditor({ name, sport, value, onChange }: { name: string; sport: Sport; value: AvatarDraft; onChange: (d: AvatarDraft) => void }) {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const patch = (p: Partial<AvatarDraft>) => onChange({ ...value, ...p });
  const pick = async () => {
    setBusy(true);
    setFailed(false);
    try {
      const photo = await pickTeamPhoto();
      if (photo) patch({ kind: "image", photo });
    } catch { setFailed(true); } finally { setBusy(false); }
  };
  return (
    <View style={{ gap: stack.group }}>
      <SegmentedControl label={A.label} value={value.kind} onChange={(kind) => patch({ kind })} options={KINDS.map((k) => ({ value: k, label: A.kinds[k] }))} />
      {value.kind === "initials" && (
        <View style={{ gap: stack.item }}>
          <T v="label" tone="secondary">{A.tone}</T>
          <TonePicker value={value.tone} onChange={(tone) => patch({ tone })} label={A.tone} names={en.teams.tones} />
        </View>
      )}
      {value.kind === "badge" && (
        <>
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{A.shape}</T>
            <ShapePicker value={value.shape} tone={value.tone} name={name || en.teams.new.namePlaceholder} sport={sport} mark={value.mark} onChange={(shape) => patch({ shape })} label={A.shape} names={en.teams.shapes} />
          </View>
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{A.tone}</T>
            <TonePicker value={value.tone} onChange={(tone) => patch({ tone })} label={A.tone} names={en.teams.tones} />
          </View>
          <View style={{ gap: stack.item }}>
            <T v="label" tone="secondary">{A.mark}</T>
            <SegmentedControl label={A.mark} value={value.mark} onChange={(mark) => patch({ mark })} options={[{ value: "initials", label: A.marks.initials }, { value: "sport", label: A.marks.sport }]} />
          </View>
        </>
      )}
      {value.kind === "image" && (
        <View style={{ gap: stack.item }}>
          <Button variant="secondary" size="m" icon="camera" loading={busy} onPress={() => void pick()}>{value.photo ? A.change : A.add}</Button>
          <T v="caption" tone="secondary">{A.photoNote}</T>
          {failed && <Banner tone="warning">{A.pickFailed}</Banner>}
        </View>
      )}
    </View>
  );
}

/** What the draft shows as, for the preview: the same priority as saving (`toAvatar`). */
export const previewOf = toAvatar;

/** The team link and Copy, on a card: the address a friend opens. */
export function TeamLink({ url, onCopy }: { url: string; onCopy: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <Row style={{ gap: space[4], padding: space[5], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
      <View style={{ flex: 1, gap: stack.pair }}>
        <T v="label" tone="secondary">{en.teams.invite.link}</T>
        <T v="bodyStrong" selectable numberOfLines={1}>{url}</T>
      </View>
      <Button variant="secondary" size="s" full={false} icon={copied ? "check" : undefined} onPress={() => { void copyText(url); onCopy(); setCopied(true); setTimeout(() => setCopied(false), 2000); }}>
        {copied ? en.teams.invite.copied : en.teams.invite.copy}
      </Button>
    </Row>
  );
}

/** An upcoming game on the team page: where or against whom, when, a chevron. */
export function GameRow({ title, line, onPress }: { title: string; line: string; onPress?: () => void }) {
  return (
    <Press onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? "button" : "summary"} accessibilityLabel={`${title}, ${line}`}
      style={{ minHeight: 64, flexDirection: "row", alignItems: "center", gap: space[4], paddingHorizontal: space[5], paddingVertical: space[3] }}>
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="bodyStrong" numberOfLines={2}>{title}</T>
        <T v="caption" tone="secondary">{line}</T>
      </View>
      {onPress && <Icon name="chevron" size={20} color={c.text.tertiary} />}
    </Press>
  );
}

/**
 * Delete, Leave and Remove ask first. Delete is the one red moment in teams (`danger`); Leave is plain; both end with a
 * quiet way out.
 */
export function ConfirmSheet({ open, onClose, head, body, go, keep, danger, loading, error, onGo }: { open: boolean; onClose: () => void; head: string; body: string; go: string; keep: string; danger?: boolean; loading?: boolean; error?: string; onGo: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title={head} closeLabel={en.menu.close}
      footer={
        <View style={{ gap: space[3] }}>
          <Button variant={danger ? "danger" : "primary"} loading={loading} onPress={onGo}>{go}</Button>
          <Button variant="ghost" size="m" onPress={onClose}>{keep}</Button>
        </View>
      }>
      <T v="body" tone="secondary">{body}</T>
      {error && <Banner tone="warning">{error}</Banner>}
    </BottomSheet>
  );
}

/** Your teams while it loads: three rows the size of the real ones. */
export const TeamsSkeleton = () => <View accessibilityElementsHidden aria-hidden><RowsSkeleton rows={3} height={80} /></View>;

/** A team page while it loads: the avatar and name, then the members. */
export function TeamSkeleton() {
  return (
    <View style={{ gap: stack.section }} accessibilityElementsHidden aria-hidden>
      <View style={{ gap: stack.item }}>
        <Skeleton width={96} height={96} radius={radius.lg} />
        <Skeleton width="60%" height={28} />
        <Skeleton width="40%" height={18} />
      </View>
      <RowsSkeleton rows={4} height={64} />
    </View>
  );
}

export { Group };
