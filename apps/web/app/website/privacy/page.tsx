import type { Metadata } from "next";
import { site } from "@arena/copy";
import { LegalPage } from "@/features/website/legal/LegalPage";

export const metadata: Metadata = { title: site.privacy.seo.title, description: site.privacy.seo.description };

export default function PrivacyPage() {
  return <LegalPage page={site.privacy} />;
}
