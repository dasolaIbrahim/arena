import type { Metadata } from "next";
import { Archivo, Sora } from "next/font/google";
import "@arena/tokens/tokens.css";
import "@arena/brand/brand.css";
import "./globals.css";

// Owner, 18 Dec 2026: "Use sora as the official typeface now: display and body font". One variable family for both roles;
// globals.css maps --font-display and --font-text to it. (Replaces Archivo Expanded + Inter Tight from the brand book.)
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", display: "swap" });
// The ARENA wordmark is part of the logo, not UI type: it stays Archivo Expanded 800 (brand book p 6) until the owner says otherwise.
const wordmark = Archivo({ subsets: ["latin"], axes: ["wdth"], weight: "variable", variable: "--font-wordmark", display: "swap" });

export const metadata: Metadata = {
  title: "ARENA",
  description: "The home of local sport in Lagos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="floodlight" className={`${sora.variable} ${wordmark.variable}`}>
      <body>{children}</body>
    </html>
  );
}
