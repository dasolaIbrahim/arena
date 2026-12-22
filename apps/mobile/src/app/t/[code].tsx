// An invite link, arena.ng/t/<code> (P29): opens the tournament it belongs to, with the code, so the Join button shows.
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { en } from "@arena/copy";
import { EmptyState } from "@arena/ui-native";
import { Screen, TopBar } from "@/features/shared/Screen";
import { href, one } from "@/features/bookings/lib";
import { ownByCode } from "@/features/tournaments/own";

export default function Invite() {
  const router = useRouter();
  const { code } = useLocalSearchParams<{ code: string }>();
  // TODO(api): GET /tournaments/by-invite/:code. The demo store answers until then.
  const t = ownByCode(one(code));
  if (!t) {
    return (
      <Screen bottom="none">
        <TopBar onBack="router" />
        <EmptyState art="bracket" title={en.errors.not_found} action={en.tournaments.browse} onAction={() => router.replace(href("/tournaments"))} />
      </Screen>
    );
  }
  return <Redirect href={href(`/tournaments/${t.id}?invite=${t.inviteCode ?? ""}`)} />;
}
