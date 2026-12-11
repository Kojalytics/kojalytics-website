import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The browser versions of the apps (/web/<app>) are a short test: twenty minutes per visitor, all apps together, then
 * the page locks and a window offers the 3-day trial on the computer or the purchase (public/web/kj-limit.js, which
 * repeats WEB_LIMIT_SECONDS; its bar counts the time down from the first second).
 *
 * With the window comes one offer (owner decision, Dec 2026): the one-time licence for 44,95 € / $44.95, once per
 * visitor. It is real: the server issues it at most once per browser (cookie WEB_OFFER_COOKIE, signed), it ends when
 * the visitor declines it or after WEB_OFFER_WINDOW_MS, and the checkout only charges the price while it is open
 * (src/app/api/license/checkout). A visitor who clears their cookies gets it again; nothing more is promised.
 *
 * What visitors do there is counted without any identifier in their browser (table koja_web_events, /admin/web).
 */
export const WEB_LIMIT_SECONDS = 1200;
/** The offer price in the smallest unit, the same number in euros and US dollars. */
export const WEB_OFFER_CENTS = 4495;
/** How long the offer stays open once it was shown. */
export const WEB_OFFER_WINDOW_MS = 15 * 60_000;
export const WEB_OFFER_COOKIE = 'kj_wo';

export type OfferState = 'open' | 'declined';

/** The key the offer cookie is signed with: WEB_OFFER_SECRET, or derived from a secret the site has anyway. */
function key(): Buffer | null {
  const secret = process.env.WEB_OFFER_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.STRIPE_SECRET_KEY;
  return secret ? createHash('sha256').update(`kj-web-offer:${secret}`).digest() : null;
}

const mac = (payload: string, k: Buffer) => createHmac('sha256', k).update(payload).digest('base64url');

/** The cookie value for an offer issued at `issuedAt` (ms): "<issuedAt>.<o|d>.<signature>". Null without a secret. */
export function offerCookie(issuedAt: number, state: OfferState): string | null {
  const k = key();
  if (!k) return null;
  const payload = `${Math.floor(issuedAt)}.${state === 'open' ? 'o' : 'd'}`;
  return `${payload}.${mac(payload, k)}`;
}

/** What a cookie value says, or null when it is missing, malformed or not signed by us. */
export function readOffer(value: string | undefined | null): { issuedAt: number; state: OfferState } | null {
  const k = key();
  const m = /^(\d{10,16})\.([od])\.([A-Za-z0-9_-]{20,100})$/.exec(value ?? '');
  if (!k || !m) return null;
  const want = Buffer.from(mac(`${m[1]}.${m[2]}`, k));
  const got = Buffer.from(m[3]);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  return { issuedAt: Number(m[1]), state: m[2] === 'o' ? 'open' : 'declined' };
}

/** Until when (ms) the offer in this cookie can be bought, or 0: no offer, declined, or its time is over. */
export function offerOpenUntil(value: string | undefined | null, now: number = Date.now(), graceMs = 0): number {
  const offer = readOffer(value);
  if (!offer || offer.state !== 'open') return 0;
  const until = offer.issuedAt + WEB_OFFER_WINDOW_MS;
  // An issue time in the future is not ours.
  return offer.issuedAt <= now + 60_000 && now <= until + graceMs ? until : 0;
}

/**
 * Whether a checkout request gets the offer price: the one-time licence, asked for with offer=web, while this
 * browser's offer is open (a minute of grace for the click) and only if it is below the price that applies anyway.
 */
export const webOfferApplies = (o: { plan: string; offer?: string; amount: number; cookie?: string | null; now: number }) =>
  o.plan === 'lifetime' && o.offer === 'web' && o.amount > WEB_OFFER_CENTS && offerOpenUntil(o.cookie, o.now, 60_000) > 0;

/** What the browser pages report (public/web/kj-limit.js). */
export const WEB_EVENTS = ['start', 'leave', 'limit', 'offer', 'buy_offer', 'buy', 'trial', 'decline'] as const;
export type WebEvent = (typeof WEB_EVENTS)[number];
export const isWebEvent = (value: unknown): value is WebEvent => typeof value === 'string' && (WEB_EVENTS as readonly string[]).includes(value);

/**
 * One visitor on one day, without a cookie: a hash of the day, the address and the browser, as cookieless statistics
 * do it. The same person counts once per day; the next day the hash is another one, and it can't be turned back into
 * an address. Empty without a secret (then visitors aren't told apart).
 */
export function visitorOfDay(ip: string, userAgent: string, now: number = Date.now()): string {
  const k = key();
  if (!k) return '';
  const day = new Date(now).toISOString().slice(0, 10);
  return createHmac('sha256', k).update(`${day}|${ip}|${userAgent}`).digest('hex').slice(0, 20);
}
