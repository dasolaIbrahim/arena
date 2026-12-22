"use client";
// A link the build never drew (a tournament made today, a new arena, a code made after the build) lands on its kind's
// page; the address still names the thing, so the one action goes to it where the phone app can open it.
import { useEffect, useState } from "react";
import type { ShareKind } from "@arena/api";
import { Icon } from "@arena/ui-web";

function pathFor(kind: ShareKind, id: string) {
  if (!id) return "/phone/";
  if (kind === "tournament" || kind === "results") return `/phone/tournaments/${encodeURIComponent(id)}`;
  if (kind === "invite") return `/phone/?ref=${encodeURIComponent(id.toUpperCase())}`;
  return "/phone/";
}

export function FallbackAction({ kind, label, className }: { kind: ShareKind; label: string; className: string }) {
  const [href, setHref] = useState("/phone/");
  useEffect(() => {
    const id = decodeURIComponent(location.pathname.split("/").filter(Boolean)[2] ?? "");
    setHref(pathFor(kind, id));
  }, [kind]);
  return <a className={className} href={href}>{label}<Icon name="chevron" size={20} /></a>;
}
