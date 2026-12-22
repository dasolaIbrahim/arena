import type { Metadata } from "next";
import { SHARE_KINDS, isShareKind } from "@arena/api";
import { shareFallback } from "@arena/mocks";
import { SharePage, shareMetadata } from "../SharePage";

// A kind's own page: where a link the build never drew lands (a tournament made today, a new arena). Its preview is the
// kind's card; the action finds the thing from the address.
export function generateStaticParams() {
  return SHARE_KINDS.map((kind) => ({ kind }));
}

type Params = { params: Promise<{ kind: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { kind } = await params;
  return isShareKind(kind) ? shareMetadata(shareFallback(kind), false) : {};
}

export default async function SharedKind({ params }: Params) {
  const { kind } = await params;
  return isShareKind(kind) ? <SharePage item={shareFallback(kind)} own={false} /> : null;
}
