import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import type { ReactNode } from "react";
import { brand, siteUrl } from "@/config/brand";
import { PageBehaviour } from "@/lib/analytics/listener";
import { AnalyticsScript } from "@/lib/analytics/script";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  variable: "--font-archivo",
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
    <html lang="ro" className={archivo.variable}>
      <head>
        <link rel="stylesheet" href="/site-theme.css" />
      </head>
      <body>
        <a
          href="#continut"
          className="fixed top-2 left-2 z-50 -translate-y-24 bg-ink px-4 py-3 font-bold text-paper focus:translate-y-0"
        >
          Sari la conținut
        </a>
        {children}
        <PageBehaviour />
        <AnalyticsScript />
      </body>
    </html>
  );
}
