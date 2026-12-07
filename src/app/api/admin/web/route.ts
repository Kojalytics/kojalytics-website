import { NextRequest, NextResponse } from 'next/server';
import { adminGuard } from '@/lib/admin-auth';
import { getApp } from '@/lib/apps';
import { db } from '@/lib/reviews';
import { webStats, type WebEventRow } from '@/lib/web-stats';

// The figures of /admin/web: who used the browser apps in the last ?days= days (1 to 90), from koja_web_events.
// Every request carries the admin password (Vercel env ADMIN_PASSWORD) in the header x-admin-password.

// With the apps' website names, so the page doesn't have to load the app data.
function stats(rows: WebEventRow[], days: number, now: number) {
  const s = webStats(rows, days, now);
  return { ...s, apps: s.apps.map((a) => ({ ...a, name: getApp(a.app)?.name ?? a.app })) };
}

const PAGE = 1000;
const MAX_ROWS = 200_000;

export async function GET(request: NextRequest) {
  const denied = adminGuard(request);
  if (denied) return denied;
  const days = Math.min(90, Math.max(1, Math.round(Number(request.nextUrl.searchParams.get('days')) || 14)));
  const now = Date.now();
  // One day more than asked for: the first day in German time starts before the UTC cut.
  const since = new Date(now - (days + 1) * 86_400_000).toISOString();
  const rows: WebEventRow[] = [];
  try {
    for (let from = 0; from < MAX_ROWS; from += PAGE) {
      const { data, error } = await db()
        .from('koja_web_events')
        .select('at, app, event, seconds, visitor')
        .gte('at', since)
        .order('id', { ascending: true })
        .range(from, from + PAGE - 1);
      if (error) throw error;
      rows.push(...(data as WebEventRow[]));
      if (!data || data.length < PAGE) break;
    }
  } catch (err) {
    // 42P01 / PGRST205: the table doesn't exist yet (supabase/migrations/20261207160000_koja_web_events.sql not run).
    if (['42P01', 'PGRST205'].includes((err as { code?: string })?.code ?? '')) {
      return NextResponse.json({ missing: true, ...stats([], days, now) }, { headers: { 'Cache-Control': 'no-store' } });
    }
    console.error('Web statistics failed:', err);
    return NextResponse.json({ error: 'Die Zahlen konnten nicht gelesen werden.' }, { status: 500 });
  }
  return NextResponse.json({ missing: false, truncated: rows.length >= MAX_ROWS, ...stats(rows, days, now) }, { headers: { 'Cache-Control': 'no-store' } });
}
