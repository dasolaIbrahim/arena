import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Players } from "@/features/site/pages/Players";

export const metadata: Metadata = { title: site.players.seo.title, description: site.players.seo.description };

export default function PlayersPage() {
  return <Players />;
}
