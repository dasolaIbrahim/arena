import { useLocalSearchParams } from "expo-router";
import { BookingDetailScreen } from "@/features/bookings/BookingDetail";
import { one } from "@/features/bookings/lib";

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <BookingDetailScreen id={one(id)} />;
}
