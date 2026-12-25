// The currency a visitor pays in follows the language of the page: euros on the German pages, US dollars on the English
// ones (currencyFor). Prices are fixed per currency (round prices, not converted); Checkout charges the same amount in the
// same currency (src/app/api/license/checkout/route.ts).

import type { Lang } from "@/lib/i18n";
import type { Plan } from "@/lib/pricing";
import { BASE_LIFETIME, regularIn, type PriceSettings } from "@/lib/price-settings";

export type Currency = "EUR" | "USD" | "GBP" | "CHF" | "CAD" | "AUD";
export const CURRENCIES: Currency[] = ["EUR", "USD", "GBP", "CHF", "CAD", "AUD"];

/** The monthly price in the smallest unit (cents, pence, Rappen). EUR must match PLANS in src/lib/pricing.ts. */
export const MONTHLY: Record<Currency, number> = { EUR: 1999, USD: 1999, GBP: 1699, CHF: 1990, CAD: 2799, AUD: 2999 };

/**
 * A plan's regular price in a currency, in its smallest unit. The monthly price is fixed here; the one-time price is the
 * one the owner set in /admin/preise (src/lib/price-settings.ts), the same amount in euros and dollars.
 */
export const planCents = (plan: Plan, cur: Currency, prices: PriceSettings) => (plan === "monthly" ? MONTHLY[cur] : regularIn(prices, cur));

/**
 * The currency of a page: the German pages (Germany, Austria, Switzerland) sell in euros, the English pages (everyone
 * else) in US dollars. Visitors from Canada pay in Canadian dollars instead, in either language (currencyIn in
 * src/lib/market.ts). The other currencies stay defined for orders placed in them before November 2026.
 */
export const currencyFor = (lang: Lang): Currency => (lang === "en" ? "USD" : "EUR");

export const isCurrency = (value: unknown): value is Currency => typeof value === "string" && (CURRENCIES as string[]).includes(value);

/** Prices include German VAT only in euros; outside the EU no German VAT is charged. */
export const vatIncluded = (cur: Currency) => cur === "EUR";

/**
 * An amount for display: "79 €" / "€79" in euros (exactly as before), "$79", "£69", "CHF 79", "CA$109", "A$119" in the
 * other currencies. Whole amounts without decimals, unless `withCents` (receipts: "79,00 €").
 */
export function money(cents: number, cur: Currency, lang: Lang, withCents = false): string {
  const digits = withCents || cents % 100 ? 2 : 0;
  if (cur === "EUR") {
    const n = (cents / 100).toLocaleString(lang === "de" ? "de-DE" : "en-IE", { minimumFractionDigits: digits, maximumFractionDigits: 2 });
    return lang === "de" ? `${n} €` : `€${n}`;
  }
  const locale = cur === "CHF" ? "de-CH" : lang === "de" ? "de-DE" : cur === "GBP" ? "en-GB" : "en-US";
  return new Intl.NumberFormat(locale, { style: "currency", currency: cur, minimumFractionDigits: digits, maximumFractionDigits: 2 }).format(cents / 100);
}

/**
 * Plan prices written into texts as they were when written ("19,99 €" and "49 €" / "€19.99" and "€49", or "$19.99"
 * and "$49" in English texts written for dollars), replaced with
 * the visitor's prices: the one-time price the owner set in /admin/preise, in the visitor's currency. With the prices as
 * written the text comes back unchanged. Other amounts (competitors' prices) stay as they are.
 */
export function localizePrices(text: string, lang: Lang, cur: Currency, prices: PriceSettings): string {
  const lifetime = regularIn(prices, cur);
  if (cur === "EUR" && lifetime === BASE_LIFETIME.EUR) return text;
  const swap: [RegExp, number][] =
    lang === "de"
      ? [
          [/(?<![\d,.])19,99[\s ]?€/g, MONTHLY[cur]],
          [/(?<![\d,.])49[\s ]?€/g, lifetime],
        ]
      : [
          [/[€$]19\.99(?!\d)/g, MONTHLY[cur]],
          [/[€$]49(?!\d|[.,]\d)/g, lifetime],
        ];
  const own = swap.reduce((t, [re, cents]) => t.replace(re, () => money(cents, cur, lang)), text);
  // Next to Canadian dollars a plain "$" would be read as one: other manufacturers' US prices say so ("US$69.99").
  return cur === "CAD" ? own.replace(/(?<![A-Z])\$(?=\d)/g, "US$") : own;
}

/** localizePrices for every string in a JSON-like value (the app copy). */
export function localizeAll<T>(value: T, lang: Lang, cur: Currency, prices: PriceSettings): T {
  if (cur === "EUR" && regularIn(prices, cur) === BASE_LIFETIME.EUR) return value;
  if (typeof value === "string") return localizePrices(value, lang, cur, prices) as T;
  if (Array.isArray(value)) return value.map((v) => localizeAll(v, lang, cur, prices)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localizeAll(v, lang, cur, prices)])) as T;
  return value;
}
