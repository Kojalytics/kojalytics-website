import type { Metadata } from "next";
import SiteRoot, { siteViewport } from "../site-root";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

// Root layout of the English pages (/en …), so the server sends lang="en"; German: src/app/(de)/layout.tsx.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Koja Office 2027: 14 apps for Mac & Windows, no subscription",
    template: "%s | Koja Office",
  },
  description:
    "Koja Office: 14 apps for Mac and Windows, from office and PDF to photo, video and CAD. Pay once, no subscription, works offline.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "en_US",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Koja Office on a Mac" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport = siteViewport;

// Rebuilt at least hourly, like the German pages (see src/app/(de)/layout.tsx).
export const revalidate = 3600;

export default function EnglishRootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteRoot lang="en">{children}</SiteRoot>;
}
