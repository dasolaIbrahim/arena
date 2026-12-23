import type { Metadata } from "next";
import { site } from "@arena/copy";
import { Offside, WebsiteShell } from "@/features/site/shell";

// Any address the site doesn't have is offside, shown in the website's frame. The static export writes this page as
// 404.html, which the host serves with a 404 status for every missing address (owner, 23 Dec 2026, 13:42: the website
// is the root of the site; the hub lives at /hub/).
export const metadata: Metadata = { title: `${site.notFound.headline} · ${site.name}`, robots: { index: false, follow: false } };

export default function NotFound() {
  return (
    <WebsiteShell>
      <Offside />
    </WebsiteShell>
  );
}
