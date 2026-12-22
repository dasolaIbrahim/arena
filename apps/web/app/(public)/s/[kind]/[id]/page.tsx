import type { Metadata } from "next";
import { isShareKind } from "@arena/api";
import { shareItem, shareItems } from "@arena/mocks";
import { SharePage, shareMetadata } from "../../SharePage";

// One page per shared thing the demo knows (the build draws its og.png and story.png beside it,
// scripts/build-share-images.mjs). Anything else falls back to its kind's page (public/_redirects).
export function generateStaticParams() {
  return shareItems().map((i) => ({ kind: i.kind, id: i.id }));
}

type Params = { params: Promise<{ kind: string; id: string }> };
const find = async ({ params }: Params) => {
  const { kind, id } = await params;
  return isShareKind(kind) ? shareItem(kind, decodeURIComponent(id)) : undefined;
};

export async function generateMetadata(p: Params): Promise<Metadata> {
  const item = await find(p);
  return item ? shareMetadata(item, true) : {};
}

export default async function SharedThing(p: Params) {
  const item = await find(p);
  return item ? <SharePage item={item} own /> : null;
}
