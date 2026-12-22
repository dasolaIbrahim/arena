import type { Metadata } from "next";
import { Suspense } from "react";
import { TournamentNew, TournamentNewSkeleton } from "@/features/merchant/screens/TournamentNew";

// W08 Create tournament. `?draft=<id>` continues a saved draft or fixes a rejected one, so the stepper reads the search
// params and needs a Suspense boundary for the static export.
export const metadata: Metadata = { title: "New tournament" };

export default function NewTournamentPage() {
  return (
    <Suspense fallback={<TournamentNewSkeleton />}>
      <TournamentNew />
    </Suspense>
  );
}
