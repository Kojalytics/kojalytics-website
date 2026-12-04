import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import Consent from "@/components/Consent";
import { ORGANIZATION_JSON_LD, SITE_NAME, SITE_URL, jsonLd } from "@/lib/site";
import { offerEndsMs } from "@/lib/offer";
import { getPrices } from "@/lib/price-store";
import { PricesProvider } from "@/lib/use-prices";
import "./globals.css";

// Headlines: Archivo with its width axis, set wide in globals.css (.display).
const heading = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-heading",
  display: "swap",
});

const body = Geist({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Mono micro-labels (.hud, buttons, tags).
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-ui",
  display: "swap",
  // Small labels only: not worth a preload that competes with the headline font.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Koja Office 2026: 13 Apps für Mac & Windows ohne Abo",
    template: "%s | Koja Office",
  },
  description:
    "Koja Office: 13 Apps für Mac und Windows, von Office und PDF bis Foto, Video und CAD. Einmal zahlen, kein Abo, läuft offline.",
  openGraph: {
    siteName: SITE_NAME,
    type: "website",
    locale: "de_DE",
    images: [{ url: "/og/software.jpg", width: 1200, height: 630, alt: "Koja Office auf dem Mac" }],
  },
  twitter: { card: "summary_large_image" },
};

/** Phones: the dark header's colour for the status bar (updated while scrolling in Navigation.tsx); wide screens: white. */
export const viewport: Viewport = {
  themeColor: [
    { media: "(max-width: 1023px)", color: "#0e0e10" },
    { media: "(min-width: 1024px)", color: "#ffffff" },
  ],
};

// Every page is rebuilt at least hourly, with the prices at most 5 minutes old (src/lib/price-store.ts), so a sale that
// ended shows the regular price in the HTML too, not only after the inline script below; and right after a change in
// /admin/preise or /admin/bewertungen.
export const revalidate = 3600;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // The prices from /admin/preise (src/lib/price-store.ts), for every price on every page.
  const prices = await getPrices();
  return (
    // suppressHydrationWarning: the inline script below adds "js", data-kj-consent and data-offer-over to <html> before hydration.
    <html lang="de" className={`${heading.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {/* Marks JS as available (for scroll reveals), hides the server-rendered cookie banner before the
            first paint for visitors who already chose. It sets lang="en" on English pages (/en …). Without a sale, or once it has ended (src/lib/offer.ts), it sets data-offer-over, so pages built
            before the end show the regular price from the first paint (.offer-live / .offer-over in globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');" +
              // English pages (/en …) share this root layout: mark the document English before anything is shown.
              "if(/^\\/en(\\/|$)/.test(location.pathname))d.lang='en';" +
              `if(Date.now()>=${offerEndsMs(prices)})d.setAttribute('data-offer-over','');` +
              "try{if(localStorage.getItem('kj-consent-v1'))d.setAttribute('data-kj-consent','')}catch(e){}})()",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ORGANIZATION_JSON_LD)} />
        <PricesProvider prices={prices}>
          {/* Before the page in the HTML (it is position: fixed, so the order changes nothing on screen): the dialog a
              first-time visitor sees arrives with the first bytes instead of after the whole page (LCP). */}
          <Consent />
          {children}
        </PricesProvider>
      </body>
    </html>
  );
}
