import { useLocalSearchParams } from "expo-router";
import { ArenaDetail } from "@/features/arena/ArenaDetail";

export default function ArenaRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ArenaDetail id={String(id)} />;
}
