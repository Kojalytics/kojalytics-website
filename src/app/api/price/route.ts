import { NextResponse } from 'next/server';
import { getFreshPrices } from '@/lib/price-store';
import { isSaleOn, regularIn, saleEndsMs, saleIn, saleLabel, salePercentIn } from '@/lib/price-settings';

/**
 * The one-time price from /admin/preise for pages that aren't built by Next: the buy bar of the browser apps
 * (public/web/*\/index.html) fetches it and shows the same price the checkout charges. Amounts in the smallest unit.
 */
export async function GET() {
  // Straight from the database, like the checkout; the CDN keeps the answer for a minute.
  const prices = await getFreshPrices();
  const now = Date.now();
  const on = isSaleOn(prices, now);
  const one = (cur: 'EUR' | 'USD') => ({
    regular: regularIn(prices, cur),
    sale: on ? saleIn(prices, cur) : null,
    percent: on ? salePercentIn(prices, cur) : 0,
  });
  return NextResponse.json(
    {
      sale: on ? { de: saleLabel(prices, 'de'), en: saleLabel(prices, 'en'), endsAt: Number.isFinite(saleEndsMs(prices)) ? prices.saleEndsAt : null } : null,
      EUR: one('EUR'),
      USD: one('USD'),
    },
    // Short at the CDN: a change in the panel shows within a minute.
    { headers: { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300' } },
  );
}
