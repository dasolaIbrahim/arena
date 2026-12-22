import type { Metadata } from "next";
import { Bookings } from "@/features/merchant/screens/Bookings";

export const metadata: Metadata = { title: "Bookings" };

export default function BookingsPage() {
  return <Bookings />;
}
