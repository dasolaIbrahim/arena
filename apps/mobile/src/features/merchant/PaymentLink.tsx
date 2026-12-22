// M08 Send a payment link: the amount and what it's for, the WhatsApp message as the player will see it, then share.
// Once it's out the row says "Link sent · Awaiting payment" and turns to "Paid" when the money lands. The link unfurls
// into the payment card (docs/brain/design.md, Sharing), shown under the message as the player will see it.
import { useEffect, useState } from "react";
import { Linking, Platform, View } from "react-native";
import { useRouter } from "expo-router";
import { StatusSymbol } from "@arena/brand/native";
import { en } from "@arena/copy";
import { clock, day, naira } from "@arena/format";
import { shareFor } from "@arena/mocks";
import { Button, EmptyState, Input, Rise, Row, Skeleton, T, buzz, c, radius, space, stack } from "@arena/ui-native";
import { DugoutHeader, DugoutScreen } from "./chrome";
import { createPaymentLink, ownerName, sharePaymentLink, useOwnerAction, useOwnerBooking, usePaymentLink } from "./data";
import { useMerchantUi } from "./ui";
import { SharePreview, shareThing } from "@/features/share";

const kobo = (s: string) => Math.round(Number(s.replace(/[^\d.]/g, "")) * 100) || 0;

export function PaymentLink({ bookingId }: { bookingId: string }) {
  const router = useRouter();
  const showToast = useMerchantUi((s) => s.showToast);
  const q = useOwnerBooking(bookingId);
  const [shared, setShared] = useState(false);
  const link = usePaymentLink(bookingId, shared);
  const create = useOwnerAction(createPaymentLink);
  const b = q.data;
  // The amount and the line start from the booking; whatever the owner types wins from then on.
  const [typedAmount, setTypedAmount] = useState<string | null>(null);
  const [typedDesc, setTypedDesc] = useState<string | null>(null);
  const amount = typedAmount ?? (b ? naira(b.price.slot.amount).replace("₦", "") : "");
  const desc = typedDesc ?? (b ? en.merchant.payLink.cardLine(b.arena.name, `${day(b.start)} · ${clock(b.start)}`) : "");
  useEffect(() => { if (b && link.isFetched && !link.data && !create.isPending && !create.data) create.mutate([bookingId]); }, [b, link.isFetched, link.data, create, bookingId]);

  const header = <DugoutHeader back title={en.merchant.payLink.title} />;
  // No booking in the link: nothing to load, so say what to do instead of waiting on a query that never runs.
  if (!bookingId) {
    return (
      <DugoutScreen header={header} bottom="bar" footer={<Button onPress={() => router.replace("/today")}>{en.merchant.payLink.toToday}</Button>}>
        <EmptyState art="court" title={en.merchant.payLink.noBooking} body={en.merchant.payLink.noBookingBody} />
      </DugoutScreen>
    );
  }
  if (q.isPending) return <DugoutScreen header={header} bottom="none"><View style={{ gap: space[5] }} aria-hidden><Skeleton height={56} radius={radius.md} /><Skeleton height={56} radius={radius.md} /><Skeleton height={200} radius={radius.lg} /></View></DugoutScreen>;
  if (q.isError || !b) return <DugoutScreen header={header} bottom="none"><EmptyState title={en.errors[(q.error as { code?: keyof typeof en.errors } | null)?.code ?? "not_found"]} action={en.actions.retry} onAction={() => void q.refetch()} /></DugoutScreen>;

  const first = b.player.name.split(" ")[0] ?? b.player.name;
  const total = kobo(amount) || b.price.slot.amount;
  // The link is the payment's public page, so it unfurls into its card (TODO(api): the link's own token, arena.ng/p/<token>).
  // What the owner wrote it's for is the card's line.
  const card = { ...shareFor.payment(b, total), ...(typedDesc?.trim() ? { line: typedDesc.trim() } : {}) };
  const url = card.url;
  const words = en.merchant.payLink.message(first, naira(total), b.arena.name, ownerName, `${day(b.start)}, ${clock(b.start)}`, "").trim();
  const message = `${words} ${url}`;
  const paid = b.paid || link.data?.status === "paid";
  const digits = b.playerPhone.replace(/\D/g, "");
  const afterShare = () => { if (!shared) { setShared(true); sharePaymentLink(bookingId); } };
  const whatsapp = () => {
    buzz("light");
    const text = encodeURIComponent(message);
    void Linking.openURL(Platform.OS === "web" ? `https://wa.me/${digits}?text=${text}` : `whatsapp://send?phone=${digits}&text=${text}`).catch(() => {});
    afterShare();
  };
  const copy = async () => {
    try { await (globalThis as { navigator?: { clipboard?: { writeText(t: string): Promise<void> } } }).navigator?.clipboard?.writeText(url); } catch { /* no clipboard here */ }
    showToast(en.merchant.payLink.copied);
    afterShare();
  };
  const other = () => { shareThing({ ...card, text: words }); afterShare(); };

  return (
    <DugoutScreen header={header} bottom="bar"
      footer={paid ? <Button variant="secondary" onPress={() => router.back()}>{en.actions.done}</Button> : <Button variant="go" icon="share" onPress={whatsapp}>{en.merchant.payLink.whatsapp}</Button>}>
      <View style={{ gap: stack.block }}>
        <View style={{ gap: space[5] }}>
          <Input label={en.merchant.payLink.amount} prefix="₦" value={amount} onChangeText={setTypedAmount} keyboardType="decimal-pad" editable={!shared} />
          <Input label={en.merchant.payLink.description} value={desc} onChangeText={setTypedDesc} editable={!shared} />
        </View>

        <View style={{ gap: space[3] }}>
          <T v="label" tone="secondary">{en.merchant.payLink.preview}</T>
          <View style={{ padding: space[5], gap: space[4], borderRadius: radius.lg, backgroundColor: c.surface.base }}>
            <T v="body">{message}</T>
            <SharePreview item={card} />
          </View>
        </View>

        {(shared || paid) && (
          <Rise key={paid ? "paid" : "sent"} accessibilityLiveRegion="polite"
            style={{ flexDirection: "row", alignItems: "center", gap: space[3], padding: space[5], borderRadius: radius.md, backgroundColor: c.surface.base }}>
            <StatusSymbol status={paid ? "booked" : "ask"} size={16} />
            <T v="bodyStrong" style={{ flex: 1 }}>{paid ? en.merchant.payLink.paid(naira(total)) : en.merchant.payLink.sent}</T>
          </Rise>
        )}

        {!paid && (
          <Row style={{ gap: space[3] }}>
            <Button variant="secondary" size="m" style={{ flex: 1 }} onPress={() => void copy()}>{en.merchant.payLink.copy}</Button>
            <Button variant="ghost" size="m" style={{ flex: 1 }} onPress={other}>{en.merchant.payLink.other}</Button>
          </Row>
        )}
        <T v="caption" tone="secondary">{en.merchant.payLink.commission}</T>
      </View>
    </DugoutScreen>
  );
}
