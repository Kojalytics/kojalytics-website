// Countries with their own price: today only Canada (owner decision, 25 Dec 2026). A visitor there sees and pays
// CANADA_LIFETIME in Canadian dollars on every page and in the checkout; everyone else, and everyone whose country
// Vercel can't tell, gets the page language's price as before (src/lib/currency.ts, src/lib/price-settings.ts).
//
// How it works: src/middleware.ts shows visitors from Canada the same pages built with the Canadian price (src/app/ca/…)
// under the usual addresses. The API routes that name or charge a price ask requestMarket(), so page and checkout decide
// by the same header.

import type { NextRequest } from "next/server";
import { currencyFor, type Currency } from "@/lib/currency";
import type { Lang } from "@/lib/i18n";
import { BASE_LIFETIME, type PriceSettings } from "@/lib/price-settings";

/** "CA": Canada. null: everywhere else, and unknown. */
export type Market = "CA" | null;

/** Test copies only (Vercel previews, a local dev server): ?land=ca shows them as from Canada, ?land=aus ends that. */
export const MARKET_TEST_PARAM = "land";
export const MARKET_TEST_COOKIE = "kj-land-test";
export const marketTestAllowed = () => process.env.VERCEL_ENV === "preview" || process.env.NODE_ENV === "development";

/** The market of a request, from the country Vercel reads from the visitor's IP address. */
export function requestMarket(request: NextRequest): Market {
  if (marketTestAllowed() && request.cookies.get(MARKET_TEST_COOKIE)?.value === "ca") return "CA";
  return request.headers.get("x-vercel-ip-country")?.toUpperCase() === "CA" ? "CA" : null;
}

/** The currency a visitor pays in: Canadian dollars in Canada in either language, else the page language's. */
export const currencyIn = (market: Market, lang: Lang): Currency => (market === "CA" ? "CAD" : currencyFor(lang));

/**
 * The prices that apply in a market. Canada has one plain price: no sale, no struck-through price and no sale code
 * (nothing was ever sold there at a higher Canadian price), and changes in /admin/preise don't move it.
 */
export const pricesIn = (market: Market, prices: PriceSettings): PriceSettings =>
  market === "CA"
    ? { standard: BASE_LIFETIME.EUR, sale: null, saleEndsAt: null, labelDe: "Aktion", labelEn: "Sale", adsPrice: null, since: "2026-12-25T00:00:00.000Z", saleCode: null }
    : prices;

// ---------------------------------------------------------------------------------------------------------------------
// The addresses of the pages built for Canada: /en/pricing is /ca/en/pricing, /preise is /ca/de/preise. Visitors never
// see them.

/**
 * The pages with a Canadian copy in src/app/ca (every page that shows a price or has the header's buy button). A new
 * page belongs in both places; test/canada-pages.test.mjs checks that. Without a copy Canada would see its usual price.
 * Left out on purpose: the thank-you pages (they report the purchase and show what was paid) and /software/partner
 * (sold by Digistore24 in euros).
 */
const GERMAN_PAGES =
  /^\/(|agb|datenschutz|fragen|impressum|kontakt|kuendigen|nach-dem-kauf|preise|preisvergleich|ratgeber|ratgeber\/[^/]+|software\/[a-z]+-koja|support|support\/(?:koja-mail|windows-installation)|warum-koja|web|widerrufen)$/;
const ENGLISH_PAGES =
  /^\/en(|\/(?:after-purchase|cancel|contact|faq|imprint|price-comparison|pricing|privacy|software\/[a-z]+-koja|support|support\/(?:koja-mail|windows-installation)|terms|web|why-koja|withdrawal))$/;

/** The Canadian copy of a page, or null if there is none. */
export function canadianPath(pathname: string): string | null {
  const path = pathname.replace(/\/$/, "") || "/";
  if (ENGLISH_PAGES.test(path)) return `/ca${path}`;
  return GERMAN_PAGES.test(path) ? `/ca/de${path === "/" ? "" : path}` : null;
}

/** The address visitors see for a page: "/ca/en/pricing" → "/en/pricing", "/ca/de" → "/". Others stay as they are. */
export function visiblePath(pathname: string): string {
  const m = /^\/ca\/(de|en)(\/.*)?$/.exec(pathname);
  if (!m) return pathname;
  return m[1] === "en" ? `/en${m[2] ?? ""}` : (m[2] ?? "/");
}
