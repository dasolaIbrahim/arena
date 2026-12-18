import { PhoneApp } from "./PhoneApp";

export const metadata = { title: "Phone components" };

// In development the Expo web server runs on :8081; the hosted site serves the exported app under /phone/.
const BASE = process.env.NODE_ENV === "development" ? "http://localhost:8081/" : "/phone/";

export default function Phone() {
  return <PhoneApp base={BASE} />;
}
