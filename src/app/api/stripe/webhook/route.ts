import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';
import { LICENSE_PRODUCT, issueLicenseForSession, revokeLicenseForSubscription } from '@/lib/license-sales';
import { buyerFromSession, sendMetaEvent } from '@/lib/meta';
import { SITE_URL } from '@/lib/site';

/**
 * A paid Koja order whose buyer accepted tracking (koja_track, set by /api/license/checkout): report it to Meta from
 * here, so it counts even when the thank-you page never loads. The event id is the order id the thank-you page uses
 * too, so Meta counts it once. Never fails the webhook.
 */
async function reportPurchase(session: Stripe.Checkout.Session) {
  const m = session.metadata ?? {};
  if (m.koja_track !== '1' || session.payment_status !== 'paid' || !session.amount_total) return;
  const subscription = typeof session.subscription === 'string' ? session.subscription : session.subscription?.id;
  const paymentIntent = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id;
  const orderId = session.mode === 'subscription' ? subscription : paymentIntent;
  if (!orderId) return;
  try {
    await sendMetaEvent({
      eventName: session.mode === 'subscription' ? 'Subscribe' : 'Purchase',
      eventId: orderId,
      order: true,
      value: session.amount_total / 100,
      currency: (session.currency ?? 'eur').toUpperCase(),
      email: session.customer_details?.email ?? session.customer_email ?? null,
      ip: m.koja_ip ?? '',
      userAgent: m.koja_ua ?? '',
      fbp: m.koja_fbp,
      fbc: m.koja_fbc,
      buyer: buyerFromSession(session),
      sourceUrl: `${SITE_URL}${m.koja_lang === 'en' ? '/en' : '/'}`,
    });
  } catch (err) {
    console.error('Webhook: Meta purchase event failed', err);
  }
}

export const maxDuration = 30;

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export async function POST(request: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY.includes('REPLACE')) {
    return NextResponse.json({ error: 'Stripe is not configured yet' }, { status: 503 });
  }
  if (!process.env.STRIPE_WEBHOOK_SECRET || process.env.STRIPE_WEBHOOK_SECRET.includes('REPLACE')) {
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 503 });
  }

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error('Webhook signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // A Koja subscription ended (cancelled at period end, or unpaid): its key stops working.
  if (event.type === 'customer.subscription.deleted') {
    const subscription = event.data.object as Stripe.Subscription;
    if (subscription.metadata?.product === LICENSE_PRODUCT) {
      try {
        await revokeLicenseForSubscription(stripe, subscription.id);
      } catch (err) {
        console.error('Webhook: failed to revoke license', err);
        return NextResponse.json({ error: 'License error' }, { status: 500 });
      }
    }
    return NextResponse.json({ received: true });
  }

  // Delayed payment methods (e.g. SEPA Direct Debit) complete the session unpaid and pay later.
  if (event.type === 'checkout.session.async_payment_succeeded') {
    const session = event.data.object as Stripe.Checkout.Session;
    if (session.metadata?.product === LICENSE_PRODUCT) {
      try {
        await issueLicenseForSession(session);
      } catch (err) {
        console.error('Webhook: failed to issue license', err);
        return NextResponse.json({ error: 'License error' }, { status: 500 });
      }
      await reportPurchase(session);
    }
    return NextResponse.json({ received: true });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const plan = session.metadata?.plan;
    const userId = session.metadata?.userId;

    // Koja app license: create the key and email it (idempotent per session). issueLicenseForSession only issues
    // for a paid session, or a free one (100 % discount code: no_payment_required).
    if (session.metadata?.product === LICENSE_PRODUCT) {
      try {
        await issueLicenseForSession(session);
      } catch (err) {
        console.error('Webhook: failed to issue license', err);
        return NextResponse.json({ error: 'License error' }, { status: 500 });
      }
      await reportPurchase(session);
      return NextResponse.json({ received: true });
    }

    // Only honour sessions that actually paid. Stripe signature validates the
    // event is authentic, but a pending/unpaid session should never mint a
    // purchase. If someone somehow gets a test webhook delivery for a pending
    // session, we refuse to grant entitlement.
    if (session.payment_status !== 'paid') {
      console.warn('Webhook: session not paid', { sessionId: session.id, status: session.payment_status });
      return NextResponse.json({ received: true, warning: 'session not paid' });
    }

    if (!userId || typeof userId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(userId)) {
      console.error('Webhook: missing/invalid userId', { sessionId: session.id, userId });
      // Still return 200 so Stripe stops retrying — this is a bug in checkout creation, not a transient failure.
      return NextResponse.json({ received: true, warning: 'invalid userId' });
    }
    if (!plan || (plan !== 'starter' && plan !== 'premium')) {
      console.error('Webhook: missing/invalid plan', { sessionId: session.id, plan });
      return NextResponse.json({ received: true, warning: 'invalid plan' });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { error } = await admin.from('purchases').insert({
      user_id: userId,
      plan,
      source: 'stripe',
      stripe_session_id: session.id,
    });

    // 23505 = unique_violation on stripe_session_id → idempotent retry, treat as success.
    if (error && error.code !== '23505') {
      console.error('Webhook: failed to insert purchase', error);
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
