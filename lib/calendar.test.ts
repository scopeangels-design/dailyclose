// Run with `npm test` (Node's built-in test runner; Node 22.6+ strips the TypeScript types).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildWeeklyCloseIcs, googleCalendarUrl } from './calendar.ts';

const firstClose = new Date('2026-12-28T00:00:00Z');
const ics = buildWeeklyCloseIcs(firstClose, new Date('2026-12-21T18:00:00Z'));

test('weekly event at 00:00 UTC Monday with a 15-minute reminder', () => {
  assert.match(ics, /\r\nDTSTART:20261228T000000Z\r\n/);
  assert.match(ics, /\r\nDTEND:20261228T001500Z\r\n/);
  assert.match(ics, /\r\nRRULE:FREQ=WEEKLY\r\n/);
  assert.match(ics, /\r\nTRIGGER:-PT15M\r\n/);
  assert.ok(ics.startsWith('BEGIN:VCALENDAR\r\n') && ics.endsWith('END:VCALENDAR\r\n'));
});

test('lines are CRLF, at most 75 characters, and unfold back to the full text', () => {
  for (const line of ics.split('\r\n')) assert.ok(line.length <= 75, line);
  const unfolded = ics.replace(/\r\n /g, '');
  assert.match(unfolded, /DESCRIPTION:The Bitcoin and crypto weekly candle closes at 00:00 UTC Monday\. Countdown\\, last week's close and this week so far: https:\/\/dailyclose\.com\/weekly-close\r\n/);
});

test('Google Calendar link carries the UTC time and weekly recurrence', () => {
  const url = new URL(googleCalendarUrl(firstClose));
  assert.equal(url.searchParams.get('dates'), '20261228T000000Z/20261228T001500Z');
  assert.equal(url.searchParams.get('recur'), 'RRULE:FREQ=WEEKLY');
  assert.equal(url.searchParams.get('ctz'), 'UTC');
});
