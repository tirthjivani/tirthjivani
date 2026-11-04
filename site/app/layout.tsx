import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Music } from "@/components/shell/Music";
import { TOOL } from "@/tool.config";
import "./globals.css";

// The portfolio's three faces: Circular for words, Riteblock for the logo,
// Atkinson Hyperlegible Mono for labels. The first two come down from
// tirthjivani.in before each build (scripts/prepare.mjs).
const circular = localFont({
  src: [
    { path: "./fonts/CircularStd-Book.otf", weight: "400", style: "normal" },
    { path: "./fonts/CircularStd-Medium.otf", weight: "500", style: "normal" },
  ],
  variable: "--font-circular",
  display: "swap",
});

const riteblock = localFont({
  src: "./fonts/Riteblock-Regular.woff2",
  variable: "--font-riteblock",
  display: "swap",
  adjustFontFallback: false,
});

const atkinsonMono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-atkinson-mono",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: `${TOOL.name} - Tirth Jivani`,
  description: TOOL.description,
  openGraph: { title: `${TOOL.name} - Tirth Jivani`, description: TOOL.description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${circular.variable} ${riteblock.variable} ${atkinsonMono.variable} antialiased`}
    >
      <body className="min-h-svh font-sans">
        {children}
        <Music />
      </body>
    </html>
  );
}
