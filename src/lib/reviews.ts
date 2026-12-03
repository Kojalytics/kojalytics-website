import { createClient } from '@supabase/supabase-js';
import { timingSafeEqual, createHash } from 'node:crypto';
import type { Lang } from '@/lib/i18n';

/**
 * Customer reviews of Koja Office (table koja_reviews, supabase/migrations/20261127200000_koja_reviews.sql).
 * New reviews from the site wait for the admin (/admin/bewertungen) before they are shown. "Verifizierter Kauf" is set
 * by the admin; `purchase_match` tells them whether the e-mail belongs to a licence bought on kojalytics.com.
 */
export type ReviewStatus = 'pending' | 'published' | 'hidden';

export type ReviewRow = {
  id: string;
  created_at: string;
  reviewed_on: string;
  name: string;
  email: string | null;
  rating: number;
  title: string | null;
  body: string;
  lang: Lang;
  status: ReviewStatus;
  verified: boolean;
  purchase_match: boolean;
  source: string;
  /** Koja Office's public answer under the review (column added by 20261129120000_koja_reviews_reply.sql). */
  reply: string | null;
  reply_on: string | null;
};

/** What the public API returns: no e-mail, no status. */
export type PublicReview = Pick<ReviewRow, 'id' | 'reviewed_on' | 'name' | 'rating' | 'title' | 'body' | 'lang' | 'verified' | 'source'> &
  Partial<Pick<ReviewRow, 'reply' | 'reply_on'>>;

export type ReviewSummary = { count: number; average: number; stars: [number, number, number, number, number]; reviews: PublicReview[] };

export const PUBLIC_COLUMNS = 'id, reviewed_on, name, rating, title, body, lang, verified, source';

export const db = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

export const configured = () => !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.SUPABASE_SERVICE_ROLE_KEY;

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Trims, collapses runs of spaces and removes control characters; keeps line breaks in the review text. */
export function clean(value: unknown, max: number, multiline = false): string {
  if (typeof value !== 'string') return '';
  let s = value.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '');
  s = multiline ? s.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n') : s.replace(/\s+/g, ' ');
  return s.trim().slice(0, max);
}

/** Whether the address belongs to a licence bought on kojalytics.com (not the trial pool, not revoked). */
export async function hasPurchase(email: string): Promise<boolean> {
  try {
    const { data } = await db()
      .from('koja_licenses')
      .select('id, note, revoked_at')
      .ilike('email', email.replace(/[\\%_]/g, (c) => `\\${c}`));
    return (data ?? []).some((l) => l.note !== 'koja-trial-pool' && !l.revoked_at);
  } catch {
    return false;
  }
}

/** All published reviews with the average and the count per star (index 0 = 1 star). */
export async function publishedSummary(): Promise<ReviewSummary> {
  const query = (columns: string) => db().from('koja_reviews').select(columns).eq('status', 'published').order('reviewed_on', { ascending: false }).order('id').limit(500);
  let { data, error } = await query(`${PUBLIC_COLUMNS}, reply, reply_on`);
  // 42703: the reply columns don't exist yet (migration not run): show the reviews without answers.
  if (error?.code === '42703') ({ data, error } = await query(PUBLIC_COLUMNS));
  if (error) throw error;
  const reviews = (data ?? []) as unknown as PublicReview[];
  const stars: ReviewSummary['stars'] = [0, 0, 0, 0, 0];
  for (const r of reviews) stars[r.rating - 1]++;
  const average = reviews.length ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : 0;
  return { count: reviews.length, average, stars, reviews };
}

/**
 * The admin password (Vercel env ADMIN_PASSWORD, or REVIEWS_ADMIN_PASSWORD from before the price panel) without spaces
 * or line breaks around it from copying.
 */
export const adminPassword = () => (process.env.ADMIN_PASSWORD || process.env.REVIEWS_ADMIN_PASSWORD || '').trim();
export const ADMIN_PASSWORD_MIN = 8;

/** The given password against the admin password, in constant time; spaces around either are ignored. */
export function isAdmin(given: string | null): boolean {
  const want = adminPassword();
  if (want.length < ADMIN_PASSWORD_MIN || !given) return false;
  const a = createHash('sha256').update(given.trim()).digest();
  const b = createHash('sha256').update(want).digest();
  return timingSafeEqual(a, b);
}
