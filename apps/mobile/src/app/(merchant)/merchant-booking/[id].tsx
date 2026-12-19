import { useLocalSearchParams } from "expo-router";
import { BookingDetail } from "@/features/merchant/BookingDetail";

export default function BookingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BookingDetail id={id ?? ""} />;
}
