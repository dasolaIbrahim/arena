import type { Metadata } from "next";
import { Tournaments } from "@/features/merchant/screens/Tournaments";

export const metadata: Metadata = { title: "Tournaments" };

export default function TournamentsPage() {
  return <Tournaments />;
}
