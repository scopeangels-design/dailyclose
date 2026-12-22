import { formatInTimeZone, fromZonedTime } from 'date-fns-tz';

export type AssetType = 'crypto' | 'stock' | 'forex' | 'commodity';
export type Timeframe = 'daily' | 'weekly' | 'monthly';
export type CryptoCloseKind = 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly';

export interface Countdown {
  target: Date;
  label: string;
  timeZone: 'UTC' | 'America/New_York';
}

const ET = 'America/New_York';
const DAY_MS = 86_400_000;

// NYSE full-day closures and 1:00 PM ET early closes.
// Source: NYSE holiday calendar. Extend this list every year (re-check 2028 once NYSE publishes it).
// 2028: New Year's Day falls on a Saturday and is not observed (NYSE doesn't close on a year-end Friday).
const NYSE_HOLIDAYS = new Set([
  '2026-01-01', '2026-01-19', '2026-02-16', '2026-04-03', '2026-05-25', '2026-06-19',
  '2026-07-03', '2026-09-07', '2026-11-26', '2026-12-25',
  '2027-01-01', '2027-01-18', '2027-02-15', '2027-03-26', '2027-05-31', '2027-06-18',
  '2027-07-05', '2027-09-06', '2027-11-25', '2027-12-24',
  '2028-01-17', '2028-02-21', '2028-04-14', '2028-05-29', '2028-06-19', '2028-07-04',
  '2028-09-04', '2028-11-23', '2028-12-25',
]);
const NYSE_EARLY_CLOSES = new Set(['2026-11-27', '2026-12-24', '2027-11-26', '2028-07-03', '2028-11-24']);

// Date keys are 'yyyy-MM-dd' strings for a calendar day in a given zone.
function dateKey(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, 'yyyy-MM-dd');
}

function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

// 0 = Sunday ... 6 = Saturday
function weekday(key: string): number {
  return new Date(`${key}T12:00:00Z`).getUTCDay();
}

function atEt(key: string, time: string): Date {
  return fromZonedTime(`${key}T${time}:00`, ET);
}

function lastDayOfMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// NYSE regular session (stocks, SPY, VIX, Treasury yield)
// ---------------------------------------------------------------------------

export function getNyseSession(key: string): { open: Date; close: Date; earlyClose: boolean } | null {
  const day = weekday(key);
  if (day === 0 || day === 6 || NYSE_HOLIDAYS.has(key)) return null;
  const earlyClose = NYSE_EARLY_CLOSES.has(key);
  return { open: atEt(key, '09:30'), close: atEt(key, earlyClose ? '13:00' : '16:00'), earlyClose };
}

function nextNyseSession(fromKey: string) {
  for (let key = fromKey, i = 0; i < 14; key = addDays(key, 1), i++) {
    const session = getNyseSession(key);
    if (session) return session;
  }
  throw new Error(`No NYSE session found after ${fromKey}`);
}

// Last close in the key range [startKey, endKey] that is still ahead of now.
function lastCloseInRange(
  getSession: (key: string) => { close: Date } | null,
  startKey: string,
  endKey: string,
  now: Date
): Date | null {
  for (let key = endKey; key >= startKey; key = addDays(key, -1)) {
    const session = getSession(key);
    if (session) return session.close > now ? session.close : null;
  }
  return null;
}

// This week's last close, or next week's once it has passed.
function weeklyClose(getSession: (key: string) => { close: Date } | null, today: string, now: Date): Date {
  const monday = addDays(today, -((weekday(today) + 6) % 7));
  return (
    lastCloseInRange(getSession, monday, addDays(monday, 4), now) ??
    lastCloseInRange(getSession, addDays(monday, 7), addDays(monday, 11), now)
  )!;
}

// This month's last close, or next month's once it has passed.
function monthlyClose(getSession: (key: string) => { close: Date } | null, today: string, now: Date): Date {
  const nextMonthStart = addDays(lastDayOfMonth(today), 1);
  return (
    lastCloseInRange(getSession, `${today.slice(0, 8)}01`, lastDayOfMonth(today), now) ??
    lastCloseInRange(getSession, nextMonthStart, lastDayOfMonth(nextMonthStart), now)
  )!;
}

function nyseCountdown(timeframe: Timeframe, now: Date): Countdown {
  const today = dateKey(now, ET);

  if (timeframe === 'daily') {
    const session = getNyseSession(today);
    if (session && now < session.open) {
      return { target: session.open, label: 'Time until NYSE Open', timeZone: ET };
    }
    if (session && now < session.close) {
      const label = session.earlyClose ? 'Time until NYSE Close (early close)' : 'Time until NYSE Close';
      return { target: session.close, label, timeZone: ET };
    }
    return { target: nextNyseSession(addDays(today, 1)).open, label: 'Time until NYSE Open', timeZone: ET };
  }

  if (timeframe === 'weekly') {
    return { target: weeklyClose(getNyseSession, today, now), label: 'Time until Weekly Close', timeZone: ET };
  }
  return { target: monthlyClose(getNyseSession, today, now), label: 'Time until Monthly Close', timeZone: ET };
}

// ---------------------------------------------------------------------------
// Futures-style session (gold, silver, crude oil, Dollar Index)
// Trades Sunday 18:00 ET to Friday 17:00 ET, with a daily 17:00-18:00 ET break.
// ---------------------------------------------------------------------------

// Days with no session. Sources: CME Globex holiday hours (gold, silver, crude) and the ICE Futures U.S.
// calendar (Dollar Index). Extend every year; 2028 follows the usual pattern and needs a re-check.
const FUTURES_HOLIDAYS = new Set([
  '2026-12-25', '2027-01-01', '2027-03-26', '2027-12-24', '2028-04-14', '2028-12-25',
]);
// Early final closes, ET. Holiday Mondays and Thanksgiving Day only pause trading mid-session, so they aren't listed.
const FUTURES_EARLY_CLOSES: Record<string, string> = {
  '2026-12-24': '13:45',
  '2027-06-18': '13:00',
  '2027-11-26': '14:45',
};

/** Futures session for a trading day. It opens at 18:00 ET the evening before. */
export function getFuturesSession(key: string): { open: Date; close: Date; earlyClose: boolean } | null {
  const day = weekday(key);
  if (day === 0 || day === 6 || FUTURES_HOLIDAYS.has(key)) return null;
  const early = FUTURES_EARLY_CLOSES[key];
  return { open: atEt(addDays(key, -1), '18:00'), close: atEt(key, early ?? '17:00'), earlyClose: early !== undefined };
}

function futuresCountdown(timeframe: Timeframe, now: Date): Countdown {
  const today = dateKey(now, ET);

  if (timeframe === 'weekly') {
    return { target: weeklyClose(getFuturesSession, today, now), label: 'Time until Weekly Close', timeZone: ET };
  }
  if (timeframe === 'monthly') {
    return { target: monthlyClose(getFuturesSession, today, now), label: 'Time until Monthly Close', timeZone: ET };
  }

  for (let key = today, i = 0; i < 14; key = addDays(key, 1), i++) {
    const session = getFuturesSession(key);
    if (!session || session.close <= now) continue;
    if (now < session.open) return { target: session.open, label: 'Time until Market Reopens', timeZone: ET };
    const label = session.earlyClose ? 'Time until Daily Close (early close)' : 'Time until Daily Close (5 PM ET)';
    return { target: session.close, label, timeZone: ET };
  }
  throw new Error(`No futures session found after ${today}`);
}

// ---------------------------------------------------------------------------
// Session status for non-crypto assets
// ---------------------------------------------------------------------------

export function getMarketSession(assetType: Exclude<AssetType, 'crypto'>, key: string) {
  return assetType === 'stock' ? getNyseSession(key) : getFuturesSession(key);
}

/** Whether the asset's current session is still running (crypto always is). */
export function isMarketOpen(assetType: AssetType, now: Date = new Date()): boolean {
  if (assetType === 'crypto') return true;
  const today = dateKey(now, ET);
  // Futures sessions start the evening before their trading day.
  return [today, addDays(today, 1)].some((key) => {
    const session = getMarketSession(assetType, key);
    return session !== null && now >= session.open && now < session.close;
  });
}

// Time for the data feed to publish the official close after a session ends.
const CLOSE_PUBLISH_MS = 20 * 60_000;

/** Trading day of the most recent session whose close should be published by now. */
export function getLastFinishedSession(assetType: Exclude<AssetType, 'crypto'>, now: Date = new Date()): string {
  for (let key = dateKey(now, ET), i = 0; i < 14; key = addDays(key, -1), i++) {
    const session = getMarketSession(assetType, key);
    if (session && session.close.getTime() + CLOSE_PUBLISH_MS <= now.getTime()) return key;
  }
  throw new Error('No finished session in the last 14 days');
}

// ---------------------------------------------------------------------------
// Crypto (UTC candle boundaries)
// ---------------------------------------------------------------------------

/**
 * Next crypto close boundary. Candles close at 00:00 UTC: daily every day, weekly on
 * Monday (end of Sunday), monthly on the 1st, quarterly on Jan/Apr/Jul/Oct 1st, yearly on Jan 1st.
 */
export function getNextCryptoClose(kind: CryptoCloseKind, now: Date = new Date()): Date {
  const y = now.getUTCFullYear();
  const m = now.getUTCMonth();
  const d = now.getUTCDate();

  switch (kind) {
    case 'daily':
      return new Date(Date.UTC(y, m, d + 1));
    case 'weekly':
      return new Date(Date.UTC(y, m, d + ((8 - now.getUTCDay()) % 7 || 7)));
    case 'monthly':
      return new Date(Date.UTC(y, m + 1, 1));
    case 'quarterly':
      return new Date(Date.UTC(y, Math.floor(m / 3) * 3 + 3, 1));
    case 'yearly':
      return new Date(Date.UTC(y + 1, 0, 1));
  }
}

function cryptoCountdown(timeframe: Timeframe, now: Date): Countdown {
  const labels: Record<Timeframe, string> = {
    daily: 'Time until Daily Close (00:00 UTC)',
    weekly: 'Time until Weekly Close',
    monthly: 'Time until Monthly Close',
  };
  return { target: getNextCryptoClose(timeframe, now), label: labels[timeframe], timeZone: 'UTC' };
}

// ---------------------------------------------------------------------------

export function getCountdown(assetType: AssetType, timeframe: Timeframe = 'daily', now: Date = new Date()): Countdown {
  if (assetType === 'crypto') return cryptoCountdown(timeframe, now);
  if (assetType === 'stock') return nyseCountdown(timeframe, now);
  return futuresCountdown(timeframe, now);
}

/** Short wall-clock time in a zone for titles and copy, e.g. '8 PM' or '8:30 PM'. */
export function formatZoneTime(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, 'h:mm a').replace(':00', '');
}

/** Weekday name of a moment in a zone, e.g. 'Sunday'. */
export function formatZoneWeekday(date: Date, timeZone: string): string {
  return formatInTimeZone(date, timeZone, 'EEEE');
}

/**
 * The next crypto close of a kind in US wall-clock terms, for titles and copy. Always derived from the
 * next close's own date, so it switches between e.g. 8 PM (EDT) and 7 PM (EST) with daylight saving time.
 */
export function getCryptoCloseLocalTimes(kind: CryptoCloseKind, now: Date = new Date()) {
  const target = getNextCryptoClose(kind, now);
  return {
    target,
    etDay: formatZoneWeekday(target, ET),
    et: formatZoneTime(target, ET),
    pt: formatZoneTime(target, 'America/Los_Angeles'),
  };
}

/**
 * Format target time as a short string like 'Fri 16:00 ET' or 'Mon 00:00 UTC'.
 * With showDate, uses month and day instead (e.g. 'Oct 1, 00:00 UTC').
 */
export function formatTargetTime(date: Date, timezone: string, showDate: boolean = false): string {
  const tzAbbr = timezone === ET ? 'ET' : timezone;
  return `${formatInTimeZone(date, timezone, showDate ? 'MMM d, HH:mm' : 'EEE HH:mm')} ${tzAbbr}`;
}
