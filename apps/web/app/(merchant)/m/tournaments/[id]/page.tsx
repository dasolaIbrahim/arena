import type { Metadata } from "next";
import { Suspense } from "react";
import { DESK_IDS } from "@/features/merchant/data-tournaments";
import { TournamentManage, TournamentManageSkeleton } from "@/features/merchant/screens/TournamentManage";

// W09 Manage tournament. The static export prebuilds one page per known id: the fixtures' and the demo's pool for
// tournaments created in the session (see data-tournaments.ts). Unknown ids say so on the page.
export const metadata: Metadata = { title: "Tournament" };

export function generateStaticParams() {
  return DESK_IDS.map((id) => ({ id }));
}

async function Manage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <TournamentManage id={id} />;
}

export default function ManageTournamentPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<TournamentManageSkeleton />}>
      <Manage params={params} />
    </Suspense>
  );
}
