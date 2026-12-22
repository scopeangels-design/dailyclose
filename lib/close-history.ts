import { unstable_cache } from 'next/cache';
import type { AssetMapEntry } from './asset-map';
import { getCloseDay, previousDay } from './close-day';
import { getQuote } from './data';
import {
  fillUnpublishedCloses,
  periodKey,
  pickLastClose,
  toPeriodCloses,
  tradingDate,
  type DailyBar,
  type LastClose,
  type PeriodCloses,
} from './period-close';
import { getLastFinishedSession, getMarketSession } from './timer';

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

// closeDay is the UTC day whose candle is still open; history ends with the candle before it.
async function loadCloseHistory(product: string, closeDay: string): Promise<CloseHistory> {
  const todayStart = Date.parse(closeDay) / 1000;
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
  if (points.length < 2 || !closes.has(todayStart - DAY)) {
    throw new Error(`Coinbase history for ${product} is missing the ${previousDay(closeDay)} candle`);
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

async function loadYearlyCloses(product: string, firstYear: number, lastYear: number): Promise<CloseRow[]> {
  const points: [number, number][] = [];

  // Sequential on purpose: one tiny request per year, cached for a day, well under Coinbase's rate limit.
  for (let year = firstYear - 1; year <= lastYear; year++) {
    const dec31 = Date.UTC(year, 11, 31) / 1000;
    const [candle] = await fetchDailyCandles(product, dec31, dec31);
    if (candle) points.push([candle[0], candle[4]]);
  }
  return toRows(points, points.length);
}

// Cached per close day: completed closes only change once a day, and the first request after a close loads it.
function cachedCloseHistory(symbol: string, closeDay: string): Promise<CloseHistory> {
  return unstable_cache(() => loadCloseHistory(symbol, closeDay), ['close-history-v2', symbol, closeDay], {
    revalidate: 3600,
    tags: ['close-history', symbol],
  })();
}

/** Recent completed daily, weekly and monthly UTC closes for a crypto symbol (e.g. 'BTC-USD'). */
export async function getCloseHistory(symbol: string): Promise<CloseHistory | null> {
  const closeDay = getCloseDay();
  try {
    return await cachedCloseHistory(symbol, closeDay);
  } catch (error) {
    console.error(`Close history for ${symbol} failed:`, error instanceof Error ? error.message : error);
    return cachedCloseHistory(symbol, previousDay(closeDay)).catch(() => null);
  }
}

/** Year-end (Dec 31 UTC candle) closes from firstYear through last year, newest first. */
export async function getYearlyCloses(symbol: string, firstYear: number): Promise<CloseRow[] | null> {
  // Part of the cache key, so the new yearly close appears right after January 1, 00:00 UTC.
  const lastYear = Number(getCloseDay().slice(0, 4)) - 1;
  try {
    return await unstable_cache(
      () => loadYearlyCloses(symbol, firstYear, lastYear),
      ['yearly-closes-v2', symbol, String(firstYear), String(lastYear)],
      { revalidate: 86_400, tags: ['close-history', symbol] }
    )();
  } catch (error) {
    console.error(`Yearly closes for ${symbol} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

type NonCryptoType = Exclude<AssetMapEntry['type'], 'crypto'>;

// Yahoo daily bars by trading day, oldest first. About 3 months, which always includes the previous week and
// the previous month. The last bar can be a live price stamped with the current time; tradingDate() puts a
// futures price after 18:00 ET in the next session, so it can't overwrite the close of the day that just ended.
async function loadYahooDailyBars(symbol: string, assetType: NonCryptoType): Promise<DailyBar[]> {
  const res = await fetch(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=3mo&interval=1d`,
    { cache: 'no-store', signal: AbortSignal.timeout(8000), headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' } }
  );
  if (!res.ok) {
    throw new Error(`Yahoo daily bars ${symbol} HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    chart?: { result?: { timestamp?: number[]; indicators?: { quote?: { close?: (number | null)[] }[] } }[] };
  };
  const result = data.chart?.result?.[0];
  const closes = result?.indicators?.quote?.[0]?.close ?? [];

  const byDate = new Map<string, number | null>();
  (result?.timestamp ?? []).forEach((time, i) => {
    const date = tradingDate(time * 1000, assetType);
    // Skips weekend and holiday placeholder rows.
    if (!getMarketSession(assetType, date)) return;
    const close = closes[i];
    byDate.set(date, typeof close === 'number' && close > 0 ? close : byDate.get(date) ?? null);
  });
  const bars = [...byDate].map(([date, close]) => ({ date, close })).sort((a, b) => a.date.localeCompare(b.date));
  if (bars.filter((bar) => bar.close !== null).length < 2) {
    throw new Error(`Yahoo returned no daily bars for ${symbol}`);
  }
  return bars;
}

// Cached per finished session, so a bar fetched while its session was still open is never used as its close.
function cachedDailyBars(symbol: string, assetType: NonCryptoType, session: string): Promise<DailyBar[]> {
  return unstable_cache(() => loadYahooDailyBars(symbol, assetType), ['daily-bars-v1', symbol, session], {
    revalidate: 3 * 3600,
    tags: ['close-history', symbol],
  })();
}

// Daily bars with closes the feed hasn't published yet filled in from the live quote.
async function getDailyBars(symbol: string, assetType: NonCryptoType, session: string): Promise<DailyBar[]> {
  const [bars, quote] = await Promise.all([cachedDailyBars(symbol, assetType, session), getQuote(symbol, false)]);
  if (!quote) return bars;
  const date = tradingDate(quote.marketTime, assetType);
  const closeTime = getMarketSession(assetType, date)?.close.getTime();
  return fillUnpublishedCloses(bars, {
    tradingDate: date,
    prevClose: quote.prevClose,
    closePrice: closeTime !== undefined && quote.asOf >= closeTime ? quote.price : null,
  });
}

/**
 * Newest weekly and monthly closes for the Weekly/Monthly toggles. Crypto uses the Coinbase UTC candle history
 * (shared cache with the asset pages); everything else uses Yahoo daily bars.
 */
export async function getPeriodCloses(asset: AssetMapEntry): Promise<PeriodCloses | null> {
  if (asset.type === 'crypto') {
    const history = await getCloseHistory(asset.symbol);
    if (!history) return null;
    // History rows are dated by the period's last day, newest first.
    const toPeriods = (rows: CloseRow[], timeframe: 'weekly' | 'monthly') =>
      rows.slice(0, 3).map((row) => ({ period: periodKey(row.date, timeframe), close: row.close }));
    return { weekly: toPeriods(history.weekly, 'weekly'), monthly: toPeriods(history.monthly, 'monthly') };
  }

  try {
    const { weekly, monthly } = toPeriodCloses(
      await getDailyBars(asset.symbol, asset.type, getLastFinishedSession(asset.type))
    );
    return { weekly: weekly.slice(-3), monthly: monthly.slice(-3) };
  } catch (error) {
    console.error(`Period closes for ${asset.symbol} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}

/** The asset's newest completed daily close on or before a day, with its own date and change. */
export async function getLastClose(asset: AssetMapEntry, onOrBefore?: string): Promise<LastClose | null> {
  if (asset.type === 'crypto') {
    const rows = (await getCloseHistory(asset.symbol))?.daily ?? [];
    return rows.find((row) => !onOrBefore || row.date <= onOrBefore) ?? null;
  }

  const session = getLastFinishedSession(asset.type);
  try {
    const bars = await getDailyBars(asset.symbol, asset.type, session);
    return pickLastClose(bars, onOrBefore && onOrBefore < session ? onOrBefore : session);
  } catch (error) {
    console.error(`Last close for ${asset.symbol} failed:`, error instanceof Error ? error.message : error);
    return null;
  }
}
