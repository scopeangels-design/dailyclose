import { unstable_cache } from 'next/cache';
import type { QuoteData, QuoteSource } from './types';
import { ASSET_MAP } from './asset-map';
import { getCloseDay, previousDay } from './close-day';
import { fetchCoinbase } from './coinbase';

const SOURCE_TIMEOUT_MS = 5000;
const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';

// marketTime: epoch ms of the price itself (last trade / candle), when the source reports it.
type RawQuote = { price: number; prevClose: number | null; marketTime?: number };

async function fetchJson(url: string, label: string): Promise<unknown> {
  const res = await fetch(url, {
    cache: 'no-store',
    signal: AbortSignal.timeout(SOURCE_TIMEOUT_MS),
    headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
  });
  if (!res.ok) {
    throw new Error(`${label} HTTP ${res.status}`);
  }
  return res.json();
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0;
}

// Price from the Coinbase Exchange ticker (real time). Previous close from the daily candles, which are
// UTC days ([time, low, high, open, close, volume], newest first): the close of the candle before `closeDay`
// is the true 00:00 UTC daily close. The candles endpoint lags the ticker, so it isn't used for the current price.
async function fromCoinbase(symbol: string, closeDay: string): Promise<RawQuote> {
  const [ticker, candles] = await Promise.all([
    fetchCoinbase(`/products/${symbol}/ticker`, `Coinbase ticker ${symbol}`, SOURCE_TIMEOUT_MS) as Promise<{
      price?: string;
      time?: string;
    }>,
    fetchCoinbase(`/products/${symbol}/candles?granularity=86400`, `Coinbase ${symbol}`, SOURCE_TIMEOUT_MS) as Promise<
      number[][]
    >,
  ]);
  const price = Number(ticker.price);
  const yesterdayStart = Date.parse(previousDay(closeDay)) / 1000;
  const yesterday = candles?.find((candle) => candle[0] === yesterdayStart);

  if (!isPositiveNumber(price) || !yesterday) {
    throw new Error(`Coinbase ${symbol} returned no price or no candle for the previous UTC day`);
  }
  const tradeTime = Date.parse(ticker.time ?? '');
  return { price, prevClose: yesterday[4], marketTime: Number.isNaN(tradeTime) ? undefined : tradeTime };
}

async function fromYahoo(symbol: string): Promise<RawQuote> {
  const data = (await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`,
    `Yahoo ${symbol}`
  )) as {
    chart?: { result?: { meta?: { regularMarketPrice?: number; chartPreviousClose?: number; regularMarketTime?: number } }[] };
  };
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta || !isPositiveNumber(meta.regularMarketPrice)) {
    throw new Error(`Yahoo ${symbol} returned no price`);
  }
  // After the session ends, regularMarketPrice is the official regular-session close (not after-hours).
  return {
    price: meta.regularMarketPrice,
    prevClose: meta.chartPreviousClose ?? null,
    marketTime: isPositiveNumber(meta.regularMarketTime) ? meta.regularMarketTime * 1000 : undefined,
  };
}

// Crypto: Coinbase, then Yahoo as backup. Everything else has a single free source (Yahoo); if it fails,
// getQuote keeps serving the last good quote and cards show a delayed-data notice.
async function fetchQuote(symbol: string, isCrypto: boolean, closeDay: string): Promise<QuoteData> {
  const sources: [QuoteSource, (s: string, day: string) => Promise<RawQuote>][] = isCrypto
    ? [['coinbase', fromCoinbase], ['yahoo', fromYahoo]]
    : [['yahoo', fromYahoo]];
  const failures: string[] = [];

  for (const [source, load] of sources) {
    try {
      const { price, prevClose, marketTime } = await load(symbol, closeDay);
      const change24h = isPositiveNumber(prevClose) ? ((price - prevClose) / prevClose) * 100 : null;
      if (failures.length > 0) {
        console.warn(`Quote for ${symbol} served by ${source} after: ${failures.join('; ')}`);
      }
      const asOf = Date.now();
      return {
        price,
        prevClose: isPositiveNumber(prevClose) ? prevClose : null,
        change24h,
        source,
        asOf,
        marketTime: marketTime ?? asOf,
      };
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }

  // Throwing (rather than returning null) makes unstable_cache keep serving the last good quote.
  throw new Error(`All quote sources failed for ${symbol}: ${failures.join('; ')}`);
}

// Crypto quotes are cached per close day, so the first request after 00:00 UTC (plus a minute to settle)
// fetches the new previous close instead of reusing a quote from before it. readOnly returns an existing
// entry and never fetches.
function cachedQuote(symbol: string, isCrypto: boolean, closeDay: string, readOnly = false): Promise<QuoteData> {
  return unstable_cache(
    () => (readOnly ? Promise.reject(new Error(`No earlier quote for ${symbol}`)) : fetchQuote(symbol, isCrypto, closeDay)),
    ['quote-v5', symbol, isCrypto ? closeDay : ''],
    { revalidate: QUOTE_CACHE_SECONDS, tags: ['asset-data', symbol] }
  )();
}

/**
 * Cached quote (refreshed at most every 15 minutes). Every refresh is a data-cache write that Vercel bills
 * as an ISR write, and pages that read quotes inherit this interval, so a short value here multiplies writes
 * across every asset and page. Outside a page render, unstable_cache returns a stale entry immediately and
 * refreshes in the background. maxAgeMs forces a direct upstream fetch when the cached quote is older than
 * that; avoid it on frequently hit routes.
 */
export const QUOTE_CACHE_SECONDS = 900;

export async function getQuote(symbol: string, isCrypto: boolean = false, maxAgeMs?: number): Promise<QuoteData | null> {
  const closeDay = getCloseDay();
  let cached: QuoteData | null = null;
  try {
    cached = await cachedQuote(symbol, isCrypto, closeDay);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    // Sources failed right after a new close day started: keep showing the last good quote from the day before.
    if (isCrypto) cached = await cachedQuote(symbol, isCrypto, previousDay(closeDay), true).catch(() => null);
  }

  if (maxAgeMs !== undefined && (!cached || Date.now() - cached.asOf > maxAgeMs)) {
    try {
      return await fetchQuote(symbol, isCrypto, closeDay);
    } catch (error) {
      console.error(error instanceof Error ? error.message : error);
    }
  }
  return cached;
}

// Re-export ASSET_MAP and getAssetFromSlug for convenience
export { ASSET_MAP, getAssetFromSlug } from './asset-map';

export async function getAssetData(assetKey: string): Promise<QuoteData | null> {
  const asset = ASSET_MAP[assetKey.toLowerCase()];
  if (!asset) return null;
  return getQuote(asset.symbol, asset.type === 'crypto');
}
