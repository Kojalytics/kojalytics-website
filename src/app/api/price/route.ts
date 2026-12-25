import { NextRequest, NextResponse } from 'next/server';
import { marketTestAllowed, pricesIn, requestMarket } from '@/lib/market';
import { getFreshPrices } from '@/lib/price-store';
import { isSaleOn, regularIn, saleEndsMs, saleIn, saleLabel, salePercentIn } from '@/lib/price-settings';

/**
 * The one-time price from /admin/preise for pages that aren't built by Next: the buy bar of the browser apps
 * (public/web/*\/index.html) fetches it and shows the same price the checkout charges. Amounts in the smallest unit.
 * For a visitor in Switzerland `CHF` is there too, and it is the one that counts (src/lib/market.ts).
 */
export async function GET(request: NextRequest) {
  // Straight from the database, like the checkout; the CDN keeps the answer for a minute.
  const market = requestMarket(request);
  const prices = pricesIn(market, await getFreshPrices());
  const now = Date.now();
  const on = isSaleOn(prices, now);
  const one = (cur: 'EUR' | 'USD' | 'CHF') => ({
    regular: regularIn(prices, cur),
    sale: on ? saleIn(prices, cur) : null,
    percent: on ? salePercentIn(prices, cur) : 0,
  });
  return NextResponse.json(
    {
      sale: on ? { de: saleLabel(prices, 'de'), en: saleLabel(prices, 'en'), endsAt: Number.isFinite(saleEndsMs(prices)) ? prices.saleEndsAt : null } : null,
      EUR: one('EUR'),
      USD: one('USD'),
      ...(market === 'CH' ? { CHF: one('CHF') } : {}),
    },
    // Short at the CDN: a change in the panel shows within a minute. Kept per country, so nobody gets another country's
    // price; test copies (where ?land=ch can stand in for Switzerland) keep nothing.
    { headers: marketTestAllowed() ? { 'Cache-Control': 'no-store' } : { 'Cache-Control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=300', Vary: 'X-Vercel-IP-Country' } },
  );
}
