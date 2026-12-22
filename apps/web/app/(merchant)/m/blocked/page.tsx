import type { Metadata } from "next";
import { Blocked } from "@/features/merchant/screens/Blocked";

export const metadata: Metadata = { title: "Blocked players" };

export default function BlockedPage() {
  return <Blocked />;
}
