// The rows on Profile and the Menu that used to do nothing (owner, 19 Dec 2026: "most buttons accross the user app isnt
// woeking"). Each opens a sheet with real content: personal info, payment history, the reviews you wrote, help, terms.
// The arena page's "See all" reviews uses the same review list.
import type { ReactNode } from "react";
import { Linking, ScrollView, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import type { Booking, User } from "@arena/api";
import { en } from "@arena/copy";
import { arenaName, dateShort, naira, phone } from "@arena/format";
import { ARENAS, MY_REVIEWS, type ReviewFixture } from "@arena/mocks";
import type { IconName } from "@arena/icons";
import { BottomSheet, EmptyState, Icon, Press, RatingStars, Row, Rows, Skeleton, T, c, space, stack } from "@arena/ui-native";
import { listBookings } from "@/features/bookings/data";

export type AccountSheetName = "personal" | "payments" | "reviews" | "help" | "terms";

/** Demo support line; the team sets the real WhatsApp number and inbox before launch. */
const SUPPORT = { whatsapp: "2348012345600", email: en.core.help.emailValue } as const;

const MAX = 480;

function Scroll({ children }: { children: ReactNode }) {
  return <ScrollView style={{ maxHeight: MAX }} showsVerticalScrollIndicator={false}>{children}</ScrollView>;
}

function Pair({ label, value }: { label: string; value: string }) {
  return (
    <Row style={{ minHeight: 52, justifyContent: "space-between", gap: space[4] }}>
      <T v="body" tone="secondary">{label}</T>
      <T v="body" numberOfLines={1} style={{ flexShrink: 1, textAlign: "right" }}>{value}</T>
    </Row>
  );
}

function Link({ icon, label, value, onPress }: { icon: IconName; label: string; value?: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityRole="link" accessibilityLabel={value ? `${label}, ${value}` : label} style={{ minHeight: 56, flexDirection: "row", alignItems: "center", gap: space[4] }}>
      <Icon name={icon} size={24} />
      <View style={{ flex: 1, gap: space[0.5] }}>
        <T v="body">{label}</T>
        {value && <T v="caption" tone="secondary">{value}</T>}
      </View>
      <Icon name="open" size={20} color={c.text.secondary} />
    </Press>
  );
}

/** One review: who, when, the stars, the words. `sub` names the arena on "Reviews you wrote". */
export function ReviewList({ items }: { items: readonly (ReviewFixture & { sub?: string })[] }) {
  return (
    <Rows pad={space[4]}>
      {items.map((r, i) => (
        <View key={`${r.name}-${i}`} style={{ gap: stack.pair }}>
          <Row style={{ justifyContent: "space-between", gap: space[3] }}>
            <T v="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>{r.sub ?? r.name}</T>
            <T v="caption" tone="secondary">{r.when}</T>
          </Row>
          <RatingStars value={r.rating} label={`${r.rating} of 5`} />
          <T v="body" tone="secondary">{r.text}</T>
        </View>
      ))}
    </Rows>
  );
}

function Payments({ open }: { open: boolean }) {
  // TODO(api): GET /me/payments when the backend adds it; until then the player's bookings carry what they paid.
  const q = useQuery({ queryKey: ["payments", "player"], queryFn: async () => [...(await listBookings("upcoming")), ...(await listBookings("past"))], enabled: open });
  if (q.isPending) return <View style={{ gap: space[3] }}>{[0, 1, 2].map((i) => <Skeleton key={i} width="100%" height={44} />)}</View>;
  const items = [...(q.data ?? [])].sort((a, b) => Date.parse(b.start) - Date.parse(a.start));
  if (!items.length) return <EmptyState title={en.emptyStates.payments.title} body={en.emptyStates.payments.body} />;
  const note = (b: Booking) => (b.refund ? en.core.payments.refunded : !b.paid && b.paymentMode !== "prepay" ? en.core.payments.atVenue : undefined);
  return (
    <Rows>
      {items.map((b) => (
        <Row key={b.id} style={{ minHeight: 60, gap: space[3] }}>
          <View style={{ flex: 1, gap: space[0.5] }}>
            <T v="body" numberOfLines={1}>{arenaName(b.arena)}</T>
            <T v="caption" tone="secondary">{[dateShort(new Date(b.start)), note(b)].filter(Boolean).join(" · ")}</T>
          </View>
          <T v="bodyStrong" style={{ fontVariant: ["tabular-nums"] }}>{naira(b.refund ? b.refund.amount.amount : b.price.total.amount)}</T>
        </Row>
      ))}
    </Rows>
  );
}

const TITLE: Record<AccountSheetName, string> = {
  personal: en.account.personal,
  payments: en.core.payments.title,
  reviews: en.core.myReviews.title,
  help: en.core.help.title,
  terms: en.core.terms.title,
};

/** The one sheet Profile and the Menu open; `which` picks its content. */
export function AccountSheet({ which, onClose, user }: { which: AccountSheetName | null; onClose: () => void; user: Pick<User, "name" | "phone" | "area"> }) {
  const open = which !== null;
  return (
    <BottomSheet open={open} onClose={onClose} title={which ? TITLE[which] : ""} closeLabel={en.menu.close}>
      <Scroll>
        {which === "personal" && (
          <View style={{ gap: stack.item }}>
            <Rows>
              <Pair label={en.core.personal.name} value={user.name} />
              <Pair label={en.core.personal.phone} value={phone(user.phone)} />
              {user.area && <Pair label={en.core.personal.area} value={user.area} />}
            </Rows>
            <T v="caption" tone="secondary">{en.core.personal.phoneNote}</T>
          </View>
        )}
        {which === "payments" && <Payments open={open} />}
        {which === "reviews" && (MY_REVIEWS.length ? (
          <ReviewList items={MY_REVIEWS.map((r) => { const a = ARENAS.find((x) => x.id === r.arenaId); return { ...r, sub: a ? arenaName(a) : r.name }; })} />
        ) : <EmptyState title={en.emptyStates.myReviews.title} body={en.emptyStates.myReviews.body} />)}
        {which === "help" && (
          <Rows>
            <Link icon="chat" label={en.core.help.whatsapp} value={en.core.help.whatsappValue} onPress={() => void Linking.openURL(`https://wa.me/${SUPPORT.whatsapp}?text=${encodeURIComponent(en.core.help.whatsappMessage)}`)} />
            <Link icon="document" label={en.core.help.email} value={SUPPORT.email} onPress={() => void Linking.openURL(`mailto:${SUPPORT.email}`)} />
          </Rows>
        )}
        {which === "terms" && (
          <View style={{ gap: stack.group }}>
            {en.core.terms.items.map((t) => (
              <View key={t.title} style={{ gap: stack.pair }}>
                <T v="bodyStrong">{t.title}</T>
                <T v="body" tone="secondary">{t.body}</T>
              </View>
            ))}
          </View>
        )}
      </Scroll>
    </BottomSheet>
  );
}
