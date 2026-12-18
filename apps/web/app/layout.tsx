import type { Metadata } from "next";
import { Archivo, Inter_Tight } from "next/font/google";
import "@arena/tokens/tokens.css";
import "@arena/brand/brand.css";
import "./globals.css";

// Display: Archivo with the width axis, set to 125 (Expanded) by the tokens. Text: Inter Tight. Brand book pp 19-21.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display", display: "swap" });
const text = Inter_Tight({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export const metadata: Metadata = {
  title: "ARENA",
  description: "The home of local sport in Lagos.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="floodlight" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
