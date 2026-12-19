import { useLocalSearchParams } from "expo-router";
import { CancelScreen } from "@/features/bookings/Cancel";
import { one } from "@/features/bookings/lib";

export default function Cancel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CancelScreen id={one(id)} />;
}
