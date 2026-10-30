import { unstable_cache } from 'next/cache';
import type { QuoteData, QuoteSource } from './types';
import { ASSET_MAP } from './asset-map';

const SOURCE_TIMEOUT_MS = 5000;
const FMP_API_KEY = process.env.FMP_API_KEY;
const FMP_BASE_URL = 'https://financialmodelingprep.com/stable';
const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';

// FMP is a paid backup. Only symbols where FMP returns the same instrument are listed:
// DXY and WTI crude are gated on the current plan (only UUP/USO ETF proxies, at a
// different price level), so they have no FMP backup.
const FMP_BACKUP_SYMBOLS: Record<string, string> = {
  'BTC-USD': 'BTCUSD',
  'ETH-USD': 'ETHUSD',
  'SOL-USD': 'SOLUSD',
  'DOGE-USD': 'DOGEUSD',
  'ADA-USD': 'ADAUSD',
  'XRP-USD': 'XRPUSD',
  'BNB-USD': 'BNBUSD',
  'LINK-USD': 'LINKUSD',
  'GC=F': 'GCUSD',
  'SI=F': 'SIUSD',
  '^VIX': '^VIX',
  SPY: 'SPY',
  NVDA: 'NVDA',
  TSLA: 'TSLA',
  AAPL: 'AAPL',
  MSFT: 'MSFT',
  GOOGL: 'GOOGL',
  AMZN: 'AMZN',
  META: 'META',
};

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
// UTC days ([time, low, high, open, close, volume], newest first): the close of yesterday's candle is the
// true 00:00 UTC daily close. The candles endpoint lags the ticker, so it isn't used for the current price.
async function fromCoinbase(symbol: string): Promise<RawQuote> {
  const [ticker, candles] = await Promise.all([
    fetchJson(`https://api.exchange.coinbase.com/products/${symbol}/ticker`, `Coinbase ticker ${symbol}`) as Promise<{
      price?: string;
      time?: string;
    }>,
    fetchJson(`https://api.exchange.coinbase.com/products/${symbol}/candles?granularity=86400`, `Coinbase ${symbol}`) as Promise<
      number[][]
    >,
  ]);
  const price = Number(ticker.price);
  const yesterdayStart = Math.floor(Date.now() / 86_400_000) * 86_400 - 86_400;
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

async function fromFmp(symbol: string): Promise<RawQuote> {
  if (!FMP_API_KEY) {
    throw new Error('FMP_API_KEY not set');
  }

  if (symbol === '^TNX') {
    // Daily Treasury rates, most recent first, yields in percent (e.g. 4.39).
    const rows = (await fetchJson(`${FMP_BASE_URL}/treasury-rates?apikey=${FMP_API_KEY}`, 'FMP treasury-rates')) as {
      year10?: number;
    }[];
    if (!isPositiveNumber(rows?.[0]?.year10)) {
      throw new Error('FMP treasury-rates returned no 10Y yield');
    }
    return { price: rows[0].year10, prevClose: rows[1]?.year10 ?? null };
  }

  const fmpSymbol = FMP_BACKUP_SYMBOLS[symbol];
  if (!fmpSymbol) {
    throw new Error(`No FMP backup for ${symbol}`);
  }
  const rows = (await fetchJson(`${FMP_BASE_URL}/quote?symbol=${fmpSymbol}&apikey=${FMP_API_KEY}`, `FMP ${fmpSymbol}`)) as {
    price?: number;
    previousClose?: number;
    timestamp?: number;
  }[];
  if (!isPositiveNumber(rows?.[0]?.price)) {
    throw new Error(`FMP ${fmpSymbol} returned no price`);
  }
  return {
    price: rows[0].price,
    prevClose: rows[0].previousClose ?? null,
    marketTime: isPositiveNumber(rows[0].timestamp) ? rows[0].timestamp * 1000 : undefined,
  };
}

async function fetchQuote(symbol: string, isCrypto: boolean): Promise<QuoteData> {
  const sources: [QuoteSource, (s: string) => Promise<RawQuote>][] = isCrypto
    ? [['coinbase', fromCoinbase], ['yahoo', fromYahoo], ['fmp', fromFmp]]
    : [['yahoo', fromYahoo], ['fmp', fromFmp]];
  const failures: string[] = [];

  for (const [source, load] of sources) {
    try {
      const { price, prevClose, marketTime } = await load(symbol);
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

/**
 * Cached quote (refreshed at most once a minute). Outside a page render, unstable_cache returns a stale
 * entry immediately and refreshes in the background, so callers that need a fresh price (the live price
 * endpoint) pass maxAgeMs to fetch directly when the cached quote is older than that.
 */
export async function getQuote(symbol: string, isCrypto: boolean = false, maxAgeMs?: number): Promise<QuoteData | null> {
  let cached: QuoteData | null = null;
  try {
    cached = await unstable_cache(
      () => fetchQuote(symbol, isCrypto),
      ['quote-v4', symbol],
      { revalidate: 60, tags: ['asset-data', symbol] }
    )();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
  }

  if (maxAgeMs !== undefined && (!cached || Date.now() - cached.asOf > maxAgeMs)) {
    try {
      return await fetchQuote(symbol, isCrypto);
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
