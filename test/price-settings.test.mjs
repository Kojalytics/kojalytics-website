// npm test: the prices from /admin/preise and the checks before saving (§ 11 PAngV, UWG), without a database.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_LIFETIME,
  SWITZERLAND_LIFETIME,
  DEFAULT_PRICES,
  chargedIn,
  checkPrices,
  endOfBerlinDay,
  isSaleOn,
  lowestBefore,
  parsePrices,
  pricePieces,
  regularIn,
  roundedPercent,
  saleIn,
  saleLastDay,
  salePercentIn,
  saleStartedAt,
} from '../src/lib/price-settings.ts';

const DAY = 86_400_000;
const at = (iso) => Date.parse(iso);
const state = (o) => ({ ...DEFAULT_PRICES, ...o });

// The history the migration starts with: Cyber Monday 79 € → 49 € until 2 Dec, then 49 € without a sale.
const SEED = [
  state({ since: '2026-11-28T23:00:00.000Z', standard: 7900, sale: 4900, saleEndsAt: '2026-12-02T23:00:00.000Z', labelDe: 'Cyber Monday', adsPrice: null }),
  state({ since: '2026-12-02T23:00:00.000Z', standard: 4900, sale: null, saleEndsAt: null }),
];
const levels = (findings) => findings.map((f) => f.level);

test('every currency moves by the same amount: 49 € is $49, 10 € cheaper is $10 cheaper', () => {
  const p = state({ standard: 4900, sale: 3900 });
  assert.equal(regularIn(p, 'EUR'), 4900);
  assert.equal(regularIn(p, 'USD'), 4900);
  assert.equal(saleIn(p, 'EUR'), 3900);
  assert.equal(saleIn(p, 'USD'), 3900);
  // Currencies no longer sold keep their own level and move by the same difference.
  assert.equal(regularIn(state({ standard: 5900 }), 'GBP'), 7900);
  assert.equal(saleIn(p, 'GBP'), 5900);
});

test('Switzerland has one plain price of its own, without a sale', () => {
  // The settings pricesIn('CH') in src/lib/market.ts gives.
  const swiss = state({ standard: BASE_LIFETIME.EUR, sale: null });
  assert.equal(regularIn(swiss, 'CHF'), SWITZERLAND_LIFETIME);
  assert.equal(chargedIn(swiss, 'CHF'), SWITZERLAND_LIFETIME);
  assert.equal(isSaleOn(swiss), false);
});

test('the percentage is rounded up, and an exact one stays exact', () => {
  assert.equal(roundedPercent(7900, 4900), 38); // 37.97
  assert.equal(roundedPercent(4900, 3900), 21); // 20.41
  assert.equal(roundedPercent(5000, 4000), 20); // exactly 20, no floating point 21
  assert.equal(roundedPercent(4900, 2450), 50);
  assert.equal(salePercentIn(state({ standard: 4900, sale: 3900 }), 'USD'), 21);
});

test('the checkout charges the sale price only while the sale is on', () => {
  const p = state({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-10T23:00:00.000Z' });
  assert.equal(chargedIn(p, 'EUR', at('2026-12-10T22:59:59Z')), 3900);
  assert.equal(chargedIn(p, 'USD', at('2026-12-10T23:00:00Z')), 4900);
  assert.equal(isSaleOn(state({ standard: 4900, sale: null })), false);
  // A sale price not below the standard price is no sale.
  assert.equal(isSaleOn(state({ standard: 4900, sale: 4900 })), false);
});

test('a sale ends at midnight after its last day, Berlin time, winter and summer', () => {
  assert.equal(endOfBerlinDay('2026-12-02'), '2026-12-02T23:00:00.000Z');
  assert.equal(endOfBerlinDay('2027-07-01'), '2027-07-01T22:00:00.000Z');
  assert.equal(endOfBerlinDay('2027-02-30'), null);
  assert.equal(endOfBerlinDay('morgen'), null);
  assert.equal(saleLastDay(state({ sale: 3900, saleEndsAt: '2026-12-02T23:00:00.000Z' })), '2026-12-02');
  assert.equal(saleLastDay(state({ sale: 3900, saleEndsAt: '2027-07-01T22:00:00.000Z' })), '2027-07-01');
});

test('price history: what buyers paid, sale and regular pieces', () => {
  const pieces = pricePieces(SEED, at('2026-11-30T00:00:00Z'), at('2026-12-05T00:00:00Z'));
  assert.deepEqual(
    pieces.map((p) => [new Date(p.from).toISOString(), p.cents, p.sale]),
    [
      ['2026-11-30T00:00:00.000Z', 4900, true],
      ['2026-12-02T23:00:00.000Z', 4900, false],
    ],
  );
  assert.equal(lowestBefore(SEED, at('2026-12-20T00:00:00Z')), 4900);
  // Before the first entry nothing is known.
  assert.equal(lowestBefore(SEED, at('2026-10-01T00:00:00Z')), null);
});

test('§ 11 PAngV: 79 € struck through is blocked while 49 € applied in the last 30 days', () => {
  const now = at('2026-12-03T12:00:00Z');
  const f = checkPrices(state({ standard: 7900, sale: 4900, saleEndsAt: '2026-12-10T23:00:00.000Z', since: new Date(now).toISOString() }), SEED, now);
  assert.ok(levels(f).includes('block'));
  assert.match(f.find((x) => x.level === 'block').text, /niedrigste Preis bei 49 €/);
});

test('§ 11 PAngV: 79 € may be struck through once 79 € really applied for 30 days', () => {
  const raised = [...SEED, state({ since: '2026-12-03T12:00:00.000Z', standard: 7900, sale: null })];
  const next = (now) => state({ standard: 7900, sale: 4900, saleEndsAt: '2027-01-20T23:00:00.000Z', since: new Date(now).toISOString() });
  // 29 days after the raise: still blocked, and the message names the first allowed day.
  const early = checkPrices(next(at('2027-01-01T12:00:00Z')), raised, at('2027-01-01T12:00:00Z'));
  assert.ok(levels(early).includes('block'));
  assert.match(early.find((x) => x.level === 'block').text, /2\. Januar 2027/);
  // 31 days after: allowed (the ads hint remains).
  const later = checkPrices(next(at('2027-01-03T13:00:00Z')), raised, at('2027-01-03T13:00:00Z'));
  assert.ok(!levels(later).includes('block'));
});

test('§ 11 PAngV: a lower sale on today’s 49 € is fine', () => {
  const now = at('2026-12-05T10:00:00Z');
  const f = checkPrices(state({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-10T23:00:00.000Z', since: new Date(now).toISOString() }), SEED, now);
  assert.deepEqual(levels(f).filter((l) => l !== 'info'), []);
  // Rounded up: the panel says what is exact.
  assert.ok(f.some((x) => /genau sind es −20,41 %/.test(x.text)));
  // The ads name 49 € without a struck-through price.
  assert.ok(f.some((x) => /Meta-Werbeanzeigen/.test(x.text)));
});

test('§ 11 PAngV: raising the standard price during a running sale is blocked', () => {
  const running = [...SEED, state({ since: '2026-12-05T10:00:00.000Z', standard: 4900, sale: 3900, saleEndsAt: '2026-12-20T23:00:00.000Z' })];
  const now = at('2026-12-08T10:00:00Z');
  assert.equal(saleStartedAt(running, now), at('2026-12-05T10:00:00Z'));
  const f = checkPrices(state({ standard: 5900, sale: 3900, saleEndsAt: '2026-12-20T23:00:00.000Z', since: new Date(now).toISOString() }), running, now);
  assert.ok(levels(f).includes('block'));
});

test('UWG Anhang I Nr. 7: moving the end of a running sale later needs a confirmation, shortening does not', () => {
  const running = [...SEED, state({ since: '2026-12-05T10:00:00.000Z', standard: 4900, sale: 3900, saleEndsAt: '2026-12-10T23:00:00.000Z' })];
  const now = at('2026-12-08T10:00:00Z');
  const longer = checkPrices(state({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-15T23:00:00.000Z', since: new Date(now).toISOString() }), running, now);
  assert.ok(levels(longer).includes('confirm'));
  assert.match(longer.find((x) => x.level === 'confirm').text, /bis einschließlich 10\. Dezember 2026/);
  const open = checkPrices(state({ standard: 4900, sale: 3900, saleEndsAt: null, since: new Date(now).toISOString() }), running, now);
  assert.ok(levels(open).includes('confirm'));
  const shorter = checkPrices(state({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-09T23:00:00.000Z', since: new Date(now).toISOString() }), running, now);
  assert.ok(!levels(shorter).includes('confirm'));
});

test('impossible input is blocked', () => {
  const now = at('2026-12-05T10:00:00Z');
  const block = (o) => levels(checkPrices(state({ since: new Date(now).toISOString(), ...o }), SEED, now)).includes('block');
  assert.ok(block({ standard: 4900, sale: 4900 }));
  assert.ok(block({ standard: 4900, sale: 5900 }));
  assert.ok(block({ standard: 50 }));
  assert.ok(block({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-01T23:00:00.000Z' }));
  assert.ok(!block({ standard: 5900 }));
});

test('parsePrices cleans what the panel sends', () => {
  const since = '2026-12-05T10:00:00.000Z';
  const p = parsePrices({ standard: 4900, sale: 3900, saleEndsAt: '2026-12-10T23:00:00.000Z', labelDe: ' Black <b>Friday ', labelEn: '', adsPrice: '' }, since);
  assert.deepEqual(p, { standard: 4900, sale: 3900, saleEndsAt: '2026-12-10T23:00:00.000Z', labelDe: 'Black bFriday', labelEn: 'Sale', adsPrice: null, since });
  // Without a sale there is no end.
  assert.equal(parsePrices({ standard: 4900, sale: null, saleEndsAt: '2026-12-10T23:00:00.000Z' }, since).saleEndsAt, null);
  assert.equal(parsePrices({ standard: 'neunundvierzig' }, since), null);
  assert.equal(parsePrices({ standard: 4900, saleEndsAt: 'bald' }, since), null);
});

test('one sale continued across several saves counts from its first day', () => {
  const h = [
    ...SEED,
    state({ since: '2026-12-05T10:00:00.000Z', standard: 4900, sale: 3900, saleEndsAt: '2026-12-20T23:00:00.000Z' }),
    state({ since: '2026-12-07T10:00:00.000Z', standard: 4900, sale: 3500, saleEndsAt: '2026-12-20T23:00:00.000Z' }),
  ];
  assert.equal(saleStartedAt(h, at('2026-12-08T00:00:00Z')), at('2026-12-05T10:00:00Z'));
  // No sale on: now.
  assert.equal(saleStartedAt(SEED, at('2026-12-08T00:00:00Z')), at('2026-12-08T00:00:00Z'));
  assert.ok(DAY > 0);
});

test('Cyber Week: 79 € / $79 struck through, 49 € / $49 charged, −38 %, no end', async () => {
  const { CYBER_WEEK, cyberWeekPrices } = await import('../src/lib/price-settings.ts');
  const p = cyberWeekPrices();
  assert.equal(p.saleCode, 'CYBER38');
  assert.equal(p.saleEndsAt, null);
  for (const cur of ['EUR', 'USD']) {
    assert.equal(regularIn(p, cur), 7900);
    assert.equal(chargedIn(p, cur, at('2027-06-01T00:00:00Z')), 4900);
    assert.equal(salePercentIn(p, cur), 38);
  }
  // The Stripe coupon behind CYBER38 (37.98 %, the same coupon as CYBERWEEK49 before) takes 79 € exactly to 49 €, as Stripe rounds to the cent.
  assert.equal(7900 - Math.round((7900 * 37.98) / 100), 4900);
  assert.equal(typeof CYBER_WEEK.on, 'boolean');
});
