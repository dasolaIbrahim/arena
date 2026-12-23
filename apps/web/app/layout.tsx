import type { Metadata } from "next";
import { Sora } from "next/font/google";
import "@arena/tokens/tokens.css";
import "@arena/brand/brand.css";
import "./globals.css";
import { TeamAvatars } from "./TeamAvatars";

// Owner, 18 Dec 2026: "Use sora as the official typeface now: display and body font". One variable family for both roles;
// globals.css maps --font-display and --font-text to it. (Replaces Archivo Expanded + Inter Tight from the brand book.)
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
// The ARENA wordmark is Sora ExtraBold too (book ed. 2, pp 11-13), drawn as outlines in @arena/brand: no font to load.

export const metadata: Metadata = {
  title: "ARENA",
  description: "The home of local sport in Lagos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="floodlight" className={sora.variable}>
      <body><TeamAvatars>{children}</TeamAvatars></body>
    </html>
  );
}
