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

export interface DailyBar {
  date: string;
  // Null while the data feed hasn't published the session's close yet
  close: number | null;
}

/**
 * Groups ascending daily closes into weekly and monthly closes (each period's last daily close). A period
 * whose last close isn't published yet is left out, so an earlier day never stands in for it.
 */
export function toPeriodCloses(daily: DailyBar[]): PeriodCloses {
  const group = (timeframe: PeriodTimeframe) => {
    const byPeriod = new Map<string, number | null>();
    for (const { date, close } of daily) byPeriod.set(periodKey(date, timeframe), close);
    return [...byPeriod].flatMap(([period, close]) => (close === null ? [] : [{ period, close }]));
  };
  return { weekly: group('weekly'), monthly: group('monthly') };
}

export interface LastClose {
  date: string;
  close: number;
  // Percent change vs the session before it
  changePct: number | null;
}

export interface BarQuote {
  tradingDate: string;
  prevClose: number | null;
  // The quote's price once its session has ended (it is then the official close), otherwise null
  closePrice: number | null;
}

/**
 * The feed blanks out a session's close for hours after it ends. The live quote still has it: as its price
 * until the next session starts, then as its previous close.
 */
export function fillUnpublishedCloses(bars: DailyBar[], quote: BarQuote | null): DailyBar[] {
  if (!quote) return bars;
  const beforeQuote = bars.filter((bar) => bar.date < quote.tradingDate).at(-1)?.date;
  return bars.map((bar) => {
    if (bar.close !== null) return bar;
    if (bar.date === quote.tradingDate) return { ...bar, close: quote.closePrice };
    return bar.date === beforeQuote ? { ...bar, close: quote.prevClose } : bar;
  });
}

/** Newest completed close on or before `maxDate`, with its change vs the session before. */
export function pickLastClose(bars: DailyBar[], maxDate: string): LastClose | null {
  const closes = bars.filter((bar) => bar.date <= maxDate);
  const i = closes.findLastIndex((bar) => bar.close !== null);
  if (i === -1) return null;
  const close = closes[i].close!;
  const prev = closes[i - 1]?.close;
  return { date: closes[i].date, close, changePct: prev ? ((close - prev) / prev) * 100 : null };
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
