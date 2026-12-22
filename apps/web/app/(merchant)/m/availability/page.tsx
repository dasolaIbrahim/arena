import type { Metadata } from "next";
import { Availability } from "@/features/merchant/screens/Availability";

export const metadata: Metadata = { title: "Availability" };

export default function AvailabilityPage() {
  return <Availability />;
}
