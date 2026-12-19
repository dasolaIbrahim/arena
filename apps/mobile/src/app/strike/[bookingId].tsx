import { useLocalSearchParams } from "expo-router";
import { StrikeScreen } from "@/features/bookings/Strike";
import { one } from "@/features/bookings/lib";

export default function Strike() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  return <StrikeScreen bookingId={one(bookingId)} />;
}
