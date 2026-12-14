import { NextRequest, NextResponse } from 'next/server';
import { clientIp, limiter } from '@/lib/form-guard';
import { sendMetaEvent } from '@/lib/meta';
import { SITE_URL } from '@/lib/site';

/*
 * The browser reports ViewContent, Lead and InitiateCheckout here as well as through the pixel (src/lib/track.ts),
 * only when the visitor accepted tracking. Both carry the same event id, so Meta counts each event once.
 * Purchases have their own route (/api/meta/purchase) and the Stripe webhook.
 */
type ServerEvent = 'ViewContent' | 'Lead' | 'InitiateCheckout';
const EVENTS = new Set<string>(['ViewContent', 'Lead', 'InitiateCheckout']);
const ORIGINS = ['https://www.kojalytics.com/', 'https://kojalytics.com/'];
const tooMany = limiter(300);

export async function POST(request: NextRequest) {
  if (!process.env.META_CAPI_TOKEN) return NextResponse.json({ sent: false });
  const ip = clientIp(request.headers);
  if (ip && tooMany(ip)) return NextResponse.json({ sent: false }, { status: 429 });

  const body = await request.json().catch(() => ({}));
  const event = body?.event;
  const eventId = body?.eventId;
  if (typeof event !== 'string' || !EVENTS.has(event) || typeof eventId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(eventId)) {
    return NextResponse.json({ error: 'invalid event' }, { status: 400 });
  }
  const value = typeof body.value === 'number' && Number.isFinite(body.value) && body.value >= 0 && body.value < 100_000 ? body.value : undefined;
  const currency = typeof body.currency === 'string' && /^[A-Z]{3}$/.test(body.currency) ? body.currency : undefined;
  const contentName = typeof body.contentName === 'string' ? body.contentName.slice(0, 100) : undefined;
  const url = typeof body.url === 'string' && ORIGINS.some((o) => body.url.startsWith(o)) ? body.url.slice(0, 500) : SITE_URL;

  try {
    await sendMetaEvent({
      eventName: event as ServerEvent,
      eventId,
      value,
      currency,
      contentName,
      email: null,
      ip,
      userAgent: request.headers.get('user-agent') ?? '',
      fbp: request.cookies.get('_fbp')?.value,
      fbc: request.cookies.get('_fbc')?.value,
      sourceUrl: url,
    });
    return NextResponse.json({ sent: true });
  } catch (e) {
    console.error('Meta event failed', e);
    return NextResponse.json({ sent: false }, { status: 502 });
  }
}
