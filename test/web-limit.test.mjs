// npm test: the five-minute test of the browser apps: the one-time offer (signed cookie) and the figures of /admin/web.
import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.WEB_OFFER_SECRET = 'test-secret';
const { WEB_OFFER_CENTS, WEB_OFFER_WINDOW_MS, offerCookie, offerOpenUntil, readOffer, visitorOfDay, webOfferApplies, isWebEvent } = await import('../src/lib/web-limit.ts');
const { webStats, berlinDay } = await import('../src/lib/web-stats.ts');

const T0 = Date.UTC(2026, 11, 7, 15, 0, 0);

test('an offer is open for its window and not a second longer', () => {
  const cookie = offerCookie(T0, 'open');
  assert.deepEqual(readOffer(cookie), { issuedAt: T0, state: 'open' });
  assert.equal(offerOpenUntil(cookie, T0), T0 + WEB_OFFER_WINDOW_MS);
  assert.equal(offerOpenUntil(cookie, T0 + WEB_OFFER_WINDOW_MS), T0 + WEB_OFFER_WINDOW_MS);
  assert.equal(offerOpenUntil(cookie, T0 + WEB_OFFER_WINDOW_MS + 1), 0);
  // The checkout allows a minute for the click.
  assert.ok(offerOpenUntil(cookie, T0 + WEB_OFFER_WINDOW_MS + 30_000, 60_000) > 0);
  assert.equal(offerOpenUntil(cookie, T0 + WEB_OFFER_WINDOW_MS + 61_000, 60_000), 0);
});

test('a declined offer is over, and a cookie that was changed or made up counts for nothing', () => {
  const open = offerCookie(T0, 'open');
  assert.equal(offerOpenUntil(offerCookie(T0, 'declined'), T0 + 1000), 0);
  // "declined" turned back into "open" by hand, a later issue time, no cookie, nonsense.
  assert.equal(readOffer(offerCookie(T0, 'declined').replace('.d.', '.o.')), null);
  assert.equal(readOffer(open.replace(String(T0), String(T0 + 3_600_000))), null);
  for (const value of [undefined, null, '', 'abc', `${T0}.o.`, `${T0}.o.${'A'.repeat(43)}`]) assert.equal(readOffer(value), null);
  // Issued in the future: not ours.
  assert.equal(offerOpenUntil(offerCookie(T0 + 3_600_000, 'open'), T0), 0);
});

test('the checkout charges the offer price only for the one-time licence, on request, with an open offer, below the current price', () => {
  const cookie = offerCookie(T0, 'open');
  const ask = { plan: 'lifetime', offer: 'web', amount: 4900, cookie, now: T0 + 60_000 };
  assert.equal(webOfferApplies(ask), true);
  assert.equal(webOfferApplies({ ...ask, offer: undefined }), false);
  assert.equal(webOfferApplies({ ...ask, plan: 'monthly' }), false);
  assert.equal(webOfferApplies({ ...ask, cookie: undefined }), false);
  assert.equal(webOfferApplies({ ...ask, cookie: offerCookie(T0, 'declined') }), false);
  assert.equal(webOfferApplies({ ...ask, now: T0 + WEB_OFFER_WINDOW_MS + 120_000 }), false);
  // A sale below the offer price: the sale price stays.
  assert.equal(webOfferApplies({ ...ask, amount: WEB_OFFER_CENTS }), false);
  assert.equal(webOfferApplies({ ...ask, amount: 3900 }), false);
});

test('the visitor hash is the same within a day and another one the next day', () => {
  const a = visitorOfDay('203.0.113.7', 'Mozilla/5.0', T0);
  assert.match(a, /^[0-9a-f]{20}$/);
  assert.equal(visitorOfDay('203.0.113.7', 'Mozilla/5.0', T0 + 3_600_000), a);
  assert.notEqual(visitorOfDay('203.0.113.8', 'Mozilla/5.0', T0), a);
  assert.notEqual(visitorOfDay('203.0.113.7', 'Mozilla/5.0', T0 + 86_400_000), a);
  assert.equal(isWebEvent('start'), true);
  assert.equal(isWebEvent('drop table'), false);
});

test('the figures count visitors per day in German time, starts, minutes and the clicks', () => {
  assert.equal(berlinDay('2026-12-06T23:30:00Z'), '2026-12-07');
  const row = (at, app, event, visitor, seconds = null) => ({ at, app, event, visitor, seconds });
  const stats = webStats(
    [
      row('2026-12-07T09:00:00Z', 'word-koja', 'start', 'a'),
      row('2026-12-07T09:05:00Z', 'word-koja', 'limit', 'a', 300),
      row('2026-12-07T09:05:01Z', 'word-koja', 'offer', 'a'),
      row('2026-12-07T09:06:00Z', 'word-koja', 'buy_offer', 'a'),
      row('2026-12-07T10:00:00Z', 'photo-koja', 'start', 'b'),
      row('2026-12-07T10:02:00Z', 'photo-koja', 'leave', 'b', 120),
      row('2026-12-07T10:03:00Z', 'word-koja', 'start', 'b'),
      // 23:30 UTC on the 6th is the 7th in Germany.
      row('2026-12-06T23:30:00Z', 'word-koja', 'start', 'c'),
      row('2026-12-06T12:00:00Z', 'word-koja', 'start', 'a2'),
      row('2026-12-06T12:01:00Z', 'word-koja', 'trial', 'a2'),
      // Outside the two days asked for.
      row('2026-12-03T12:00:00Z', 'word-koja', 'start', 'old'),
    ],
    2,
    T0,
  );
  assert.deepEqual(stats.days.map((d) => [d.day, d.visitors, d.starts]), [['2026-12-07', 3, 4], ['2026-12-06', 1, 1]]);
  assert.equal(stats.days[0].limit, 1);
  assert.equal(stats.days[0].offer, 1);
  assert.equal(stats.days[0].buyOffer, 1);
  assert.equal(stats.days[0].seconds, 120);
  assert.equal(stats.days[1].trial, 1);
  assert.equal(stats.total.visitors, 4);
  assert.equal(stats.total.starts, 5);
  assert.deepEqual(stats.apps.map((a) => [a.app, a.visitors, a.starts]), [['word-koja', 4, 4], ['photo-koja', 1, 1]]);
});
