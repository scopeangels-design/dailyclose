// Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cacheUntilClose, getCloseDay, msUntilNextCloseDay, previousDay } from './close-day.ts';

const at = (iso: string) => Date.parse(iso);

test('the close day switches one minute after 00:00 UTC', () => {
  assert.equal(getCloseDay(at('2026-12-22T00:00:59Z')), '2026-12-21');
  assert.equal(getCloseDay(at('2026-12-22T00:01:00Z')), '2026-12-22');
  assert.equal(previousDay('2027-01-01'), '2026-12-31');
  assert.equal(msUntilNextCloseDay(at('2026-12-21T23:59:00Z')), 120_000);
});

test('cached responses never outlive the daily close', () => {
  assert.equal(cacheUntilClose(300, 600, at('2026-12-21T12:00:00Z')), 'public, s-maxage=300, stale-while-revalidate=600');
  assert.equal(cacheUntilClose(300, 600, at('2026-12-21T23:54:00Z')), 'public, s-maxage=300, stale-while-revalidate=120');
  assert.equal(cacheUntilClose(300, 600, at('2026-12-22T00:00:30Z')), 'public, s-maxage=30, stale-while-revalidate=0');
});
