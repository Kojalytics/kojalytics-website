import { unstable_cache } from 'next/cache';
import { configured, db } from '@/lib/reviews';

/**
 * Figures for the trust row on the homepage (src/components/trust/TrustBar.tsx), counted from our own database, never
 * typed in by hand: what the page says is what the tables say.
 *
 * Activations: the rows of koja_activations, one per device a licence (bought or trial) was activated on.
 */
const countActivations = unstable_cache(
  async (): Promise<number | null> => {
    if (!configured()) return null;
    try {
      const { count, error } = await db().from('koja_activations').select('id', { count: 'exact', head: true });
      if (error) throw error;
      return count ?? null;
    } catch (err) {
      console.error('Counting koja_activations failed:', err);
      return null;
    }
  },
  ['koja-activation-count'],
  { revalidate: 3600 },
);

/** Below this the figure is not shown at all (the cell shows the number of apps instead). */
export const ACTIVATIONS_MIN_SHOWN = 500;

/** Rounded down to two leading digits, so "1.200+" is always true: 1234 → 1200, 10 432 → 10 000, 560 → 560. */
export function roundedDown(n: number): number {
  const unit = Math.pow(10, Math.max(0, String(Math.floor(n)).length - 2));
  return Math.floor(n / unit) * unit;
}

/** The activations figure for the page ("1.200+"), or null while it is unknown or below the minimum. */
export async function shownActivations(): Promise<number | null> {
  const n = await countActivations();
  return n !== null && n >= ACTIVATIONS_MIN_SHOWN ? roundedDown(n) : null;
}
