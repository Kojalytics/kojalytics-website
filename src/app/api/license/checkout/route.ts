import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { findDiscount, salePromotionCode } from '@/lib/discounts';
import { LICENSE_DEVICES, LICENSE_PRODUCT } from '@/lib/license-sales';
import type { Plan } from '@/lib/pricing';
import { SITE_URL } from '@/lib/site';
import { CHECKOUT_BACK_PARAM, CHECKOUT_BACK_VALUE } from '@/lib/checkout-help';
import { discountError } from '@/lib/discount-text';
import { href, type Lang } from '@/lib/i18n';
import { MONTHLY } from '@/lib/currency';
import { currencyIn, pricesIn, requestMarket } from '@/lib/market';
import { chargedIn, isSaleOn, regularIn } from '@/lib/price-settings';
import { isSaleCode } from '@/lib/offer';
import { getFreshPrices } from '@/lib/price-store';
import { clientIp } from '@/lib/form-guard';
import { WEB_OFFER_CENTS, WEB_OFFER_COOKIE, webOfferApplies } from '@/lib/web-limit';

const ALLOWED_ORIGINS = new Set(['https://www.kojalytics.com', 'https://kojalytics.com']);
// Local dev servers on any port (never a production redirect target: only this machine can open them).
const LOCAL_ORIGIN = /^http:\/\/localhost:\d{2,5}$/;

/*
 * The look of Stripe's checkout page, set per session (no dashboard setting needed): our name and K logo, white page,
 * square corners and the site's green buy colour. Stripe loads the pictures from these addresses when the page opens,
 * so they only show once they are live on www.kojalytics.com (public/checkout/).
 */
const BRANDING = {
  display_name: 'Kojalytics',
  logo: { type: 'url' as const, url: `${SITE_URL}/checkout/kojalytics-logo.png` },
  icon: { type: 'url' as const, url: `${SITE_URL}/checkout/kojalytics-icon.png` },
  background_color: '#ffffff',
  button_color: '#15803d',
  border_style: 'rectangular' as const,
};
const PRODUCT_IMAGE = `${SITE_URL}/checkout/koja-office-box.jpg`;

// Shown in Checkout right above the pay button (§ 312j (2) BGB): what, how long, how to end it. The one-time purchase
// says plainly that it is all 14 apps for good: "Dauerlizenz" / "lifetime license", time without limit, devices with one.
// "Kein Abo" comes first because Checkout on phones cuts the description after two lines.
function productText(plan: Plan, fromOffice: boolean, lang: Lang) {
  if (lang === 'en') {
    return {
      name: plan === 'monthly' ? 'Koja Office · Monthly' : `Koja Office${fromOffice ? ' 2027' : ''} · All 14 apps · Lifetime license`,
      description:
        plan === 'monthly'
          ? `All 14 Koja apps for Mac and Windows with free updates, on up to ${LICENSE_DEVICES} devices. Billed monthly and renews for one month at a time until you cancel. Cancel online at any time, effective at the end of the billing month.`
          : `No subscription, no expiry date: pay once and use it for as long as you like. Write, Tables, Present, Mail, PDF and 9 more apps for Mac and Windows, on up to ${LICENSE_DEVICES} devices, updates included. No renewal, no hidden costs.`,
    };
  }
  return {
    name: plan === 'monthly' ? 'Koja Office · Monatlich' : `Koja Office${fromOffice ? ' 2027' : ''} · Alle 14 Apps · Dauerlizenz`,
    description:
      plan === 'monthly'
        ? `Alle 14 Koja-Apps für Mac und Windows mit kostenlosen Updates, auf bis zu ${LICENSE_DEVICES} Geräten. Läuft monatlich und verlängert sich jeweils um einen Monat, bis du kündigst. Jederzeit zum Ende des Abrechnungsmonats online kündbar.`
        : `Kein Abo, kein Ablaufdatum: einmal zahlen und zeitlich unbegrenzt nutzen. Write, Tables, Present, Mail, PDF und 9 weitere Apps für Mac und Windows, auf bis zu ${LICENSE_DEVICES} Geräten, Updates inklusive. Keine Verlängerung, keine versteckten Kosten.`,
  };
}

export async function POST(request: NextRequest) {
  return checkout(request, await request.json().catch(() => ({})));
}

/*
 * A plain link straight into Checkout: the buy button in the bar of the browser apps (public/web/*\/index.html) opens
 * /api/license/checkout?lang=en and lands on Stripe's page right away, one-time purchase, at the price from
 * /admin/preise (the sale price while a sale is on). On any error it goes to the pricing page instead.
 * With &offer=web (the window after the test minutes, public/web/kj-limit.js) it charges the one-time offer price,
 * as long as this browser's offer is open (src/lib/web-limit.ts); otherwise the normal price.
 */
export async function GET(request: NextRequest) {
  const lang: Lang = request.nextUrl.searchParams.get('lang') === 'en' ? 'en' : 'de';
  const offer = request.nextUrl.searchParams.get('offer') === 'web' ? 'web' : undefined;
  const data = await (await checkout(request, { plan: 'lifetime', lang, from: 'web', offer })).json().catch(() => ({}));
  const to = typeof data?.url === 'string' ? data.url : `${SITE_URL}${href(lang, '/preise')}`;
  return NextResponse.redirect(to, 303);
}

async function checkout(request: NextRequest, body: { plan?: string; lang?: string; code?: string; from?: string; track?: boolean; offer?: string }) {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('REPLACE')) {
    return NextResponse.json({ error: 'Stripe is not configured yet' }, { status: 503 });
  }
  // Since December 2026 Koja Office is sold only as a one-time purchase: no new subscriptions. An old link or cached
  // page that still asks for "monthly" gets the one-time checkout. Running subscriptions are not touched (Stripe keeps
  // billing them; the webhook, /kuendigen and the license check still handle them).
  const plan = 'lifetime' as Plan;
  // From the English pages (/en …): Checkout, its texts, the return pages and the license email in English.
  const lang: Lang = body?.lang === 'en' ? 'en' : 'de';
  // The currency of the page the visitor bought on: euros on the German pages, US dollars on the English ones;
  // Swiss francs for a visitor in Switzerland (src/lib/market.ts), decided by the same header as the page they saw.
  const market = requestMarket(request);
  const cur = currencyIn(market, lang);

  try {
    // The price from /admin/preise, straight from the database (a page may still show the price from just before a
    // change; Stripe's page shows the amount before anyone pays): the sale price while a sale is on.
    const prices = pricesIn(market, await getFreshPrices());
    const now = Date.now();
    let amount = plan === 'monthly' ? MONTHLY[cur] : chargedIn(prices, cur, now);
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    // A discount code entered on the page: checked again here, then attached to the session (Stripe counts the use).
    let discount: { promotionCodeId: string; code: string } | null = null;
    // A sale with its own code (Cyber Week, CYBER38): Stripe's page shows the standard price with the code taken off.
    // If the code can't bring it exactly to the sale price, the sale price is charged without it, never the standard price.
    const saleCode = isSaleCode(body?.code, prices) || !body?.code;
    // The one-time offer of the browser apps (src/lib/web-limit.ts): its own price, no code on top. Not in Switzerland.
    const webOffer = market === null && webOfferApplies({ plan, offer: body?.offer, amount, cookie: request.cookies.get(WEB_OFFER_COOKIE)?.value, now });
    if (webOffer) {
      amount = WEB_OFFER_CENTS;
    } else if (plan === 'lifetime' && isSaleOn(prices, now) && prices.saleCode && saleCode) {
      const promotionCodeId = await salePromotionCode(stripe, prices, cur);
      if (promotionCodeId) {
        amount = regularIn(prices, cur);
        discount = { promotionCodeId, code: prices.saleCode };
      }
    } else if (body?.code && !isSaleCode(body.code, prices)) {
      const found = await findDiscount(stripe, body.code, cur, prices);
      if (!found.ok) return NextResponse.json({ error: discountError(found.error, lang) }, { status: found.status });
      if (found.discount.prices[plan] === undefined) {
        return NextResponse.json({ error: discountError('Dieser Rabattcode gilt nicht für dieses Paket.', lang) }, { status: 400 });
      }
      discount = found.discount;
    }
    // Only our own domains as redirect targets (no open redirect).
    // A plain link (GET) sends no Origin header: then the address it was opened on counts.
    const rawOrigin = request.headers.get('origin') || request.nextUrl.origin;
    const origin = ALLOWED_ORIGINS.has(rawOrigin) || LOCAL_ORIGIN.test(rawOrigin) ? rawOrigin : SITE_URL;
    // koja_lang: the language of the license email (src/lib/license-sales.ts); missing or "de" means German.
    // track: the buyer accepted tracking on our page. Then the webhook reports the purchase to Meta from the server
    // (src/app/api/stripe/webhook), with what the browser would have sent, so it counts even if the thank-you page never loads.
    const tracking = body?.track === true
      ? {
          koja_track: '1',
          ...(request.cookies.get('_fbp')?.value && { koja_fbp: request.cookies.get('_fbp')!.value.slice(0, 200) }),
          ...(request.cookies.get('_fbc')?.value && { koja_fbc: request.cookies.get('_fbc')!.value.slice(0, 400) }),
          koja_ua: (request.headers.get('user-agent') ?? '').slice(0, 450),
          // The buyer's IP, which the pixel sends too: without it Meta can match only half of the webhook's purchases.
          ...(clientIp(request.headers) && { koja_ip: clientIp(request.headers).slice(0, 100) }),
        }
      : {};
    // koja_sale: bought at the sale price from /admin/preise (for the reports; the webhook doesn't need it).
    const sale = plan === 'lifetime' && isSaleOn(prices, now) && !webOffer;
    const metadata = { product: LICENSE_PRODUCT, koja_plan: plan, koja_lang: lang, koja_currency: cur, ...(discount ? { koja_code: discount.code } : {}), ...(sale ? { koja_sale: String(prices.sale) } : {}), ...(webOffer ? { koja_offer: `web-${WEB_OFFER_CENTS}` } : {}), ...tracking };
    // From the old ad landing page (/office, now the home page) or the browser apps: Checkout uses the Koja Office
    // product name, and "Back" returns to the home page with the code.
    const fromOffice = (body?.from === 'office' || body?.from === 'web') && plan === 'lifetime';
    const back = `${CHECKOUT_BACK_PARAM}=${CHECKOUT_BACK_VALUE}`;
    const product_data = { images: [PRODUCT_IMAGE], ...productText(plan, fromOffice, lang) };

    const session = await stripe.checkout.sessions.create({
      mode: plan === 'monthly' ? 'subscription' : 'payment',
      line_items: [
        {
          price_data: {
            currency: cur.toLowerCase(),
            unit_amount: amount,
            product_data,
            ...(plan === 'monthly' ? { recurring: { interval: 'month' as const } } : {}),
          },
          quantity: 1,
        },
      ],
      ...(plan === 'monthly' ? { subscription_data: { metadata } } : {}),
      // A code from our page is attached here; otherwise Stripe's page shows its own discount code field.
      // Switzerland: no code field on Stripe's page, or the public sale code (CYBER38) would take 38 % off the Swiss price.
      // The offer price stands alone: no code field, and the session ends soon (Stripe's minimum is 30 minutes).
      ...(webOffer
        ? { expires_at: Math.floor(now / 1000) + 31 * 60 }
        : discount
          ? { discounts: [{ promotion_code: discount.promotionCodeId }] }
          : market === 'CH'
            ? {}
            : { allow_promotion_codes: true }),
      // English: /en/thanks/start moves the session id into a cookie for /en/thanks, as /software/danke/start does.
      success_url: `${origin}${href(lang, '/software/danke')}/start?session_id={CHECKOUT_SESSION_ID}`,
      // "Zurück" on Stripe's page: the marker shows the "Noch unsicher?" box at the top (src/lib/checkout-help.ts).
      cancel_url: fromOffice
        ? `${origin}${href(lang, '/')}?${discount ? `code=${encodeURIComponent(discount.code)}&` : ''}${back}`
        : `${origin}${lang === 'en' ? href('en', '/') : '/software'}?${back}`,
      metadata,
      locale: lang,
      branding_settings: BRANDING,
    });
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error('License checkout error:', err);
    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
