import { NextRequest, NextResponse } from 'next/server';
import { currencyFor } from '@/lib/currency';
import { chargedIn } from '@/lib/price-settings';
import { getFreshPrices } from '@/lib/price-store';
import { WEB_OFFER_CENTS, WEB_OFFER_COOKIE, offerCookie, offerOpenUntil, readOffer } from '@/lib/web-limit';

/*
 * The one-time offer of the browser apps (src/lib/web-limit.ts). The window that appears after the test minutes
 * (public/web/kj-limit.js) asks here:
 *   { action: "open", lang }    → the offer, if this browser never had one: { offer: true, cents, regular, endsAt }.
 *                                 Asked again while it is open (a reload), it answers the same; afterwards { offer: false }.
 *   { action: "decline", lang } → the visitor turned it down: it is over for this browser.
 * `regular` is what the checkout charges without the offer (the sale price while a sale is on), in the smallest unit.
 */
const YEARS = 60 * 60 * 24 * 365 * 2;
const noStore = { 'Cache-Control': 'no-store' };

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const lang = body?.lang === 'en' ? 'en' : 'de';
  const now = Date.now();
  const regular = chargedIn(await getFreshPrices(), currencyFor(lang), now);
  const none = () => NextResponse.json({ offer: false, regular }, { headers: noStore });
  const withCookie = (res: NextResponse, value: string) => {
    res.cookies.set(WEB_OFFER_COOKIE, value, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: YEARS });
    return res;
  };

  const value = request.cookies.get(WEB_OFFER_COOKIE)?.value;
  const had = readOffer(value);

  if (body?.action === 'decline') {
    const declined = had ? offerCookie(had.issuedAt, 'declined') : null;
    return declined ? withCookie(none(), declined) : none();
  }

  // Only an offer if it is one: below the price that applies anyway.
  if (regular <= WEB_OFFER_CENTS) return none();
  const openUntil = offerOpenUntil(value, now);
  if (openUntil) return NextResponse.json({ offer: true, cents: WEB_OFFER_CENTS, regular, endsAt: openUntil }, { headers: noStore });
  // This browser had its offer already (declined, or its time is over).
  if (had) return none();
  const fresh = offerCookie(now, 'open');
  if (!fresh) return none();
  return withCookie(NextResponse.json({ offer: true, cents: WEB_OFFER_CENTS, regular, endsAt: offerOpenUntil(fresh, now) }, { headers: noStore }), fresh);
}
