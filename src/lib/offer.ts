import { PLANS } from "@/lib/pricing";
import { euro as euroIn, longDate, type Lang } from "@/lib/i18n";
import { PRICES, money, type Currency } from "@/lib/currency";

/**
 * The one public offer for Koja Office, used by the header, the phone menu, the Koja Office band above the footer and
 * the teasers. Cyber Monday 2026 (owner decision, 29 Nov 2026): the code CYBER49 brings the one-time licence from
 * 79 € / $79 to 49 € / $49 (Stripe coupon "Cyber Monday 2026: Koja Office 49": 37.98 %, once, lifetime only via
 * metadata koja_plans, redeemable until 2 Dec 2026 23:59 CET). It runs until the end of 2 December 2026, Berlin time,
 * and is never extended automatically. After the end the site shows the regular price, links to /software without a
 * code, and findDiscount (src/lib/discounts.ts) no longer accepts the code.
 */
export const OFFER_CODE = "CYBER49";
/** 79 → 49: Stripe rounds the 30,0042 € discount to 30,00 €, and Math.round below gives 4900 as well. */
export const OFFER_PERCENT = 37.98;
/**
 * The earlier introductory code (50 %, paused since 27 Nov 2026). Ad links still carry it; while CYBER49 runs, a link
 * with it must not undercut the offer, so links ignore it (typed in by hand it still works, for codes given out by
 * support).
 */
export const OLD_OFFER_CODES = ["KOJA50-B7RT"];
export const isOldOfferCode = (code: string | null | undefined) => !!code && OLD_OFFER_CODES.includes(code.trim().toUpperCase());
/** Linked with a plain <a> (a full page load), so /software reads the code from the URL even when coming from /software. */
export const OFFER_HREF = `/?code=${OFFER_CODE}`;
/** The last day of the offer (ISO date). It runs until the end of this day, Berlin time. */
export const OFFER_LAST_DAY = "2026-12-02";

const [year, month, day] = OFFER_LAST_DAY.split("-").map(Number);
const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
// Midnight after the last day in Berlin. Winter time there (CET, UTC+1): 23:00 UTC.
const endsMs = Date.UTC(year, month - 1, day + 1) - 60 * 60 * 1000;

/** "30. November 2026" */
export const OFFER_END_LONG = `${day}. ${MONTHS[month - 1]} ${year}`;
/** "30.11." */
export const OFFER_END_SHORT = `${String(day).padStart(2, "0")}.${String(month).padStart(2, "0")}.`;

/**
 * true pauses the offer: the site shows the regular price everywhere (79 € / $79), no offer band, teaser or pre-applied
 * code, and ad links with ?code= no longer apply it. Typed into the price section or Stripe's code field, the code still
 * works (findDiscount), as long as Stripe accepts it.
 */
export const OFFER_PAUSED = false;

/** Whether the offer still runs (and is shown) at `now` (ms since 1970). */
export const isOfferRunning = (now: number = Date.now()) => !OFFER_PAUSED && now < endsMs;

/** The end as ms since 1970, for the inline script in layout.tsx that switches static pages over at the end (0 while paused). */
export const OFFER_ENDS_MS = OFFER_PAUSED ? 0 : endsMs;

const euro = (cents: number) =>
  (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " €";

const offerCents = Math.round((PLANS.lifetime.cents * (100 - OFFER_PERCENT)) / 100);
/** "49 €": the one-time price with the code, from PLANS.lifetime. */
export const OFFER_PRICE = euro(offerCents);
/** "Cyber Monday": the tag next to the offer price (a percentage like −37,98 % reads oddly). */
export const OFFER_LABEL = "Cyber Monday";

/** The offer's words in a language: price "49 €" / "$49", label "Cyber Monday", end "2. Dezember 2026" / "2 December 2026". */
export const offerText = (lang: Lang, cur: Currency = "EUR") => {
  const words =
    lang === "de"
      ? { price: OFFER_PRICE, label: OFFER_LABEL, endLong: OFFER_END_LONG, endShort: OFFER_END_SHORT }
      : { price: euroIn(offerCents, "en"), label: OFFER_LABEL, endLong: longDate(OFFER_LAST_DAY, "en"), endShort: longDate(OFFER_LAST_DAY, "en").replace(/ \d{4}$/, "") };
  return cur === "EUR" ? words : { ...words, price: money(offerCentsIn(cur), cur, lang) };
};

/** The one-time price with the offer code in a currency, in its smallest unit. */
export const offerCentsIn = (cur: Currency) => Math.round((PRICES[cur].lifetime * (100 - OFFER_PERCENT)) / 100);

/** OFFER_DISCOUNT with the reduced price in the visitor's currency (one object per currency: the discount store compares them). */
const OFFER_IN: Partial<Record<Currency, typeof OFFER_DISCOUNT>> = {};
export const offerDiscount = (cur: Currency): typeof OFFER_DISCOUNT =>
  cur === "EUR" ? OFFER_DISCOUNT : (OFFER_IN[cur] ??= { ...OFFER_DISCOUNT, prices: { lifetime: offerCentsIn(cur) } });

/**
 * The offer as a discount, already applied on the Koja pages (/software, app pages) while it runs, so their prices and
 * buy buttons show 49 € from the first paint, without a code in the link. Lifetime licence only; the checkout gets
 * the code and Stripe checks it there.
 */
export const OFFER_DISCOUNT = {
  code: OFFER_CODE,
  label: OFFER_LABEL,
  duration: "once" as const,
  months: null,
  prices: { lifetime: offerCents },
};

/**
 * The lowest price of the last 30 days before the offer (§ 11 PAngV): the 50 % introductory offer sold the licence for
 * 39,50 € / $39.50 until 27 Nov 2026. Every offer price names it; none shows the regular price struck through as the
 * reference (the reduction would have to be measured against this lowest price). Update it with every new offer.
 */
export const LOWEST_30_DAYS_CENTS = 3950;
/** "Niedrigster Preis der letzten 30 Tage: 39,50 €" / "Lowest price in the last 30 days: $39.50" */
export const lowest30Text = (lang: Lang, cur: Currency = "EUR") =>
  `${lang === "de" ? "Niedrigster Preis der letzten 30 Tage" : "Lowest price in the last 30 days"}: ${money(LOWEST_30_DAYS_CENTS, cur, lang)}`;

/** Whether a code (from a link or the price section) is this offer's code. Stripe codes ignore case. */
export const isOfferCode = (code: string | null | undefined) => !!code && code.trim().toUpperCase() === OFFER_CODE;
