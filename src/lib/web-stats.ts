import type { WebEvent } from './web-limit.ts';

/** One row of koja_web_events as the statistics need it. */
export type WebEventRow = { at: string; app: string; event: WebEvent; seconds: number | null; visitor: string };

const DAY_FORMAT = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit' });
/** The calendar day in Germany ("2026-12-07") of a moment. */
export const berlinDay = (at: string | number | Date) => DAY_FORMAT.format(new Date(at));

const blank = () => ({ visitors: 0, starts: 0, limit: 0, offer: 0, buyOffer: 0, buy: 0, trial: 0, decline: 0, seconds: 0 });
export type WebCounts = ReturnType<typeof blank>;
export type WebDay = WebCounts & { day: string };
export type WebAppRow = { app: string; visitors: number; starts: number; seconds: number };

const FIELD: Partial<Record<WebEvent, keyof WebCounts>> = { start: 'starts', limit: 'limit', offer: 'offer', buy_offer: 'buyOffer', buy: 'buy', trial: 'trial', decline: 'decline' };

/**
 * The figures of /admin/web from the rows of the last `days` days (today included, days in German time), newest day
 * first. Visitors are counted per day (the visitor hash changes daily): someone who comes on two days counts twice
 * in a sum over days. A row without a hash counts as its own visitor per app and day. `seconds` are the seconds of
 * use reported when pages were left.
 */
export function webStats(rows: WebEventRow[], days: number, now: number = Date.now()) {
  const list: WebDay[] = [];
  for (let i = 0; i < days; i++) list.push({ day: berlinDay(now - i * 86_400_000), ...blank() });
  const byDay = new Map(list.map((d) => [d.day, d]));
  const seenDay = new Map<string, Set<string>>();
  const apps = new Map<string, WebAppRow & { seen: Set<string> }>();
  for (const row of rows) {
    const day = berlinDay(row.at);
    const d = byDay.get(day);
    if (!d) continue;
    const who = row.visitor || `?${row.app}`;
    if (!seenDay.has(day)) seenDay.set(day, new Set());
    seenDay.get(day)!.add(who);
    const field = FIELD[row.event];
    if (field) d[field] += 1;
    if (row.event === 'leave') d.seconds += row.seconds ?? 0;
    if (!apps.has(row.app)) apps.set(row.app, { app: row.app, visitors: 0, starts: 0, seconds: 0, seen: new Set() });
    const a = apps.get(row.app)!;
    a.seen.add(`${day}|${who}`);
    if (row.event === 'start') a.starts += 1;
    if (row.event === 'leave') a.seconds += row.seconds ?? 0;
  }
  for (const d of list) d.visitors = seenDay.get(d.day)?.size ?? 0;
  const total = list.reduce((sum, d) => {
    for (const k of Object.keys(sum) as (keyof WebCounts)[]) sum[k] += d[k];
    return sum;
  }, blank());
  return {
    days: list,
    total,
    apps: [...apps.values()].map(({ seen, ...a }) => ({ ...a, visitors: seen.size })).sort((a, b) => b.visitors - a.visitors || a.app.localeCompare(b.app)),
  };
}
