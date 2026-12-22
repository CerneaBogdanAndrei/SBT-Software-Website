import type { Metadata, Viewport } from "next";
import { Gabarito, Onest } from "next/font/google";
import type { ReactNode } from "react";
import { brand, siteUrl } from "@/config/brand";
import { PageBehaviour } from "@/lib/analytics/listener";
import "./globals.css";

const gabarito = Gabarito({
  subsets: ["latin", "latin-ext"],
  variable: "--font-gabarito",
  display: "swap",
});

const onest = Onest({
  subsets: ["latin", "latin-ext"],
  variable: "--font-onest",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: brand.name,
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: brand.colors.accent,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro" className={`${gabarito.variable} ${onest.variable}`}>
      <head>
        <link rel="stylesheet" href="/site-theme.css" />
      </head>
      <body>
        <a
          href="#continut"
          className="fixed top-2 left-2 z-50 -translate-y-24 rounded-md bg-ink px-4 py-3 font-bold text-paper focus:translate-y-0"
        >
          Sari la conținut
        </a>
        {children}
        <PageBehaviour />
      </body>
    </html>
  );
}
