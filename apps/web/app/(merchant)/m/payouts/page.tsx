import type { Metadata } from "next";
import { Payouts } from "@/features/merchant/screens/Payouts";

export const metadata: Metadata = { title: "Payouts" };

export default function PayoutsPage() {
  return <Payouts />;
}
