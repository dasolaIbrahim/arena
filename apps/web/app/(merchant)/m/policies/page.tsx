import type { Metadata } from "next";
import { Policies } from "@/features/merchant/screens/Policies";

export const metadata: Metadata = { title: "Policies" };

export default function PoliciesPage() {
  return <Policies />;
}
