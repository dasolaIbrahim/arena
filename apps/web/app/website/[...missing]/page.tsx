import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Offside } from "@/features/site/shell";

// Any other address under /website/ is offside. The static export draws it once, at /website/404/, and the host serves
// it with a 404 status for every missing /website/ address (scripts/build-design-site.mjs writes the rule).
export function generateStaticParams() {
  return [{ missing: ["404"] }];
}

export const metadata: Metadata = { title: `${site.notFound.headline} · ${site.name}`, robots: { index: false, follow: false } };

export default function WebsiteMissing() {
  return <Offside />;
}
