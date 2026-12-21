// Weekly and monthly reference closes. Safe to import in client components (no server-only imports).
import { formatInTimeZone } from 'date-fns-tz';

export type PeriodTimeframe = 'weekly' | 'monthly';
type AssetType = 'crypto' | 'stock' | 'forex' | 'commodity';

export interface PeriodClose {
  // Weekly: the Monday that starts the week, 'yyyy-MM-dd'. Monthly: 'yyyy-MM'.
  period: string;
  close: number;
}

export interface PeriodCloses {
  weekly: PeriodClose[];
  monthly: PeriodClose[];
}

const ET = 'America/New_York';
const DAY_MS = 86_400_000;
// Futures (gold, silver, crude, DXY) reopen at 18:00 ET for the next trading day, so a price after
// 18:00 ET belongs to the next day's session.
const FUTURES_SESSION_SHIFT_MS = 6 * 3_600_000;

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d) + days * DAY_MS).toISOString().slice(0, 10);
}

/** Trading day ('yyyy-MM-dd') that a price at `time` (epoch ms) belongs to. */
export function tradingDate(time: number, assetType: AssetType): string {
  if (assetType === 'crypto') return new Date(time).toISOString().slice(0, 10);
  if (assetType === 'stock') return formatInTimeZone(time, ET, 'yyyy-MM-dd');
  return formatInTimeZone(time + FUTURES_SESSION_SHIFT_MS, ET, 'yyyy-MM-dd');
}

/** Week (its Monday) or month that a trading day falls in. */
export function periodKey(dateKey: string, timeframe: PeriodTimeframe): string {
  if (timeframe === 'monthly') return dateKey.slice(0, 7);
  const weekday = new Date(`${dateKey}T12:00:00Z`).getUTCDay();
  return addDays(dateKey, -((weekday + 6) % 7));
}

export function previousPeriodKey(key: string, timeframe: PeriodTimeframe): string {
  if (timeframe === 'weekly') return addDays(key, -7);
  const [y, m] = key.split('-').map(Number);
  return new Date(Date.UTC(y, m - 2, 1)).toISOString().slice(0, 7);
}

/** Groups ascending daily closes into weekly and monthly closes (each period's last daily close). */
export function toPeriodCloses(daily: { date: string; close: number }[]): PeriodCloses {
  const group = (timeframe: PeriodTimeframe) => {
    const byPeriod = new Map<string, number>();
    for (const { date, close } of daily) byPeriod.set(periodKey(date, timeframe), close);
    return [...byPeriod].map(([period, close]) => ({ period, close }));
  };
  return { weekly: group('weekly'), monthly: group('monthly') };
}

/**
 * Close of the period before the one a price at `time` belongs to: last week's close or last month's close.
 * Null when that period is missing (e.g. the history hasn't refreshed since the period ended), so callers
 * never fall back to a different reference without saying so.
 */
export function findPreviousPeriodClose(
  closes: PeriodCloses,
  assetType: AssetType,
  timeframe: PeriodTimeframe,
  time: number
): number | null {
  const target = previousPeriodKey(periodKey(tradingDate(time, assetType), timeframe), timeframe);
  return closes[timeframe].find((row) => row.period === target)?.close ?? null;
}
