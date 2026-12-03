import { NextRequest, NextResponse } from 'next/server';
import { adminGuard } from '@/lib/admin-auth';
import { CYBER_WEEK, DEFAULT_PRICES, checkPrices, parsePrices, type PriceHistoryEntry } from '@/lib/price-settings';
import { readPriceHistory, savePrices } from '@/lib/price-store';

// The admin side of the prices (/admin/preise). GET: the prices that apply now and the history. POST: check or save a
// new state. Every request carries the admin password (Vercel env ADMIN_PASSWORD) in the header x-admin-password.

const noStore = { 'Cache-Control': 'no-store' };

async function history(): Promise<{ history: PriceHistoryEntry[]; missing: boolean }> {
  try {
    return { history: await readPriceHistory(), missing: false };
  } catch (err) {
    // 42P01: the table doesn't exist yet (supabase/migrations/20261203120000_koja_prices.sql not run).
    if ((err as { code?: string })?.code === '42P01') return { history: [], missing: true };
    throw err;
  }
}

const fail = (err: unknown) => {
  console.error('Prices admin failed:', err);
  return NextResponse.json({ error: 'Das hat nicht geklappt. Ist die Tabelle koja_prices angelegt?' }, { status: 500 });
};

export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;
  try {
    const { history: h, missing } = await history();
    return NextResponse.json({ current: h[0] ?? DEFAULT_PRICES, history: h, missing, now: Date.now(), cyberWeek: CYBER_WEEK.on }, { headers: noStore });
  } catch (err) {
    return fail(err);
  }
}

/**
 * { prices: { standard, sale, saleEndsAt, labelDe, labelEn, adsPrice } (euro cents), check?: true, confirm?: true }.
 * check: only the findings, nothing saved. Without check the state is saved unless a finding blocks it (400) or
 * needs a confirmation that wasn't given (409); either way the answer lists every finding.
 */
export async function POST(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;
  const body = await request.json().catch(() => ({}));
  const now = Date.now();
  const next = parsePrices(body?.prices, new Date(now).toISOString());
  if (!next) return NextResponse.json({ error: 'Ungültige Eingabe.' }, { status: 400 });
  try {
    const { history: h, missing } = await history();
    if (missing) return NextResponse.json({ error: 'Die Tabelle koja_prices fehlt noch. Bitte zuerst die Migration in Supabase ausführen.' }, { status: 503 });
    // The history oldest first, as the checks take it.
    const findings = checkPrices(next, [...h].reverse(), now);
    if (body?.check === true) return NextResponse.json({ findings }, { headers: noStore });
    if (findings.some((f) => f.level === 'block')) return NextResponse.json({ error: 'Nicht gespeichert.', findings }, { status: 400 });
    if (findings.some((f) => f.level === 'confirm') && body?.confirm !== true) {
      return NextResponse.json({ error: 'Bitte bestätigen.', findings, needsConfirm: true }, { status: 409 });
    }
    const saved = await savePrices(next, 'Admin-Panel');
    return NextResponse.json({ saved, findings }, { headers: noStore });
  } catch (err) {
    return fail(err);
  }
}
