import { createHash } from 'node:crypto';
import { META_PIXEL_ID } from '@/lib/meta-pixel';

const GRAPH_VERSION = 'v25.0';

const sha256 = (value: string) => createHash('sha256').update(value.trim().toLowerCase()).digest('hex');

export type MetaServerEvent = {
  eventName: 'Purchase' | 'Subscribe' | 'InitiateCheckout' | 'ViewContent' | 'Lead';
  /** The same id the pixel sends as eventID, so Meta counts a purchase reported by both only once. */
  eventId: string;
  /** Purchase, Subscribe and InitiateCheckout carry a value; ViewContent and Lead may not. */
  value?: number;
  currency?: string;
  /** The pixel's content_name (which app page, which button). */
  contentName?: string;
  /** True for a completed order: then the event id is the order id and goes along as order_id. */
  order?: boolean;
  email: string | null;
  ip: string;
  userAgent: string;
  fbp?: string;
  fbc?: string;
  /** Name and billing address from Stripe Checkout: sent hashed, they help Meta recognise the buyer. */
  buyer?: MetaBuyer;
  sourceUrl: string;
};

export type MetaBuyer = { name?: string | null; country?: string | null; postalCode?: string | null };

/** The buyer's name and billing address from a Checkout session, for MetaServerEvent.buyer. */
export function buyerFromSession(session: {
  customer_details?: { name?: string | null; address?: { country?: string | null; postal_code?: string | null } | null } | null;
}): MetaBuyer {
  const d = session.customer_details;
  return { name: d?.name, country: d?.address?.country, postalCode: d?.address?.postal_code };
}

/** Meta's normalisation before hashing: lowercase; names without punctuation; postal codes without spaces or dashes. */
function buyerData(b: MetaBuyer | undefined) {
  const out: Record<string, string[]> = {};
  if (!b) return out;
  const parts = (b.name ?? '').toLowerCase().replace(/[^\p{L}\s'-]/gu, '').trim().split(/\s+/).filter(Boolean);
  if (parts.length) out.fn = [sha256(parts[0])];
  if (parts.length > 1) out.ln = [sha256(parts[parts.length - 1])];
  const country = (b.country ?? '').trim().toLowerCase();
  if (/^[a-z]{2}$/.test(country)) out.country = [sha256(country)];
  let zip = (b.postalCode ?? '').toLowerCase().replace(/[\s-]/g, '');
  if (country === 'us') zip = zip.slice(0, 5);
  if (zip) out.zp = [sha256(zip)];
  return out;
}

/**
 * Reports an event through the Conversions API. Does nothing without META_CAPI_TOKEN.
 * Only call it for visitors who accepted tracking: it sends the same data the pixel would, plus the hashed e-mail.
 */
export async function sendMetaEvent(e: MetaServerEvent): Promise<void> {
  const token = process.env.META_CAPI_TOKEN;
  if (!token) return;
  const body = {
    data: [
      {
        event_name: e.eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: e.eventId,
        action_source: 'website',
        event_source_url: e.sourceUrl,
        user_data: {
          ...(e.email && { em: [sha256(e.email)] }),
          // A fixed customer id: the same buyer gets the same id on every purchase, so Meta can link repeat buyers.
          ...(e.email && { external_id: [sha256(e.email)] }),
          ...(e.ip && { client_ip_address: e.ip }),
          client_user_agent: e.userAgent,
          ...(e.fbp && { fbp: e.fbp }),
          ...(e.fbc && { fbc: e.fbc }),
          ...buyerData(e.buyer),
        },
        custom_data: {
          ...(e.value !== undefined && { value: e.value }),
          ...(e.currency && { currency: e.currency }),
          ...(e.contentName && { content_name: e.contentName }),
          ...(e.order && { order_id: e.eventId }),
        },
      },
    ],
    ...(process.env.META_CAPI_TEST_CODE && { test_event_code: process.env.META_CAPI_TEST_CODE }),
  };
  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${META_PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Meta Conversions API ${res.status}: ${await res.text()}`);
}
