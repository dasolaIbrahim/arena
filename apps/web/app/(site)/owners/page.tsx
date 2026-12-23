import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Owners } from "@/features/site/pages/Owners";

export const metadata: Metadata = { title: site.owners.seo.title, description: site.owners.seo.description };

export default function OwnersPage() {
  return <Owners />;
}
