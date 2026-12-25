import { cache } from "react";
import { currencyIn, type Market } from "@/lib/market";
import type { Currency } from "@/lib/currency";
import type { Lang } from "@/lib/i18n";

/**
 * Server components only: the market the page being rendered is built for (src/lib/market.ts). One value per rendered
 * page (React's cache); the pages under src/app/ca set it before anything on them renders, all others leave it at null.
 */
const current = cache((): { market: Market } => ({ market: null }));

export const pageMarket = (): Market => current().market;

/** The currency of the page being rendered: euros on the German pages, US dollars on the English ones, CAD for Canada. */
export const pageCurrency = (lang: Lang): Currency => currencyIn(pageMarket(), lang);

/** For the legal texts, which name the euro price in either language: euros, or Canadian dollars for Canada. */
export const legalCurrency = (): Currency => (pageMarket() === "CA" ? "CAD" : "EUR");

/** A page, layout or generateMetadata of the site, rendered with the Canadian price (src/app/ca). */
export const inCanada =
  <Args extends unknown[], Result>(render: (...args: Args) => Result) =>
  (...args: Args): Result => {
    current().market = "CA";
    return render(...args);
  };
