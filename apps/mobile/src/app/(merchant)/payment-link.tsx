import { useLocalSearchParams } from "expo-router";
import { PaymentLink } from "@/features/merchant/PaymentLink";

export default function PaymentLinkRoute() {
  const { booking } = useLocalSearchParams<{ booking?: string }>();
  return <PaymentLink bookingId={booking ?? ""} />;
}
