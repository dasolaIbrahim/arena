import type { Metadata } from "next";
import { Arenas } from "@/features/merchant/screens/Arenas";

export const metadata: Metadata = { title: "Arenas" };

export default function ArenasPage() {
  return <Arenas />;
}
