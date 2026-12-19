import { useLocalSearchParams } from "expo-router";
import { Confirmed } from "@/features/book/Confirmed";

export default function BookedRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Confirmed id={String(id)} />;
}
