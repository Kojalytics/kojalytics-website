import type { Metadata } from "next";
import SiteRoot, { siteViewport } from "../site-root";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

// Root layout of the German pages (and the AI Headshot pages under [locale]); English: src/app/en/layout.tsx.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Koja Office 2027: 14 Apps für Mac & Windows ohne Abo",
    template: "%s | Koja Office",
  },
  description:
    "Koja Office: 14 Apps für Mac und Windows, von Office und PDF bis Foto, Video und CAD. Einmal zahlen, kein Abo, läuft offline.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "de_DE",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Koja Office auf dem Mac" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = siteViewport;

// Every page is rebuilt at least hourly, with the prices at most 5 minutes old (src/lib/price-store.ts), so a sale that
// ended shows the regular price in the HTML too, not only after the inline script; and right after a change in
// /admin/preise or /admin/bewertungen.
export const revalidate = 3600;

export default function GermanRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteRoot lang="de">{children}</SiteRoot>;
}
