import { useLocalSearchParams } from "expo-router";
import { TournamentDetailScreen } from "@/features/tournaments/TournamentDetail";
import { one } from "@/features/bookings/lib";

export default function TournamentDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TournamentDetailScreen id={one(id)} />;
}
