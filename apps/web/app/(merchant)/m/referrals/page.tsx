import type { Metadata } from "next";
import { Referrals } from "@/features/merchant/screens/Referrals";

export const metadata: Metadata = { title: "Referrals" };

export default function ReferralsPage() {
  return <Referrals />;
}
