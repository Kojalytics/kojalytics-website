import { cache } from 'react';
import { revalidateTag, unstable_cache } from 'next/cache';
import { configured, db } from '@/lib/reviews';
import { pricesIn } from '@/lib/market';
import { pageMarket } from '@/lib/page-market';
import { CYBER_WEEK, DEFAULT_PRICES, cyberWeekPrices, type PriceHistoryEntry, type PriceSettings } from '@/lib/price-settings';

/**
 * Reads and writes the prices the owner sets in /admin/preise (table koja_prices, src/lib/price-settings.ts).
 * Pages read them through a cache tagged PRICES_TAG; every save marks it stale, so each page is rebuilt with the new
 * prices on its next visit, without a new deployment. The checkout, /api/price and the discount check read the
 * database directly (getFreshPrices), so the amount charged is always the one just saved.
 */
export const PRICES_TAG = 'koja-prices';

type Row = {
  id: number;
  since: string;
  standard_cents: number;
  sale_cents: number | null;
  sale_ends_at: string | null;
  label_de: string;
  label_en: string;
  ads_cents: number | null;
  note: string | null;
};

const fromRow = (r: Row): PriceHistoryEntry => ({
  id: r.id,
  since: new Date(r.since).toISOString(),
  standard: r.standard_cents,
  sale: r.sale_cents,
  saleEndsAt: r.sale_ends_at ? new Date(r.sale_ends_at).toISOString() : null,
  labelDe: r.label_de,
  labelEn: r.label_en,
  adsPrice: r.ads_cents,
  note: r.note,
});

/** The price history, newest first. Throws if the table can't be read. */
export async function readPriceHistory(limit = 200): Promise<PriceHistoryEntry[]> {
  const { data, error } = await db().from('koja_prices').select('*').lte('since', new Date().toISOString()).order('since', { ascending: false }).order('id', { ascending: false }).limit(limit);
  if (error) throw error;
  return (data as Row[]).map(fromRow);
}

/** The prices that apply now, straight from the database; the defaults (49 €, no sale) without one. */
export async function getFreshPrices(): Promise<PriceSettings> {
  // The Cyber Week switch in code wins over the panel.
  if (CYBER_WEEK.on) return cyberWeekPrices();
  if (!configured()) return DEFAULT_PRICES;
  try {
    const [latest] = await readPriceHistory(1);
    if (!latest) return DEFAULT_PRICES;
    // Only the prices go to the pages (and with them into the browser), not the row's id and note.
    const { standard, sale, saleEndsAt, labelDe, labelEn, adsPrice, since } = latest;
    return { standard, sale, saleEndsAt, labelDe, labelEn, adsPrice, since };
  } catch (err) {
    // 42P01 / PGRST205 (Postgres / PostgREST): the migration hasn't run yet. Anything else: log it and sell at the
    // default price rather than not at all.
    if (!['42P01', 'PGRST205'].includes((err as { code?: string })?.code ?? '')) console.error('Reading koja_prices failed:', err);
    return DEFAULT_PRICES;
  }
}

/**
 * The prices that apply now, for pages. Cached across requests (5 minutes at most, and marked stale on every save in
 * the panel); once per request on top. On the pages built for Switzerland (src/app/ch): the Swiss price.
 */
const cachedPrices = cache(
  unstable_cache(getFreshPrices, ['koja-prices-current'], { tags: [PRICES_TAG], revalidate: 300 }),
);
export const getPrices = async (): Promise<PriceSettings> => pricesIn(pageMarket(), await cachedPrices());

/** Saves a new state (the newest row is what applies) and rebuilds every page with it. */
export async function savePrices(next: PriceSettings, note: string): Promise<PriceHistoryEntry> {
  const { data, error } = await db()
    .from('koja_prices')
    .insert({
      since: next.since,
      standard_cents: next.standard,
      sale_cents: next.sale,
      sale_ends_at: next.saleEndsAt,
      label_de: next.labelDe,
      label_en: next.labelEn,
      ads_cents: next.adsPrice,
      note,
    })
    .select('*')
    .single();
  if (error) throw error;
  refreshPrices();
  return fromRow(data as Row);
}

/**
 * Marks the price cache and every page built with it stale: the next visit of each page rebuilds it in the background
 * (that visitor still gets the page from before), every visit after that shows the new prices. Not "expire now" and
 * not revalidatePath('/', 'layout'): both drop the built pages of routes with dynamicParams = false (the app pages, the
 * guides), and Next answers those with 404 until the next deployment.
 */
export function refreshPrices() {
  revalidateTag(PRICES_TAG, 'max');
}
