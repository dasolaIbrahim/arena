import { useLocalSearchParams } from "expo-router";
import { WriteReviewScreen } from "@/features/feed/WriteReview";
import { one } from "@/features/bookings/lib";

export default function Review() {
  const { bookingId } = useLocalSearchParams<{ bookingId: string }>();
  return <WriteReviewScreen bookingId={one(bookingId)} />;
}
