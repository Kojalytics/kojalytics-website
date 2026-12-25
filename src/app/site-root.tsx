import type { Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import Consent from "@/components/Consent";
import { ORGANIZATION_JSON_LD, WEBSITE_JSON_LD, jsonLd } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import { offerEndsMs } from "@/lib/offer";
import { getPrices } from "@/lib/price-store";
import { PricesProvider } from "@/lib/use-prices";
import { CurrencyProvider } from "@/lib/use-currency";
import { pageCurrency, pageMarket } from "@/lib/page-market";

/*
 * The <html> of every page, shared by the two root layouts: src/app/(de)/layout.tsx (German pages) and
 * src/app/en/layout.tsx (/en …). Two root layouts, so the server already sends lang="de" or lang="en": crawlers that run
 * no JavaScript (Bing, AI bots) read the right language. Going from one language to the other loads the page anew.
 */

// Headlines: Archivo, latin, fixed at width 112 (the one width every headline uses, globals.css .display) with the weight
// axis from 500 to 900. Made from Google's Archivo with fontTools' instancer: 34 KB instead of 90 KB with the width axis.
const heading = localFont({
  src: [{ path: "./fonts/archivo-112.woff2", weight: "500 900", style: "normal" }],
  variable: "--font-heading",
  display: "swap",
});

const body = Geist({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

// Mono for codes (discount code, licence key, cookie names).
const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono-ui",
  display: "swap",
  // Small labels only: not worth a preload that competes with the headline font.
  preload: false,
});

/** Phones: the dark header's colour for the status bar (updated while scrolling in Navigation.tsx); wide screens: white. */
export const siteViewport: Viewport = {
  themeColor: [
    { media: "(max-width: 1023px)", color: "#0e0e10" },
    { media: "(min-width: 1024px)", color: "#ffffff" },
  ],
};

export default async function SiteRoot({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  // The prices from /admin/preise (src/lib/price-store.ts), for every price on every page.
  const prices = await getPrices();
  // The copies for Canada (src/app/ca): Canadian dollars for every price below, whatever the language.
  const canada = pageMarket() === "CA";
  const content = (
    <>
      {children}
      {/* After the page in the HTML (it is position: fixed, so the order changes nothing on screen): crawlers read
          the page's own heading and text first, not the cookie dialog's. */}
      <Consent />
    </>
  );
  return (
    // suppressHydrationWarning: the inline script below adds "js", data-kj-consent and data-offer-over to <html> before hydration.
    <html lang={lang} className={`${heading.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {/* Marks JS as available (for scroll reveals), hides the server-rendered cookie banner before the
            first paint for visitors who already chose. Without a sale, or once it has ended (src/lib/offer.ts), it sets
            data-offer-over, so pages built before the end show the regular price from the first paint (.offer-live /
            .offer-over in globals.css). */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.classList.add('js');" +
              `if(Date.now()>=${offerEndsMs(prices)})d.setAttribute('data-offer-over','');` +
              "try{if(localStorage.getItem('kj-consent-v1'))d.setAttribute('data-kj-consent','')}catch(e){}" +
              // A tap on the cookie banner before React has loaded (seconds on a slow phone, e.g. in the Instagram or
              // Facebook app) would be lost. "Accept all" is stored and closes the banner at once (the Meta pixel etc.
              // load once React is there), "Reject" opens its second layer then (Consent.tsx). Once React runs, it
              // sets data-kj-ready and handles every tap itself.
              "document.addEventListener('click',function(e){if(d.hasAttribute('data-kj-ready'))return;" +
              "var b=e.target&&e.target.closest&&e.target.closest('[data-kj-early]');if(!b)return;" +
              "if(b.getAttribute('data-kj-early')==='accept'){try{localStorage.setItem('kj-consent-v1','granted')}catch(e){}" +
              "d.setAttribute('data-kj-consent','')}else window.__kjEarly='reject'},true)})()",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ORGANIZATION_JSON_LD)} />
        <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(WEBSITE_JSON_LD)} />
        <PricesProvider prices={prices}>
          {canada ? <CurrencyProvider currency={pageCurrency(lang)}>{content}</CurrencyProvider> : content}
        </PricesProvider>
      </body>
    </html>
  );
}
