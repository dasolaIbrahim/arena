import type { Metadata } from "next";
import { Suspense } from "react";
import { OWNER_ARENAS } from "@arena/mocks";
import { ArenaForm, FormSkeleton } from "@/features/merchant/screens/ArenaForm";

// W03 Edit arena. The static export builds one page per arena the owner runs (the fixtures' ids). The params are read
// inside Suspense, as cacheComponents asks; the skeleton is the fallback.
// TODO(api): once arenas come from the backend, the dashboard needs a client-side route (or a rewrite) for new ids.
export const metadata: Metadata = { title: "Edit arena" };

export function generateStaticParams() {
  return OWNER_ARENAS.map((a) => ({ id: a.id }));
}

async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ArenaForm id={id} />;
}

export default function EditArenaPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <Edit params={params} />
    </Suspense>
  );
}
