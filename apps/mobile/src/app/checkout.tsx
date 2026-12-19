import { useLocalSearchParams } from "expo-router";
import { Checkout } from "@/features/book/Checkout";

export default function CheckoutRoute() {
  const { holdId } = useLocalSearchParams<{ holdId?: string }>();
  return <Checkout holdId={String(holdId ?? "")} />;
}
