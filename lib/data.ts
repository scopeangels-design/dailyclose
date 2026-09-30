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

type RawQuote = { price: number; prevClose: number | null };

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

// Coinbase Exchange daily candles are UTC days: [time, low, high, open, close, volume], newest first.
// The newest candle is the in-progress UTC day, so its close is the current price and the
// previous candle's close is the true 00:00 UTC daily close.
async function fromCoinbase(symbol: string): Promise<RawQuote> {
  const candles = (await fetchJson(
    `https://api.exchange.coinbase.com/products/${symbol}/candles?granularity=86400`,
    `Coinbase ${symbol}`
  )) as number[][];
  const todayStart = Math.floor(Date.now() / 86_400_000) * 86_400;
  const [current, previous] = candles ?? [];

  if (!current || current[0] !== todayStart || previous?.[0] !== todayStart - 86_400) {
    throw new Error(`Coinbase ${symbol} has no candle for the current UTC day yet`);
  }
  return { price: current[4], prevClose: previous[4] };
}

async function fromYahoo(symbol: string): Promise<RawQuote> {
  const data = (await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=1d`,
    `Yahoo ${symbol}`
  )) as { chart?: { result?: { meta?: { regularMarketPrice?: number; chartPreviousClose?: number } }[] } };
  const meta = data.chart?.result?.[0]?.meta;
  if (!meta || !isPositiveNumber(meta.regularMarketPrice)) {
    throw new Error(`Yahoo ${symbol} returned no price`);
  }
  return { price: meta.regularMarketPrice, prevClose: meta.chartPreviousClose ?? null };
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
  }[];
  if (!isPositiveNumber(rows?.[0]?.price)) {
    throw new Error(`FMP ${fmpSymbol} returned no price`);
  }
  return { price: rows[0].price, prevClose: rows[0].previousClose ?? null };
}

async function fetchQuote(symbol: string, isCrypto: boolean): Promise<QuoteData> {
  const sources: [QuoteSource, (s: string) => Promise<RawQuote>][] = isCrypto
    ? [['coinbase', fromCoinbase], ['yahoo', fromYahoo], ['fmp', fromFmp]]
    : [['yahoo', fromYahoo], ['fmp', fromFmp]];
  const failures: string[] = [];

  for (const [source, load] of sources) {
    try {
      const { price, prevClose } = await load(symbol);
      const change24h = isPositiveNumber(prevClose) ? ((price - prevClose) / prevClose) * 100 : null;
      if (failures.length > 0) {
        console.warn(`Quote for ${symbol} served by ${source} after: ${failures.join('; ')}`);
      }
      return { price, prevClose: isPositiveNumber(prevClose) ? prevClose : null, change24h, source, asOf: Date.now() };
    } catch (error) {
      failures.push(error instanceof Error ? error.message : String(error));
    }
  }

  // Throwing (rather than returning null) makes unstable_cache keep serving the last good quote.
  throw new Error(`All quote sources failed for ${symbol}: ${failures.join('; ')}`);
}

export async function getQuote(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  try {
    return await unstable_cache(
      () => fetchQuote(symbol, isCrypto),
      ['quote-v3', symbol],
      { revalidate: 60, tags: ['asset-data', symbol] }
    )();
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    return null;
  }
}

// Re-export ASSET_MAP and getAssetFromSlug for convenience
export { ASSET_MAP, getAssetFromSlug } from './asset-map';

export async function getAssetData(assetKey: string): Promise<QuoteData | null> {
  const asset = ASSET_MAP[assetKey.toLowerCase()];
  if (!asset) return null;
  return getQuote(asset.symbol, asset.type === 'crypto');
}
