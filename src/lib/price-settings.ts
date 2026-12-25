// The one-time price of Koja Office and an optional sale, as the owner sets them in /admin/preise. Stored in Supabase
// (table koja_prices, one row per change, supabase/migrations/20261203120000_koja_prices.sql) and read by the site, the
// browser apps (/api/price) and the checkout (/api/license/checkout), so all three charge and show the same amount.
//
// No imports at run time: `npm test` loads this file directly with Node (test/price-settings.test.mjs).

import type { Currency } from "./currency";

/** One state of the prices, from `since` until the next change. Amounts in euro cents. */
export type PriceSettings = {
  /** The regular one-time price (the struck-through price while a sale runs). */
  standard: number;
  /** The sale price, or null for no sale. Lower than `standard`. */
  sale: number | null;
  /** When the sale ends (ISO time), or null: it runs until the owner switches it off. */
  saleEndsAt: string | null;
  /** The sale's name on the site: "Black Friday", "Aktion" … */
  labelDe: string;
  labelEn: string;
  /** The price the running Meta ads name (euro cents), for the panel's warning only. null: not set. */
  adsPrice: number | null;
  /** Since when this state applies (ISO time). */
  since: string;
  /**
   * A Stripe promotion code the sale runs with (Cyber Week: CYBER38), or none. Then the site names the code, and
   * Stripe's page shows the standard price with the code taken off; if Stripe doesn't take the code exactly to the sale
   * price, the checkout charges the sale price without it (src/app/api/license/checkout), never the standard price.
   */
  saleCode?: string | null;
};

export type PriceHistoryEntry = PriceSettings & { id?: number; note?: string | null };

/**
 * The one-time price for visitors from Switzerland, in Rappen: 9900 is CHF 99. To change it, change this number (and
 * deploy): every page, the browser apps, the emails and the checkout follow (src/lib/market.ts).
 */
export const SWITZERLAND_LIFETIME = 9900;

/**
 * The one-time price in each currency before the admin panel (src/lib/currency.ts kept it per currency). The admin sets
 * the euro price; every currency moves by the same amount ("10 € cheaper" is "$10 cheaper"), so 49 € stays $49.
 * Sold today: euros, US dollars and, only in Switzerland, Swiss francs. The others stay for orders placed in them before
 * November 2026.
 */
export const BASE_LIFETIME: Record<Currency, number> = { EUR: 4900, USD: 4900, GBP: 6900, CHF: SWITZERLAND_LIFETIME, CAD: 10900, AUD: 11900 };

/** Without a database (local, before the migration) or if it can't be read: 49 € / $49, no sale. */
export const DEFAULT_PRICES: PriceSettings = {
  standard: 4900,
  sale: null,
  saleEndsAt: null,
  labelDe: "Aktion",
  labelEn: "Sale",
  adsPrice: 4900,
  since: "2026-12-02T23:00:00.000Z",
};

/**
 * The Cyber Week sale, switched in code: `on: true` overrides the prices from /admin/preise everywhere (site, browser
 * apps, checkout): 79 € / $79 struck through, 49 € / $49 with the code CYBER38 applied by itself, no end date.
 * Until 4 Dec 2026 the code was CYBERWEEK49; while the sale is on it still counts as the sale code (src/lib/offer.ts).
 * Switch off with `on: false` (and a deployment): back to the prices from the panel (49 € without a sale).
 *
 * `endsAt`: the sale's real end (ISO time, e.g. endOfBerlinDay("2026-12-14")), or null for no end date. With an end the
 * site counts down to it (src/components/offer/SaleCountdown.tsx), and at that moment the site and the checkout charge
 * the standard price by themselves and the code stops working. The countdown only ever shows this date: without one
 * there is no countdown.
 */
export const CYBER_WEEK: { on: boolean; code: string; standard: number; sale: number; label: string; since: string; endsAt: string | null } = {
  on: true,
  code: "CYBER38",
  standard: 7900,
  sale: 4900,
  label: "Cyber Week",
  since: "2026-12-03T12:00:00.000Z",
  endsAt: null,
};

/** Whether the Cyber Week sale is switched on and, if it has an end, not over yet. */
export const cyberWeekRunning = (now: number = Date.now()) => CYBER_WEEK.on && (!CYBER_WEEK.endsAt || now < Date.parse(CYBER_WEEK.endsAt));

/** The prices while CYBER_WEEK is on. */
export const cyberWeekPrices = (): PriceSettings => ({
  standard: CYBER_WEEK.standard,
  sale: CYBER_WEEK.sale,
  saleEndsAt: CYBER_WEEK.endsAt,
  labelDe: CYBER_WEEK.label,
  labelEn: CYBER_WEEK.label,
  adsPrice: 4900,
  since: CYBER_WEEK.since,
  saleCode: CYBER_WEEK.code,
});

/** Lowest and highest one-time price the panel accepts (1 € and 999 €). */
export const MIN_CENTS = 100;
export const MAX_CENTS = 99900;
/** § 11 PAngV: the struck-through price must be the lowest price of the 30 days before the reduction. */
export const REFERENCE_DAYS = 30;
const DAY = 86_400_000;

const inCurrency = (euroCents: number, cur: Currency) => Math.max(MIN_CENTS, BASE_LIFETIME[cur] + euroCents - BASE_LIFETIME.EUR);

/** The end of the sale in ms since 1970, Infinity for no end date. */
export const saleEndsMs = (s: PriceSettings) => (s.saleEndsAt ? Date.parse(s.saleEndsAt) : Infinity);

/** Whether the sale is on at `now`. */
export const isSaleOn = (s: PriceSettings, now: number = Date.now()) => s.sale !== null && s.sale < s.standard && now < saleEndsMs(s);

/** The regular one-time price in a currency, in its smallest unit. */
export const regularIn = (s: PriceSettings, cur: Currency) => inCurrency(s.standard, cur);

/** The sale price in a currency (whether or not the sale is on), or null without a sale. */
export const saleIn = (s: PriceSettings, cur: Currency) => (s.sale === null ? null : inCurrency(s.sale, cur));

/** What a buyer pays at `now` for the one-time licence: the sale price while the sale is on, else the regular price. */
export const chargedIn = (s: PriceSettings, cur: Currency, now: number = Date.now()) => (isSaleOn(s, now) ? saleIn(s, cur)! : regularIn(s, cur));

/** The saving in per cent, exactly (37.97 for 79 → 49). */
export const exactPercent = (regular: number, reduced: number) => (1 - reduced / regular) * 100;

/**
 * The saving in whole per cent for the tag in the header, rounded up as the owner decided (79 → 49: 37.97 → 38).
 * The tiny allowance keeps floating point from turning an exact 20 into 21.
 */
export const roundedPercent = (regular: number, reduced: number) => Math.ceil(exactPercent(regular, reduced) - 1e-9);

/** The sale's percentage in a currency (the same in euros and dollars while both prices are equal). */
export const salePercentIn = (s: PriceSettings, cur: Currency) => (s.sale === null ? 0 : roundedPercent(regularIn(s, cur), saleIn(s, cur)!));

/** The calendar day in Berlin of a moment, as YYYY-MM-DD. */
export const berlinDay = (ms: number) => new Date(ms).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

/** Midnight after a day (YYYY-MM-DD) in Berlin, winter or summer time, as an ISO time: the end of a sale's last day. */
export function endOfBerlinDay(day: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return null;
  const midnightUtc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + 1);
  if (berlinDay(midnightUtc - DAY) !== day) return null;
  // Berlin is UTC+1 (CET) or UTC+2 (CEST): the one of the two where the clock there shows 00:00.
  for (const hours of [1, 2]) {
    const t = midnightUtc - hours * 3_600_000;
    if (new Date(t).toLocaleTimeString("de-DE", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" }) === "00:00") return new Date(t).toISOString();
  }
  return null;
}

/** The last day of a sale (YYYY-MM-DD in Berlin), or null without an end. */
export const saleLastDay = (s: PriceSettings) => (s.saleEndsAt ? berlinDay(Date.parse(s.saleEndsAt) - 1) : null);

/** The sale's name in a language. */
export const saleLabel = (s: PriceSettings, lang: "de" | "en") => (lang === "de" ? s.labelDe : s.labelEn) || (lang === "de" ? "Aktion" : "Sale");

// ---------------------------------------------------------------------------------------------------------------------
// Price history and the checks before saving (§ 11 PAngV, UWG Anhang Nr. 7, the ads).

/** History sorted oldest first. */
const sorted = (history: PriceHistoryEntry[]) => [...history].sort((a, b) => Date.parse(a.since) - Date.parse(b.since));

/**
 * The euro price buyers actually paid in [from, to) as pieces with a constant price, from the history. Time before the
 * first entry is left out (unknown).
 */
export function pricePieces(history: PriceHistoryEntry[], from: number, to: number): { from: number; to: number; cents: number; sale: boolean }[] {
  const h = sorted(history);
  const pieces: { from: number; to: number; cents: number; sale: boolean }[] = [];
  for (let i = 0; i < h.length; i++) {
    const start = Math.max(Date.parse(h[i].since), from);
    const end = Math.min(i + 1 < h.length ? Date.parse(h[i + 1].since) : Infinity, to);
    if (start >= end) continue;
    const s = h[i];
    const saleEnd = s.sale !== null && s.sale < s.standard ? Math.min(saleEndsMs(s), end) : -Infinity;
    if (saleEnd > start) {
      pieces.push({ from: start, to: saleEnd, cents: s.sale!, sale: true });
      if (end > saleEnd) pieces.push({ from: saleEnd, to: end, cents: s.standard, sale: false });
    } else {
      pieces.push({ from: start, to: end, cents: s.standard, sale: false });
    }
  }
  return pieces;
}

/** The lowest euro price buyers paid in the `days` days before `at`, or null if the history has nothing for that time. */
export function lowestBefore(history: PriceHistoryEntry[], at: number, days = REFERENCE_DAYS): number | null {
  const pieces = pricePieces(history, at - days * DAY, at);
  return pieces.length ? Math.min(...pieces.map((p) => p.cents)) : null;
}

/**
 * When the sale that is on at `now` started: a sale continued across several saves (new end, new label) counts from
 * its first day. `now` itself when no sale is on.
 */
export function saleStartedAt(history: PriceHistoryEntry[], now: number): number {
  const pieces = pricePieces(history, -Infinity, now);
  let start = now;
  for (let i = pieces.length - 1; i >= 0 && pieces[i].sale && pieces[i].to === start; i--) start = pieces[i].from;
  return start;
}

export type Finding = {
  /** block: not saved; confirm: saved only after "Trotzdem speichern"; info: a hint. */
  level: "block" | "confirm" | "info";
  text: string;
};

const euroText = (cents: number) =>
  (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
const dayText = (ms: number) => new Date(ms).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Berlin" });

/**
 * Checks a new state before it is saved, against the history up to `now`. The panel shows every finding; the API refuses
 * "block" and wants a confirmation for "confirm".
 */
export function checkPrices(next: PriceSettings, history: PriceHistoryEntry[], now: number = Date.now()): Finding[] {
  const out: Finding[] = [];
  const whole = (n: unknown) => Number.isInteger(n) && (n as number) >= MIN_CENTS && (n as number) <= MAX_CENTS;
  if (!whole(next.standard)) out.push({ level: "block", text: `Der Standardpreis muss zwischen ${euroText(MIN_CENTS)} und ${euroText(MAX_CENTS)} liegen.` });
  if (next.sale !== null && !whole(next.sale)) out.push({ level: "block", text: `Der Aktionspreis muss zwischen ${euroText(MIN_CENTS)} und ${euroText(MAX_CENTS)} liegen.` });
  if (out.length) return out;

  const h = sorted(history);
  const current = h.at(-1) ?? null;
  const saleNow = current ? isSaleOn(current, now) : false;
  const ends = saleEndsMs(next);

  if (next.sale !== null) {
    if (next.sale >= next.standard) out.push({ level: "block", text: "Der Aktionspreis muss niedriger sein als der Standardpreis." });
    if (next.saleEndsAt && !(ends > now)) out.push({ level: "block", text: "Das Ende der Aktion muss in der Zukunft liegen." });
    if (out.length) return out;

    // § 11 PAngV: the struck-through price (the standard price) must not be higher than the lowest price of the 30 days
    // before the reduction began. A sale that is already on counts from its first day.
    const start = saleNow ? saleStartedAt(h, now) : now;
    const lowest = lowestBefore(h, start);
    if (lowest !== null && next.standard > lowest) {
      // When it would be allowed: 30 days after the last time buyers paid less than the struck-through price, and only
      // if the standard price applies without a sale until then.
      const cheaper = pricePieces(h, -Infinity, now).filter((p) => p.cents < next.standard);
      const lastCheaper = Math.max(...cheaper.map((p) => p.to));
      const allowedFrom = (current && !saleNow && current.standard >= next.standard ? lastCheaper : now) + REFERENCE_DAYS * DAY;
      out.push({
        level: "block",
        text:
          `Streichpreis nicht erlaubt (§ 11 PAngV): In den 30 Tagen vor Beginn der Aktion lag der niedrigste Preis bei ${euroText(lowest)}. ` +
          `Durchgestrichen werden darf nur dieser niedrigste Preis, nicht ${euroText(next.standard)}. ` +
          `${euroText(next.standard)} als Streichpreis geht frühestens ab ${dayText(allowedFrom)}, wenn bis dahin ${euroText(next.standard)} ohne Aktion wirklich gilt.`,
      });
    }

    // UWG Anhang I Nr. 7: a deadline must be real. Moving the end of a running sale later makes it a made-up deadline.
    if (saleNow && current && current.saleEndsAt && next.saleEndsAt === null) {
      out.push({ level: "confirm", text: "Die laufende Aktion hatte ein Enddatum; jetzt soll sie ohne Ende weiterlaufen. Eine angekündigte Frist zu verlängern ist irreführend (UWG Anhang I Nr. 7)." });
    } else if (saleNow && current && current.saleEndsAt && ends > saleEndsMs(current)) {
      out.push({
        level: "confirm",
        text: `Die laufende Aktion lief bisher bis einschließlich ${dayText(saleEndsMs(current) - 1)}; das neue Ende liegt später. Eine angekündigte Frist zu verlängern ist irreführend (UWG Anhang I Nr. 7).`,
      });
    }
    if (!next.saleEndsAt) out.push({ level: "info", text: "Ohne Enddatum läuft die Aktion, bis du sie ausschaltest. Eine Dauer-Aktion mit Streichpreis wirkt irreführend; setze lieber ein echtes Ende." });

    const exact = exactPercent(next.standard, next.sale);
    const shown = roundedPercent(next.standard, next.sale);
    if (Math.abs(exact - shown) > 1e-9) {
      out.push({
        level: "info",
        text: `Oben rechts steht −${shown} %, genau sind es −${exact.toLocaleString("de-DE", { maximumFractionDigits: 2 })} %. Aufgerundet zeigt die Seite etwas mehr Rabatt als tatsächlich; Abrunden wäre rechtlich sicherer.`,
      });
    }
  }

  // The ads should name what the site charges.
  if (next.adsPrice !== null) {
    if (next.sale !== null) {
      out.push({
        level: "info",
        text: `Die Meta-Werbeanzeigen nennen ${euroText(next.adsPrice)} einmal, kein Abo, ohne Streichpreis. Eine Aktion auf der Seite passt nicht zur Werbung: Anzeigen anpassen oder Aktion weglassen.`,
      });
    } else if (next.adsPrice !== next.standard) {
      out.push({ level: "info", text: `Die Meta-Werbeanzeigen nennen ${euroText(next.adsPrice)}, die Seite verlangt ${euroText(next.standard)}. Anzeigen anpassen.` });
    }
  }
  return out;
}

/** A state as the API and the panel send it, checked and cleaned; null if it isn't one. */
export function parsePrices(raw: unknown, since: string): PriceSettings | null {
  const r = (raw ?? {}) as Record<string, unknown>;
  const cents = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? Math.round(v) : NaN);
  const standard = cents(r.standard);
  const sale = r.sale === null || r.sale === undefined || r.sale === "" ? null : cents(r.sale);
  const adsPrice = r.adsPrice === null || r.adsPrice === undefined || r.adsPrice === "" ? null : cents(r.adsPrice);
  if (Number.isNaN(standard) || Number.isNaN(sale as number) || Number.isNaN(adsPrice as number)) return null;
  let saleEndsAt: string | null = null;
  if (typeof r.saleEndsAt === "string" && r.saleEndsAt) {
    const t = Date.parse(r.saleEndsAt);
    if (Number.isNaN(t)) return null;
    saleEndsAt = new Date(t).toISOString();
  }
  const label = (v: unknown, fallback: string) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f<>]/g, "").trim().slice(0, 40) : "") || fallback;
  return {
    standard,
    sale,
    saleEndsAt: sale === null ? null : saleEndsAt,
    labelDe: label(r.labelDe, "Aktion"),
    labelEn: label(r.labelEn, "Sale"),
    adsPrice,
    since,
  };
}
