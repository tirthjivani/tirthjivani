import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono } from "next/font/google";
import localFont from "next/font/local";
import { ClickSound } from "@/components/shell/ClickSound";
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

// Riteblock, by Ritesh Nayak, a friend. Used with his blessing.
const riteblock = localFont({
  src: "./fonts/Riteblock-Regular.woff2",
  variable: "--font-riteblock",
  weight: "400",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  adjustFontFallback: false,
});

// Variable, so one file covers every weight.
const atkinsonMono = Atkinson_Hyperlegible_Mono({
  subsets: ["latin"],
  variable: "--font-atkinson-mono",
  display: "swap",
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  adjustFontFallback: false,
});

const TITLE = `${TOOL.name} - Tirth Jivani`;

export const metadata: Metadata = {
  metadataBase: new URL(TOOL.url),
  title: TITLE,
  description: TOOL.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Tirth Jivani",
    title: TITLE,
    description: TOOL.description,
    url: "/",
    images: [TOOL.image],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: TOOL.description, images: [TOOL.image] },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${circular.variable} ${riteblock.variable} ${atkinsonMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* The theme chosen last time (ThemeToggle), before paint, so a light
            page never flashes dark. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('theme');if(t==='light'){document.documentElement.classList.add('light');}}catch(e){}})();`,
          }}
        />
      </head>
      <body className="flex min-h-full flex-col" suppressHydrationWarning>
        <ClickSound />
        <Music />
        {children}
      </body>
    </html>
  );
}
