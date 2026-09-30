import { unstable_cache } from 'next/cache';

export interface CloseRow {
  // UTC candle day, 'yyyy-MM-dd'. For weekly/monthly/yearly rows this is the last day of the period.
  date: string;
  close: number;
  // Percent change vs the previous row's close
  changePct: number | null;
}

export interface CloseHistory {
  daily: CloseRow[];
  weekly: CloseRow[];
  monthly: CloseRow[];
}

const DAY = 86_400;
const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';

// Coinbase Exchange daily candles: [time, low, high, open, close, volume], UTC days, max 300 per request.
async function fetchDailyCandles(product: string, startSec: number, endSec: number): Promise<number[][]> {
  const start = new Date(startSec * 1000).toISOString();
  const end = new Date(endSec * 1000).toISOString();
  const res = await fetch(
    `https://api.exchange.coinbase.com/products/${product}/candles?granularity=86400&start=${start}&end=${end}`,
    { cache: 'no-store', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': USER_AGENT } }
  );
  if (!res.ok) {
    throw new Error(`Coinbase candles ${product} HTTP ${res.status}`);
  }
  return res.json();
}

function toIsoDay(sec: number): string {
  return new Date(sec * 1000).toISOString().slice(0, 10);
}

// Takes ascending [time, close] pairs, returns the newest `count` rows (newest first) with change vs prior row.
function toRows(points: [number, number][], count: number): CloseRow[] {
  return points
    .map(([time, close], i) => {
      const prev = points[i - 1]?.[1];
      return { date: toIsoDay(time), close, changePct: prev ? ((close - prev) / prev) * 100 : null };
    })
    .slice(1)
    .slice(-count)
    .reverse();
}

async function loadCloseHistory(product: string): Promise<CloseHistory> {
  const todayStart = Math.floor(Date.now() / 1000 / DAY) * DAY;
  // Completed UTC days only, ~20 months back in two requests.
  const [recent, older] = await Promise.all([
    fetchDailyCandles(product, todayStart - 299 * DAY, todayStart - DAY),
    fetchDailyCandles(product, todayStart - 599 * DAY, todayStart - 300 * DAY),
  ]);

  const closes = new Map<number, number>();
  for (const candle of [...older, ...recent]) {
    closes.set(candle[0], candle[4]);
  }
  const points = [...closes.entries()].sort((a, b) => a[0] - b[0]);
  if (points.length < 2) {
    throw new Error(`Coinbase returned no candle history for ${product}`);
  }

  // Weekly candles close at Monday 00:00 UTC, so the weekly close is the Sunday candle's close.
  const sundays = points.filter(([time]) => new Date(time * 1000).getUTCDay() === 0);
  // Monthly close is the close of the month's last daily candle.
  const monthEnds = points.filter(([time]) => new Date((time + DAY) * 1000).getUTCDate() === 1);

  return {
    daily: toRows(points, 30),
    weekly: toRows(sundays, 12),
    monthly: toRows(monthEnds, 12),
  };
}

async function loadYearlyCloses(product: string, firstYear: number): Promise<CloseRow[]> {
  const lastYear = new Date().getUTCFullYear() - 1;
  const points: [number, number][] = [];

  // Sequential on purpose: one tiny request per year, cached for a day, well under Coinbase's rate limit.
  for (let year = firstYear - 1; year <= lastYear; year++) {
    const dec31 = Date.UTC(year, 11, 31) / 1000;
    const [candle] = await fetchDailyCandles(product, dec31, dec31);
    if (candle) points.push([candle[0], candle[4]]);
  }
  return toRows(points, points.length);
}

/** Recent completed daily, weekly and monthly UTC closes for a crypto symbol (e.g. 'BTC-USD'). */
export async function getCloseHistory(symbol: string): Promise<CloseHistory | null> {
  try {
    return await unstable_cache(() => loadCloseHistory(symbol), ['close-history-v1', symbol], {
      revalidate: 900,
      tags: ['close-history', symbol],
    })();
  } catch (error) {
    console.error(`Close history for ${symbol} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

/** Year-end (Dec 31 UTC candle) closes from firstYear through last year, newest first. */
export async function getYearlyCloses(symbol: string, firstYear: number): Promise<CloseRow[] | null> {
  try {
    return await unstable_cache(() => loadYearlyCloses(symbol, firstYear), ['yearly-closes-v1', symbol, String(firstYear)], {
      revalidate: 86_400,
      tags: ['close-history', symbol],
    })();
  } catch (error) {
    console.error(`Yearly closes for ${symbol} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}
