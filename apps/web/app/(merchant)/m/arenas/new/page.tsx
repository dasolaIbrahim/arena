import type { Metadata } from "next";
import { Suspense } from "react";
import { ArenaForm, FormSkeleton } from "@/features/merchant/screens/ArenaForm";

// W03 Add arena (with W04's price and rules folded in, docs/14). `?from=<arena>` starts with that venue's details;
// useSearchParams needs the Suspense boundary for the static export.
export const metadata: Metadata = { title: "New arena" };

export default function NewArenaPage() {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <ArenaForm />
    </Suspense>
  );
}
