// Run with `npm test` (Node's built-in test runner; Node 22.6+ strips the TypeScript types).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getCountdown, getCryptoCloseLocalTimes } from './timer.ts';

const et = (d: Date) =>
  d.toLocaleString('en-US', { timeZone: 'America/New_York', weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

// US daylight saving time ends 2:00 AM ET on Sun Nov 1, 2026 (06:00 UTC).
test('daily crypto close after DST ends (Nov 2, 2026) is 7 PM ET / 4 PM PT', () => {
  const { et: etTime, pt } = getCryptoCloseLocalTimes('daily', new Date('2026-11-02T15:00:00Z'));
  assert.equal(etTime, '7 PM');
  assert.equal(pt, '4 PM');
});

test('monthly crypto close after DST ends (next close Nov 30 ET) is 7 PM ET / 4 PM PT', () => {
  const { target, et: etTime, pt } = getCryptoCloseLocalTimes('monthly', new Date('2026-11-02T15:00:00Z'));
  assert.equal(target.toISOString(), '2026-12-01T00:00:00.000Z');
  assert.equal(etTime, '7 PM');
  assert.equal(pt, '4 PM');
});

test('monthly crypto close on Oct 31 before 00:00 UTC is still 8 PM ET / 5 PM PT', () => {
  const { target, et: etTime, pt } = getCryptoCloseLocalTimes('monthly', new Date('2026-10-31T20:00:00Z'));
  assert.equal(target.toISOString(), '2026-11-01T00:00:00.000Z');
  assert.equal(etTime, '8 PM');
  assert.equal(pt, '5 PM');
});

test('weekly crypto close before and after the DST switch', () => {
  assert.equal(getCryptoCloseLocalTimes('weekly', new Date('2026-10-29T12:00:00Z')).et, '7 PM'); // Sun Nov 1 close, already EST
  assert.equal(getCryptoCloseLocalTimes('weekly', new Date('2026-10-20T12:00:00Z')).et, '8 PM'); // Sun Oct 25 close, EDT
  assert.equal(getCryptoCloseLocalTimes('weekly', new Date('2026-10-20T12:00:00Z')).etDay, 'Sunday');
});

test('NYSE countdown works in 2028: Thanksgiving closed, Black Friday early close', () => {
  const thanksgiving = getCountdown('stock', 'daily', new Date('2028-11-23T17:00:00Z'));
  assert.equal(thanksgiving.label, 'Time until NYSE Open');
  assert.equal(et(thanksgiving.target), 'Fri, Nov 24, 9:30 AM');

  const blackFriday = getCountdown('stock', 'daily', new Date('2028-11-24T15:00:00Z'));
  assert.equal(blackFriday.label, 'Time until NYSE Close (early close)');
  assert.equal(et(blackFriday.target), 'Fri, Nov 24, 1:00 PM');
});

test('NYSE 2028: Good Friday week closes Thursday; New Year (Sat) not observed on Fri Dec 31, 2027', () => {
  assert.equal(et(getCountdown('stock', 'weekly', new Date('2028-04-11T15:00:00Z')).target), 'Thu, Apr 13, 4:00 PM');
  assert.equal(et(getCountdown('stock', 'daily', new Date('2027-12-31T15:00:00Z')).target), 'Fri, Dec 31, 4:00 PM');
});
