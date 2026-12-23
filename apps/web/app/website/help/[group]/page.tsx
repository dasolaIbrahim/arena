import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GroupList } from "@/features/website/help/GroupList";
import { GROUPS, groupInfo, isGroup } from "@/features/website/help/data";

// The two group lists: /website/help/players/ and /website/help/owners/. Both are drawn at build; reading `params` sits
// inside a Suspense boundary so the route's shell stays shareable (Next's instant-navigation check).
export function generateStaticParams() {
  return GROUPS.map((group) => ({ group }));
}

type Props = { params: Promise<{ group: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { group } = await params;
  if (!isGroup(group)) return {};
  const { seo } = groupInfo(group);
  return { title: seo.title, description: seo.description };
}

async function Group({ params }: Props) {
  const { group } = await params;
  if (!isGroup(group)) notFound();
  return <GroupList group={group} />;
}

export default function HelpGroupPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Group params={params} />
    </Suspense>
  );
}
