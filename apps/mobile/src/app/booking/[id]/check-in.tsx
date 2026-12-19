import { useLocalSearchParams } from "expo-router";
import { CheckInScreen } from "@/features/bookings/CheckIn";
import { one } from "@/features/bookings/lib";

export default function CheckIn() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CheckInScreen id={one(id)} />;
}
