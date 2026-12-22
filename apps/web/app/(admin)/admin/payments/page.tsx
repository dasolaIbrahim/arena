import type { Metadata } from "next";
import { Payments } from "@/features/admin/screens/Payments";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  return <Payments />;
}
