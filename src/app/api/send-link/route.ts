import { NextRequest, NextResponse } from 'next/server';
import { botReason, clientIp, limiter } from '@/lib/form-guard';
import { sendEmail } from '@/lib/license-sales';
import { linkEmail } from '@/lib/link-email';
import { currencyIn, pricesIn, requestMarket } from '@/lib/market';
import { getPrices } from '@/lib/price-store';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DAY = 86_400_000;

// Best effort against misuse (per server instance): at most 5 requests per IP address and hour, 3 per address and day.
const tooManyFromIp = limiter(5);
const tooManyForAddress = limiter(3, DAY);

const de = {
  invalid: 'Bitte gib eine gültige E-Mail-Adresse ein.',
  tooManyFromIp: 'Von deinem Anschluss kamen gerade zu viele Anfragen. Bitte versuche es in einer Stunde erneut.',
  tooManyForAddress: 'An diese Adresse haben wir heute schon mehrmals den Link geschickt. Schau bitte in dein Postfach, auch in den Spam-Ordner.',
  unavailable: 'Der Versand ist gerade nicht möglich. Bitte versuche es später erneut.',
  failed: 'Das hat nicht geklappt. Bitte versuche es erneut.',
};

const en: typeof de = {
  invalid: 'Please enter a valid email address.',
  tooManyFromIp: 'Too many requests from your connection just now. Please try again in an hour.',
  tooManyForAddress: "We've already sent the link to this address several times today. Please check your inbox, including the spam folder.",
  unavailable: "We can't send emails right now. Please try again later.",
  failed: "That didn't work. Please try again.",
};

// Phones and tablets cannot install the apps: the visitor sends the download links to their own address and opens
// them at the computer. Optionally one reminder 24 hours later, scheduled at Resend. Nothing is stored here.
// The emails themselves are in src/lib/link-email.ts.
// lang "en" (from the English pages): answers and emails in English.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}));
  const lang = body?.lang === 'en' ? 'en' : 'de';
  const t = lang === 'en' ? en : de;
  const email = typeof body?.email === 'string' ? body.email.trim() : '';
  const remind = body?.remind === true;
  if (email.length > 254 || !EMAIL.test(email)) {
    return NextResponse.json({ error: t.invalid }, { status: 400 });
  }
  // A bot gets the answer of a real request, but no email goes to the stranger it entered.
  const bot = botReason(body);
  if (bot) {
    console.warn(`Send link: ignored a bot entry (${bot})`);
    return NextResponse.json({ ok: true });
  }
  const ip = clientIp(request.headers);
  if (ip && tooManyFromIp(ip)) {
    return NextResponse.json({ error: t.tooManyFromIp }, { status: 429 });
  }
  if (tooManyForAddress(email.toLowerCase())) {
    return NextResponse.json({ error: t.tooManyForAddress }, { status: 429 });
  }
  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: t.unavailable }, { status: 503 });
  }

  const market = requestMarket(request);
  const prices = pricesIn(market, await getPrices());
  const cur = currencyIn(market, lang);
  const first = linkEmail({ lang, cur, prices, remind });
  try {
    await sendEmail(email, first.subject, first.text, { html: first.html });
  } catch (e) {
    console.error('Send link: email failed', e);
    return NextResponse.json({ error: t.failed }, { status: 502 });
  }

  if (remind) {
    const reminder = linkEmail({ lang, cur, prices, reminder: true });
    try {
      await sendEmail(email, reminder.subject, reminder.text, { html: reminder.html, scheduledAt: new Date(Date.now() + DAY).toISOString() });
    } catch (e) {
      // The link itself went out: the visitor still gets a success answer.
      console.error('Send link: scheduling the reminder failed', e);
    }
  }
  return NextResponse.json({ ok: true });
}
