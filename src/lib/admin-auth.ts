import { NextRequest, NextResponse } from 'next/server';
import { clientIp, limiter } from '@/lib/form-guard';
import { ADMIN_PASSWORD_MIN, adminPassword, configured, isAdmin } from '@/lib/reviews';

/**
 * The guard of every admin API route (/api/admin/*, used by /admin, /admin/bewertungen, /admin/preise). The password
 * lives only in Vercel as ADMIN_PASSWORD (REVIEWS_ADMIN_PASSWORD from before still works); each request carries it in
 * the header x-admin-password. Ten wrong tries per IP address lock that address out for 15 minutes.
 */
const wrongTries = limiter(10, 15 * 60_000);

export function adminGuard(request: NextRequest): NextResponse | null {
  const set = adminPassword();
  if (!set) return NextResponse.json({ error: 'ADMIN_PASSWORD ist in Vercel nicht gesetzt.' }, { status: 503 });
  if (set.length < ADMIN_PASSWORD_MIN) {
    return NextResponse.json({ error: `Das Passwort in Vercel (ADMIN_PASSWORD) ist kürzer als ${ADMIN_PASSWORD_MIN} Zeichen. Bitte dort ein längeres setzen und neu deployen.` }, { status: 503 });
  }
  if (!configured()) return NextResponse.json({ error: 'Die Datenbank ist nicht konfiguriert.' }, { status: 503 });
  if (isAdmin(request.headers.get('x-admin-password'))) return null;
  const ip = clientIp(request.headers) || 'unknown';
  if (wrongTries(ip)) return NextResponse.json({ error: 'Zu viele falsche Versuche. Bitte warte 15 Minuten.' }, { status: 429 });
  return NextResponse.json({ error: 'Falsches Passwort.' }, { status: 401 });
}
