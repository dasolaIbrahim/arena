import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ARENA",
  description: "The home of local sport in Lagos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
