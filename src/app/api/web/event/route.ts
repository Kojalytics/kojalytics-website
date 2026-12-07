import { NextRequest, NextResponse } from 'next/server';
import { clientIp, limiter } from '@/lib/form-guard';
import { configured, db } from '@/lib/reviews';
import { WEB_APPS } from '@/lib/web-apps';
import { isWebEvent, visitorOfDay } from '@/lib/web-limit';

// Counts what happens in the browser apps (public/web/kj-limit.js → table koja_web_events → /admin/web).
// The pages send { app, event, lang, seconds? } as JSON, by fetch or sendBeacon (which sends text/plain).

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|scrapy/i;
// Best effort against misuse (per server instance): a visitor sends a handful of events per visit.
const tooMany = limiter(240);

const done = () => new NextResponse(null, { status: 204 });

export async function POST(request: NextRequest) {
  let body: { app?: unknown; event?: unknown; lang?: unknown; seconds?: unknown } = {};
  try {
    body = JSON.parse((await request.text()).slice(0, 500));
  } catch {
    return done();
  }
  const app = typeof body.app === 'string' && WEB_APPS.includes(body.app) ? body.app : null;
  if (!app || !isWebEvent(body.event) || !configured()) return done();
  const userAgent = request.headers.get('user-agent') ?? '';
  const ip = clientIp(request.headers);
  if (!userAgent || BOT.test(userAgent) || (ip && tooMany(ip))) return done();
  const seconds = typeof body.seconds === 'number' && Number.isFinite(body.seconds) ? Math.min(86_400, Math.max(0, Math.round(body.seconds))) : null;
  try {
    const { error } = await db()
      .from('koja_web_events')
      .insert({ app, event: body.event, lang: body.lang === 'en' ? 'en' : 'de', seconds, visitor: visitorOfDay(ip, userAgent) });
    // 42P01 / PGRST205: the table doesn't exist yet (supabase/migrations/20261207160000_koja_web_events.sql not run).
    if (error && !['42P01', 'PGRST205'].includes(error.code ?? '')) console.error('Saving a web event failed:', error);
  } catch (err) {
    console.error('Saving a web event failed:', err);
  }
  return done();
}
