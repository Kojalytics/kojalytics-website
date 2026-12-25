import { longDate, type Lang } from "@/lib/i18n";
import { money, type Currency } from "@/lib/currency";
import {
  isSaleOn,
  regularIn,
  saleEndsMs,
  saleIn,
  saleLabel,
  saleLastDay,
  salePercentIn,
  type PriceSettings,
  CYBER_WEEK,
  cyberWeekRunning,
} from "@/lib/price-settings";

/**
 * The one public offer for Koja Office: the sale the owner sets in /admin/preise (src/lib/price-settings.ts), shown by
 * the header (the black-white-yellow chip, straight to checkout), the phone menu, the Koja Office band above the footer,
 * the teasers and every price on the Koja pages, with the regular price struck through. The checkout charges the sale
 * price itself (src/app/api/license/checkout), no code needed. At its end the site switches back by itself: the inline
 * script in layout.tsx hides .offer-live at once, and the pages are rebuilt within the hour.
 *
 * Until 2 Dec 2026 the offer was a Stripe code (CYBER49) fixed in this file; the public codes of earlier campaigns
 * would undercut today's prices, so they are refused everywhere: in links, in the price section and in the checkout
 * (findDiscount). Other codes from Stripe (support, partners) keep working, on top of a running sale too.
 */
export const OLD_OFFER_CODES = ["KOJA50-B7RT", "CYBER49", "CYBERWEEK49", "CYBER38"];
/**
 * CYBER38 is the code of the running Cyber Week sale while CYBER_WEEK is on (src/lib/price-settings.ts). CYBERWEEK49,
 * its code until 4 Dec 2026, still stands for the same sale then (ads and links from before), so it gives 49 € as well.
 * With CYBER_WEEK off, both are refused like the other old codes.
 */
const CYBER_WEEK_FORMER_CODES = ["CYBERWEEK49"];
const isCyberWeekCode = (code: string) =>
  cyberWeekRunning() && (code === CYBER_WEEK.code || CYBER_WEEK_FORMER_CODES.includes(code));
export const isOldOfferCode = (code: string | null | undefined) =>
  !!code && OLD_OFFER_CODES.includes(code.trim().toUpperCase()) && !isCyberWeekCode(code.trim().toUpperCase());

/** Whether a code is the one the running sale comes with (it is never sent as an extra discount). */
export const isSaleCode = (code: string | null | undefined, prices: PriceSettings) =>
  !!code &&
  !!prices.saleCode &&
  (code.trim().toUpperCase() === prices.saleCode.toUpperCase() ||
    (prices.saleCode.toUpperCase() === CYBER_WEEK.code && isCyberWeekCode(code.trim().toUpperCase())));

/** A code of a public campaign that is not the running sale's: refused, it would undercut the price (in Switzerland CYBER38 too). */
export const isRefusedCode = (code: string, prices: PriceSettings) =>
  isOldOfferCode(code) || (OLD_OFFER_CODES.includes(code.trim().toUpperCase()) && !isSaleCode(code, prices));

/** Whether the sale is on at `now` (ms since 1970). */
export const isOfferRunning = (prices: PriceSettings, now: number = Date.now()) => isSaleOn(prices, now);

/**
 * When the inline script in layout.tsx switches a page built during the sale to the regular price (ms since 1970): the
 * sale's end, a far future without one, 0 while no sale is on.
 */
export const offerEndsMs = (prices: PriceSettings, now: number = Date.now()) =>
  isSaleOn(prices, now) ? Math.min(saleEndsMs(prices), 8_640_000_000_000_000) : 0;

/**
 * The sale's words in a language and currency: price "39 €" / "$39", regular "49 €", percent 21 (rounded up), label
 * "Black Friday", last day "30. November 2026" / "30 November 2026" and "30.11." / "30 November" (null without an end).
 */
export function offerText(lang: Lang, cur: Currency, prices: PriceSettings) {
  const last = saleLastDay(prices);
  const sale = saleIn(prices, cur) ?? regularIn(prices, cur);
  return {
    price: money(sale, cur, lang),
    cents: sale,
    regular: money(regularIn(prices, cur), cur, lang),
    percent: salePercentIn(prices, cur),
    label: saleLabel(prices, lang),
    endLong: last ? longDate(last, lang) : null,
    endShort: last ? (lang === "de" ? `${last.slice(8, 10)}.${last.slice(5, 7)}.` : longDate(last, "en").replace(/ \d{4}$/, "")) : null,
  };
}

/** "−21 %" / "−21%" */
export const percentText = (percent: number, lang: Lang) => (lang === "de" ? `−${percent} %` : `−${percent}%`);

/**
 * The sale as a discount in the discount store (src/lib/discount-store.ts), so every price and buy button on the Koja
 * pages shows the sale price from the first paint. Its code is empty: it is never sent to the checkout, which charges
 * the sale price by itself.
 */
export const SALE_CODE = "";
export const isSaleDiscount = (d: { code: string } | null | undefined) => !!d && d.code === SALE_CODE;
export const offerDiscount = (cur: Currency, prices: PriceSettings) => ({
  code: SALE_CODE,
  label: percentText(salePercentIn(prices, cur), "de"),
  duration: "once" as const,
  months: null,
  prices: { lifetime: saleIn(prices, cur) ?? regularIn(prices, cur) },
});
