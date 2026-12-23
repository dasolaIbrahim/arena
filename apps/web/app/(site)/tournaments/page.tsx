import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Tournaments } from "@/features/site/pages/Tournaments";

export const metadata: Metadata = { title: site.tournaments.seo.title, description: site.tournaments.seo.description };

export default function TournamentsPage() {
  return <Tournaments />;
}
