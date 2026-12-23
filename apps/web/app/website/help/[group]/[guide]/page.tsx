import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { site } from "@arena/copy";
import { GuidePage } from "@/features/website/help/GuidePage";
import { GROUPS, findGuide, guidesOf, isGroup } from "@/features/website/help/data";

// One page per guide, every one drawn at build: /website/help/players/book-a-slot/, /website/help/owners/add-an-arena/ …
// Reading `params` sits inside a Suspense boundary so the route's shell stays shareable (Next's instant-navigation check).
export function generateStaticParams() {
  return GROUPS.flatMap((group) => guidesOf(group).map((guide) => ({ group, guide: guide.slug })));
}

type Props = { params: Promise<{ group: string; guide: string }> };

async function find({ params }: Props) {
  const { group, guide } = await params;
  return isGroup(group) ? { group, guide: findGuide(group, guide) } : undefined;
}

export async function generateMetadata(p: Props): Promise<Metadata> {
  const found = await find(p);
  if (!found?.guide) return {};
  return { title: site.help.guide.seoTitle(found.guide.title), description: site.help.guide.seoDescription(found.guide.summary) };
}

async function Guide(p: Props) {
  const found = await find(p);
  if (!found?.guide) notFound();
  return <GuidePage group={found.group} guide={found.guide} />;
}

export default function HelpGuidePage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Guide params={params} />
    </Suspense>
  );
}
