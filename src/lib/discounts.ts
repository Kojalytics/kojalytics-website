import type Stripe from 'stripe';
import { PLANS, type Plan } from '@/lib/pricing';
import { isRefusedCode, isSaleCode } from '@/lib/offer';
import { MONTHLY, money, type Currency } from '@/lib/currency';
import { chargedIn, isSaleOn, regularIn, saleIn, salePercentIn, type PriceSettings } from '@/lib/price-settings';

/**
 * Discount codes for the Koja-Apps are Stripe promotion codes (Stripe Dashboard → Produktkatalog → Gutscheine).
 * Stripe enforces "max. Einlösungen" and the expiry date; we read the code here to show the new price before
 * checkout and attach it to the Checkout Session.
 *
 * Which plans a code is for: coupon metadata `koja_plans` = "lifetime", "monthly" or "lifetime,monthly"
 * (without it: both). For the monthly plan the coupon's duration decides how many months are reduced.
 */
export type Discount = {
  code: string;
  promotionCodeId: string;
  /** "−50 %" or "−10,00 €" */
  label: string;
  duration: Stripe.Coupon.Duration;
  months: number | null;
  /** Price in cents with the code, for each plan the code applies to. */
  prices: Partial<Record<Plan, number>>;
};

export type DiscountLookup = { ok: true; discount: Discount } | { ok: false; status: number; error: string };

const euro = (cents: number) => (cents / 100).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';

/**
 * The Stripe promotion code a running sale comes with (PriceSettings.saleCode), if Stripe takes it right now and it
 * brings the standard price in `cur` exactly to the sale price; else null, and the checkout charges the sale price
 * without a code. So nobody pays the standard price because the code is switched off, expired or set up wrong.
 */
export async function salePromotionCode(stripe: Stripe, settings: PriceSettings, cur: Currency): Promise<string | null> {
  if (!settings.saleCode || !isSaleOn(settings)) return null;
  const regular = regularIn(settings, cur);
  const target = saleIn(settings, cur);
  try {
    const { data } = await stripe.promotionCodes.list({ code: settings.saleCode, active: true, limit: 10, expand: ['data.promotion.coupon'] });
    for (const promo of data) {
      const coupon = promo.promotion.coupon;
      if (!promo.active || !coupon || typeof coupon === 'string' || !coupon.valid) continue;
      if (promo.expires_at !== null && promo.expires_at * 1000 <= Date.now()) continue;
      if (promo.max_redemptions !== null && promo.times_redeemed >= promo.max_redemptions) continue;
      if (!(coupon.metadata?.koja_plans || 'lifetime,monthly').split(',').map((p) => p.trim()).includes('lifetime')) continue;
      // Stripe rounds the amount off to the cent: 37.98 % of 79 € is 30.0042 € → 30 €, leaving 49 €.
      const off = coupon.percent_off ? Math.round((regular * coupon.percent_off) / 100) : coupon.amount_off && coupon.currency === cur.toLowerCase() ? coupon.amount_off : null;
      if (off !== null && regular - off === target) return promo.id;
    }
    console.error(`Sale code ${settings.saleCode} not usable in ${cur}: charging the sale price without it.`);
  } catch (err) {
    console.error('Sale code lookup failed, charging the sale price without it:', err);
  }
  return null;
}

/**
 * `cur`: the visitor's currency. Prices come back in it; a percentage code works in every currency, a fixed-amount code
 * only in its own currency (Stripe refuses it in another one). `settings`: the prices from /admin/preise. A code reduces what the
 * checkout charges, so during a sale it applies to the sale price.
 */
export async function findDiscount(stripe: Stripe, raw: unknown, cur: Currency, settings: PriceSettings): Promise<DiscountLookup> {
  const code = typeof raw === 'string' ? raw.trim() : '';
  if (!code || code.length > 64) return { ok: false, status: 400, error: 'Bitte gib einen Rabattcode ein.' };
  // Public offer codes from earlier campaigns would undercut today's prices (src/lib/offer.ts).
  if (isRefusedCode(code, settings)) return { ok: false, status: 410, error: 'Dieser Rabattcode ist nicht mehr gültig.' };
  // The code of the running sale (Cyber Week): it is the sale itself, already on every price; the checkout attaches
  // it to the standard price by itself (salePromotionCode).
  if (isSaleCode(code, settings)) {
    if (!isSaleOn(settings)) return { ok: false, status: 410, error: 'Dieser Rabattcode ist nicht mehr gültig.' };
    return {
      ok: true,
      discount: {
        code: settings.saleCode!,
        promotionCodeId: '',
        label: `−${salePercentIn(settings, cur)} %`,
        duration: 'once',
        months: null,
        prices: { lifetime: saleIn(settings, cur)! },
      },
    };
  }

  const { data } = await stripe.promotionCodes.list({ code, limit: 1, expand: ['data.promotion.coupon'] });
  const promo = data[0];
  if (!promo) return { ok: false, status: 404, error: 'Diesen Rabattcode gibt es nicht.' };
  if (promo.max_redemptions !== null && promo.times_redeemed >= promo.max_redemptions) {
    return { ok: false, status: 409, error: 'Dieser Rabattcode wurde schon eingelöst.' };
  }
  const coupon = promo.promotion.coupon;
  const expired = promo.expires_at !== null && promo.expires_at * 1000 < Date.now();
  if (!promo.active || expired || !coupon || typeof coupon === 'string' || !coupon.valid) {
    return { ok: false, status: 410, error: 'Dieser Rabattcode ist nicht mehr gültig.' };
  }

  const plans = (coupon.metadata?.koja_plans || 'lifetime,monthly').split(',').map((p) => p.trim()) as Plan[];
  const prices: Partial<Record<Plan, number>> = {};
  for (const plan of plans) {
    if (!(plan in PLANS)) continue;
    const full = plan === 'monthly' ? MONTHLY[cur] : chargedIn(settings, cur);
    if (coupon.percent_off) prices[plan] = Math.round((full * (100 - coupon.percent_off)) / 100);
    else if (coupon.amount_off && coupon.currency === cur.toLowerCase()) prices[plan] = Math.max(0, full - coupon.amount_off);
  }
  if (!Object.keys(prices).length) {
    const otherCurrency = !coupon.percent_off && coupon.amount_off && coupon.currency !== cur.toLowerCase();
    return { ok: false, status: otherCurrency ? 400 : 410, error: otherCurrency ? 'Dieser Rabattcode gilt nicht in deiner Währung.' : 'Dieser Rabattcode ist nicht mehr gültig.' };
  }

  return {
    ok: true,
    discount: {
      code: promo.code,
      promotionCodeId: promo.id,
      label: coupon.percent_off
        ? `−${coupon.percent_off.toLocaleString('de-DE')} %`
        : cur === 'EUR'
          ? `−${euro(coupon.amount_off ?? 0)}`
          : `−${money(coupon.amount_off ?? 0, cur, 'en')}`,
      duration: coupon.duration,
      months: coupon.duration_in_months,
      prices,
    },
  };
}
