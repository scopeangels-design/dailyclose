// Run with `npm test` (Node's built-in test runner; Node 22.6+ strips the TypeScript types).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fillUnpublishedCloses, findPreviousPeriodClose, periodKey, pickLastClose, toPeriodCloses, tradingDate } from './period-close.ts';

// Daily closes Mon Nov 23 – Wed Dec 23, 2026 (weekdays only), close = day of month + 100 for easy reading.
const daily: { date: string; close: number }[] = [];
for (let t = Date.UTC(2026, 10, 23); t <= Date.UTC(2026, 11, 23); t += 86_400_000) {
  const date = new Date(t);
  if (date.getUTCDay() === 0 || date.getUTCDay() === 6) continue;
  daily.push({ date: date.toISOString().slice(0, 10), close: date.getUTCDate() + 100 });
}
const closes = toPeriodCloses(daily);

test('weeks start on Monday, months group by calendar month', () => {
  assert.equal(periodKey('2026-12-20', 'weekly'), '2026-12-14'); // Sunday belongs to the week before
  assert.equal(periodKey('2026-12-21', 'weekly'), '2026-12-21');
  assert.equal(periodKey('2026-12-21', 'monthly'), '2026-12');
});

test('each period keeps its last daily close', () => {
  assert.deepEqual(closes.weekly.find((w) => w.period === '2026-12-14'), { period: '2026-12-14', close: 118 });
  assert.deepEqual(closes.monthly.find((m) => m.period === '2026-11'), { period: '2026-11', close: 130 });
});

test('stock on a Wednesday compares with the previous Friday close', () => {
  const wed = Date.parse('2026-12-23T15:00:00Z'); // 10:00 ET
  assert.equal(findPreviousPeriodClose(closes, 'stock', 'weekly', wed), 118); // Fri Dec 18
});

test('stock on Saturday (last trade Friday 4 PM) still compares with the Friday before', () => {
  const fridayClose = Date.parse('2026-12-18T21:00:00Z'); // 16:00 ET, the quote's market time on Saturday
  assert.equal(findPreviousPeriodClose(closes, 'stock', 'weekly', fridayClose), 111); // Fri Dec 11
});

test('gold after the Sunday 6 PM ET reopen belongs to the new week', () => {
  const sundayEvening = Date.parse('2026-12-20T23:30:00Z'); // 18:30 ET Sunday
  assert.equal(tradingDate(sundayEvening, 'commodity'), '2026-12-21');
  assert.equal(findPreviousPeriodClose(closes, 'commodity', 'weekly', sundayEvening), 118); // Fri Dec 18
});

test('crypto uses UTC days: Sunday 23:00 UTC is still the old week', () => {
  const sundayLate = Date.parse('2026-12-20T23:00:00Z');
  assert.equal(findPreviousPeriodClose(closes, 'crypto', 'weekly', sundayLate), 111);
});

test('monthly compares with the last close of the previous month, across a year boundary', () => {
  assert.equal(findPreviousPeriodClose(closes, 'stock', 'monthly', Date.parse('2026-12-21T15:00:00Z')), 130);
  const jan = toPeriodCloses([{ date: '2026-12-31', close: 5 }, { date: '2027-01-04', close: 6 }]);
  assert.equal(findPreviousPeriodClose(jan, 'stock', 'monthly', Date.parse('2027-01-04T15:00:00Z')), 5);
});

test('missing previous period returns null instead of an older close', () => {
  const gap = { weekly: [{ period: '2026-12-07', close: 1 }], monthly: [] };
  assert.equal(findPreviousPeriodClose(gap, 'crypto', 'weekly', Date.parse('2026-12-22T12:00:00Z')), null);
});

test('a period whose last close is not published yet is left out', () => {
  const { weekly } = toPeriodCloses([{ date: '2026-12-17', close: 1 }, { date: '2026-12-18', close: null }]);
  assert.deepEqual(weekly, []);
});

test('last close: change is vs the session before, and a live price after the session is ignored', () => {
  const bars = [{ date: '2026-12-18', close: 100 }, { date: '2026-12-21', close: 110 }, { date: '2026-12-22', close: 500 }];
  const last = pickLastClose(bars, '2026-12-21');
  assert.equal(last?.close, 110);
  assert.equal(last?.changePct?.toFixed(2), '10.00');
});

test('last close: an unpublished close comes from the live quote', () => {
  const bars = [{ date: '2026-12-18', close: 100 }, { date: '2026-12-21', close: null }, { date: '2026-12-22', close: 120 }];
  const expected = { date: '2026-12-21', close: 90, changePct: -10 };
  // Gold in the evening: the quote belongs to the next session and has the close as its previous close.
  const gold = fillUnpublishedCloses(bars, { tradingDate: '2026-12-22', prevClose: 90, closePrice: null });
  assert.deepEqual(pickLastClose(gold, '2026-12-21'), expected);
  // Stocks in the evening: the quote's price is the close of the session that just ended.
  const stock = fillUnpublishedCloses(bars.slice(0, 2), { tradingDate: '2026-12-21', prevClose: 100, closePrice: 90 });
  assert.deepEqual(pickLastClose(stock, '2026-12-21'), expected);
  // While the session is still open, or without a quote, it stays on the older session with the older date.
  const open = fillUnpublishedCloses(bars.slice(0, 2), { tradingDate: '2026-12-21', prevClose: 100, closePrice: null });
  assert.equal(pickLastClose(open, '2026-12-21')?.date, '2026-12-18');
  assert.equal(pickLastClose(bars, '2026-12-21')?.date, '2026-12-18');
});
