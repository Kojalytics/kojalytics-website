import type { Lang } from "@/lib/i18n";
import { money, planCents, type Currency } from "@/lib/currency";
import { BASE_LIFETIME, isSaleOn, type PriceSettings } from "@/lib/price-settings";

export const TRIAL_DAYS = 3;

/**
 * The plans' German words. The one-time price here is the price as written into texts (49 €), and the Digistore24
 * partner page's fixed price; what the site shows and Stripe charges comes from /admin/preise (planText, planCents).
 */
export const PLANS = {
  monthly: { cents: 1999, label: "19,99 €", per: "pro Monat", name: "Monatlich" },
  lifetime: { cents: 4900, label: "49 €", per: "einmalig", name: "Einmalkauf" },
} as const;

export type Plan = keyof typeof PLANS;

/** The plans' words on English pages (PLANS keeps the German ones). Use planText(plan, lang). */
const PLANS_EN = {
  monthly: { label: "€19.99", per: "a month", name: "Monthly" },
  lifetime: { label: "€49", per: "one-time", name: "One-time purchase" },
} as const;

/**
 * A plan's words and regular price for a page: German or English, in the visitor's currency, with the one-time price
 * from /admin/preise (`prices`). `cents` is the price in that currency; at 49 € the German label is exactly PLANS' label.
 */
export function planText(plan: Plan, lang: Lang, cur: Currency, prices: PriceSettings) {
  const words = lang === "de" ? PLANS[plan] : { ...PLANS[plan], ...PLANS_EN[plan] };
  const cents = planCents(plan, cur, prices);
  if (cur === "EUR" && cents === (plan === "lifetime" ? BASE_LIFETIME.EUR : PLANS.monthly.cents)) return { ...words, cents };
  return { ...words, cents, label: money(cents, cur, lang) };
}

/**
 * The prices as running text names them ("$49 once", the price comparison, the meta description): while a sale is on,
 * the sale price is the price, so the text matches the ads and the checkout. The struck-through regular price stays
 * where it is shown as such (LifetimePrice, BandPrice, Navigation), which read `prices` itself.
 */
export const textPrices = (prices: PriceSettings, now: number = Date.now()): PriceSettings =>
  isSaleOn(prices, now) ? { ...prices, standard: prices.sale!, sale: null } : prices;

// The release files on GitHub. Visitors and e-mails only see the DOWNLOAD_PATH addresses: our server fetches the file
// from GitHub and streams it under kojalytics.com (src/app/download/[platform]/route.ts).
export const LAUNCHER_DOWNLOAD_URL =
  "https://github.com/Kojalytics/craft-launcher/releases/latest/download/Kojalytics-Launcher.dmg";
export const DOWNLOAD_PATH = "/download/mac";
export const LAUNCHER_DOWNLOAD_URL_WINDOWS =
  "https://github.com/Kojalytics/craft-launcher/releases/latest/download/Kojalytics-Launcher.msi";
export const DOWNLOAD_PATH_WINDOWS = "/download/windows";
