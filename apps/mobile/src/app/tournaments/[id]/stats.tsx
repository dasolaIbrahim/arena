import { useLocalSearchParams } from "expo-router";
import { TournamentStatsScreen } from "@/features/tournaments/TournamentStats";
import { one } from "@/features/bookings/lib";

export default function TournamentStats() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <TournamentStatsScreen id={one(id)} />;
}
