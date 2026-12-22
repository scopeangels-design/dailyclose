// Run with `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fetchCoinbase } from './coinbase.ts';

function mockStatuses(t: { mock: { method: typeof import('node:test').mock.method } }, statuses: number[]) {
  let calls = 0;
  t.mock.method(globalThis, 'fetch', async () => new Response('{"ok":true}', { status: statuses[calls++] }));
  return () => calls;
}

test('a rate-limited Coinbase request is retried', async (t) => {
  const calls = mockStatuses(t, [429, 429, 200]);
  assert.deepEqual(await fetchCoinbase('/x', 'Coinbase', 1000, 1), { ok: true });
  assert.equal(calls(), 3);
});

test('retries stop after four attempts, and other errors fail at once', async (t) => {
  const limited = mockStatuses(t, [429, 429, 429, 429, 200]);
  await assert.rejects(fetchCoinbase('/x', 'Coinbase', 1000, 1), /HTTP 429/);
  assert.equal(limited(), 4);
  t.mock.restoreAll();
  const broken = mockStatuses(t, [500, 200]);
  await assert.rejects(fetchCoinbase('/x', 'Coinbase', 1000, 1), /HTTP 500/);
  assert.equal(broken(), 1);
});
