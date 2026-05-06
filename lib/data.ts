import { unstable_cache } from 'next/cache';
import YahooFinance from 'yahoo-finance2';
import type { QuoteData } from './types';
import { ASSET_MAP, getAssetFromSlug } from './asset-map';

// Create shared Yahoo Finance instance
const yahooFinance = new YahooFinance();

const FMP_API_KEY = process.env.FMP_API_KEY;
// FMP has moved to stable endpoints - use /stable/ instead of /api/v3/
const BASE_URL = 'https://financialmodelingprep.com/stable';

if (process.env.NODE_ENV === 'development' && !FMP_API_KEY) {
  console.error('FMP_API_KEY is missing in process.env');
}

// 1. FULL SYMBOL MAPPING
// Notes for proxy entries:
// - 'CL=F' → 'USO': WTI crude futures are gated above the current FMP plan tier,
//   so the page surfaces USO as a disclosed ETF proxy via ASSET_MAP.caveatLabel.
// - 'DX-Y.NYB' → 'UUP': DXY index quote is gated above the current plan tier;
//   UUP is shown as a disclosed ETF proxy.
// '^TNX' is intentionally not mapped here — it routes through the dedicated
// /stable/treasury-rates endpoint instead (see fetchTreasuryYieldYear10).
const SYMBOL_MAP: Record<string, string> = {
  // Crypto
  'BTC-USD': 'BTCUSD',
  'ETH-USD': 'ETHUSD',
  'SOL-USD': 'SOLUSD',
  'DOGE-USD': 'DOGEUSD',
  'ADA-USD': 'ADAUSD',
  'XRP-USD': 'XRPUSD',
  'BNB-USD': 'BNBUSD',
  'LINK-USD': 'LINKUSD',

  // Macro & Commodities
  'GC=F': 'GCUSD',
  'SI=F': 'SIUSD',
  'CL=F': 'USO',
  'DX-Y.NYB': 'UUP',
  '^VIX': '^VIX',
  'SPY': 'SPY',
  '^GSPC': '^GSPC',
  '^IXIC': '^IXIC',

  // Stocks
  'NVDA': 'NVDA',
  'TSLA': 'TSLA',
  'AAPL': 'AAPL',
  'MSFT': 'MSFT',
  'GOOGL': 'GOOGL',
  'AMZN': 'AMZN',
  'META': 'META',
};

function getFMPSymbol(symbol: string): string {
  return SYMBOL_MAP[symbol] || symbol;
}

// Symbols that need Yahoo Finance (FMP doesn't support or requires premium)
// Now using FMP-compatible ETFs for macro assets
const YAHOO_FINANCE_SYMBOLS = new Set<string>([
  // All assets now use FMP via ETF mappings or direct FMP symbols
]);

function shouldUseYahooFinance(symbol: string): boolean {
  return YAHOO_FINANCE_SYMBOLS.has(symbol);
}

// Yahoo Finance fetcher (for crypto and premium symbols)
async function fetchYahooFinanceData(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  try {
    const quote = await yahooFinance.quote(symbol) as any;
    
    let prevClose: number | null = null;
    
    if (isCrypto) {
      // For crypto, use regularMarketPreviousClose (Yahoo Finance handles crypto differently)
      prevClose = quote.regularMarketPreviousClose as number | undefined || null;
    } else {
      // For stocks/forex/commodities, use regularMarketPreviousClose
      prevClose = quote.regularMarketPreviousClose as number | undefined || null;
    }
    
    return {
      price: quote.regularMarketPrice as number,
      change24h: (quote.regularMarketChangePercent as number) || 0,
      prevClose: prevClose,
    };
  } catch (error) {
    console.error(`❌ Yahoo Finance Error fetching ${symbol}:`, error);
    return null;
  }
}

async function fetchFMPData(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  if (!FMP_API_KEY) {
    return null;
  }

  const fmpSymbol = getFMPSymbol(symbol);
  const url = `${BASE_URL}/quote?symbol=${fmpSymbol}&apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 60 },
    });

    if (!res.ok) {
      // 402 Payment Required: symbol gated above current plan tier — try Yahoo.
      if (res.status === 402) {
        console.warn(`FMP 402 for ${symbol} (${fmpSymbol}); falling back to Yahoo Finance`);
        return await fetchYahooFinanceData(symbol, isCrypto);
      }

      // 404 for non-crypto: try Yahoo as a last resort.
      if (res.status === 404 && !isCrypto) {
        console.warn(`FMP 404 for ${symbol} (${fmpSymbol}); falling back to Yahoo Finance`);
        return await fetchYahooFinanceData(symbol, isCrypto);
      }

      console.error(`FMP error ${res.status} for ${symbol} (${fmpSymbol})`);
      return null;
    }

    const data = await res.json();
    
    // Handle empty array or invalid response
    if (!Array.isArray(data) || data.length === 0) {
      console.warn(`⚠️ FMP returned empty data for ${symbol} (${fmpSymbol})`);
      return null;
    }
    
    const quote = data[0];
    
    if (!quote) {
      return null;
    }

    // Normalize to QuoteData interface
    return {
      price: quote.price ?? null,
      change24h: quote.changesPercentage ?? null, // FMP returns percent as number (e.g. 1.25 for 1.25%)
      prevClose: quote.previousClose ?? null,
    };
  } catch (error) {
    console.error(`❌ Error fetching ${symbol}:`, error);
    return null;
  }
}

// FMP /stable/treasury-rates returns an array of records, most recent first,
// each containing yields per maturity (month1, year2, year5, year10, etc.) as
// percent values (e.g. 4.39). We use the latest two records to derive the
// current yield, the previous-day yield, and a session-style change percent.
async function fetchTreasuryYieldYear10(): Promise<QuoteData | null> {
  if (!FMP_API_KEY) {
    return null;
  }

  const url = `${BASE_URL}/treasury-rates?apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, { next: { revalidate: 3600 } });
    if (!res.ok) {
      console.error(`Treasury-rates error ${res.status}`);
      return null;
    }

    const rows = await res.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return null;
    }

    const latest = rows[0]?.year10 ?? null;
    const prior = rows[1]?.year10 ?? null;

    if (typeof latest !== 'number') {
      return null;
    }

    const change24h =
      typeof prior === 'number' && prior !== 0
        ? ((latest - prior) / prior) * 100
        : null;

    return {
      price: latest,
      prevClose: typeof prior === 'number' ? prior : null,
      change24h,
    };
  } catch (error) {
    console.error('Treasury-rates fetch failed:', error);
    return null;
  }
}

// 4. HYBRID DATA FETCHER - Routes to FMP or Yahoo Finance based on symbol
export function getYahooFinanceData(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  // 10-Year Treasury yield: dedicated FMP rates endpoint, not /quote.
  if (symbol === '^TNX') {
    return unstable_cache(
      fetchTreasuryYieldYear10,
      ['fmp-treasury-rate-year10'],
      { revalidate: 3600, tags: ['asset-data', symbol] }
    )();
  }

  // Use Yahoo Finance for crypto and premium symbols that FMP doesn't support
  if (shouldUseYahooFinance(symbol)) {
    return unstable_cache(
      async () => fetchYahooFinanceData(symbol, isCrypto),
      ['yahoo-finance-data', symbol, isCrypto ? 'crypto' : 'non-crypto'],
      { revalidate: 60, tags: ['asset-data', symbol] }
    )();
  }

  // Use FMP for everything else
  return unstable_cache(
    async () => fetchFMPData(symbol, isCrypto),
    ['fmp-data-v2', symbol, isCrypto ? 'crypto' : 'stock'],
    { revalidate: 60, tags: ['asset-data', symbol] }
  )();
}

// Re-export ASSET_MAP and getAssetFromSlug for convenience
export { ASSET_MAP, getAssetFromSlug } from './asset-map';

export async function getAssetData(assetSlug: string): Promise<QuoteData | null> {
  const asset = ASSET_MAP[assetSlug.toLowerCase()];
  if (!asset) return null;

  // Use FMP for all assets
  return await getYahooFinanceData(asset.symbol, asset.type === 'crypto');
}
