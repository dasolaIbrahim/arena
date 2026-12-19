import { useLocalSearchParams } from "expo-router";
import { Times } from "@/features/book/Times";

export default function TimesRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Times id={String(id)} />;
}
