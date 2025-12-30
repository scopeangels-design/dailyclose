import { unstable_cache } from 'next/cache';
import YahooFinance from 'yahoo-finance2';
import type { YahooFinanceQuote, QuoteData } from './types';
import { ASSET_MAP, getAssetFromSlug } from './asset-map';

// Create shared instance
const yahooFinance = new YahooFinance();

// Fetch intraday candles for crypto to compute UTC daily close
async function fetchCryptoDailyClose(symbol: string): Promise<number | null> {
  try {
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - 5); // Fetch 5 days of intraday data
    
    // Try 60m interval first, fallback to 30m if unsupported
    let chart: any = null;
    try {
      chart = await yahooFinance.chart(symbol, {
        period1: Math.floor(startDate.getTime() / 1000),
        period2: Math.floor(now.getTime() / 1000),
        interval: '60m',
      }) as any;
    } catch (error) {
      // Fallback to 30m if 60m is unsupported
      try {
        chart = await yahooFinance.chart(symbol, {
          period1: Math.floor(startDate.getTime() / 1000),
          period2: Math.floor(now.getTime() / 1000),
          interval: '30m',
        }) as any;
      } catch (fallbackError) {
        console.error(`Error fetching intraday chart for ${symbol}:`, fallbackError);
        return null;
      }
    }
    
    // Compute UTC boundary: today's start at 00:00 UTC
    const utcTodayStart = new Date();
    utcTodayStart.setUTCHours(0, 0, 0, 0);
    const utcTodayStartTs = Math.floor(utcTodayStart.getTime() / 1000);
    
    // Parse chart data: prefer quotes format, fallback to result format
    type CandlePair = { ts: number; close: number };
    let candlePairs: CandlePair[] = [];
    
    // Preferred: chart.quotes format
    if (chart?.quotes && Array.isArray(chart.quotes) && chart.quotes.length > 0) {
      for (const quote of chart.quotes) {
        const close = quote.close;
        const date = quote.date;
        
        // Skip if close is invalid
        if (close == null || isNaN(close)) {
          continue;
        }
        
        // Convert date to timestamp (seconds)
        let ts: number | null = null;
        if (date instanceof Date) {
          ts = Math.floor(date.getTime() / 1000);
        } else if (typeof date === 'number') {
          // If number > 1e12, treat as milliseconds and divide by 1000
          ts = date > 1e12 ? Math.floor(date / 1000) : date;
        }
        
        // Only add if we have a valid timestamp
        if (ts != null) {
          candlePairs.push({ ts, close });
        }
      }
    }
    // Fallback: chart.result[0] format
    else if (chart?.result?.[0]?.indicators?.quote?.[0]?.close && chart.result[0].timestamp) {
      const closes = chart.result[0].indicators.quote[0].close;
      const timestamps = chart.result[0].timestamp;
      
      if (closes && timestamps && closes.length === timestamps.length) {
        for (let i = 0; i < closes.length; i++) {
          const close = closes[i];
          const ts = timestamps[i];
          
          if (close != null && !isNaN(close) && ts != null && !isNaN(ts)) {
            candlePairs.push({ ts, close });
          }
        }
      }
    }
    
    if (candlePairs.length === 0) {
      return null;
    }
    
    // Find the last intraday candle before today's UTC start
    // Iterate backwards to find the most recent candle before the UTC boundary
    for (let i = candlePairs.length - 1; i >= 0; i--) {
      const pair = candlePairs[i];
      
      // Select the last intraday candle where ts < utcTodayStartTs
      if (pair.ts < utcTodayStartTs) {
        return pair.close;
      }
    }
    
    // No intraday candle exists before the UTC boundary, return null for fallback
    return null;
  } catch (error) {
    console.error(`Error fetching intraday candles for ${symbol}:`, error);
    return null;
  }
}

// Fetch data from Yahoo Finance (unified for all assets)
async function fetchYahooFinanceData(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  try {
    const quote = await yahooFinance.quote(symbol) as YahooFinanceQuote;
    
    let prevClose: number | null = null;
    
    if (isCrypto) {
      // For crypto, fetch UTC daily close from candle data
      const cryptoPrevClose = await fetchCryptoDailyClose(symbol);
      if (cryptoPrevClose !== null) {
        prevClose = cryptoPrevClose;
      } else {
        // Fallback to regularMarketPreviousClose if candle data fails
        prevClose = quote.regularMarketPreviousClose ?? null;
      }
    } else {
      // For stocks/forex, use regularMarketPreviousClose
      prevClose = quote.regularMarketPreviousClose ?? null;
    }
    
    return {
      price: quote.regularMarketPrice,
      change24h: quote.regularMarketChangePercent || 0,
      prevClose: prevClose,
    };
  } catch (error) {
    console.error(`Error fetching ${symbol}:`, error);
    return null;
  }
}

// Cached version for quote data with unique cache key per (symbol, isCrypto)
export function getYahooFinanceData(symbol: string, isCrypto: boolean = false) {
  return unstable_cache(
    async () => fetchYahooFinanceData(symbol, isCrypto),
    ['yahoo-finance-data', symbol, isCrypto ? 'crypto' : 'non-crypto'],
    { revalidate: 60 }
  )();
}

// Re-export ASSET_MAP and getAssetFromSlug for convenience
export { ASSET_MAP, getAssetFromSlug } from './asset-map';

export async function getAssetData(assetSlug: string) {
  const asset = ASSET_MAP[assetSlug.toLowerCase()];
  if (!asset) return null;

  // All assets now use Yahoo Finance
  // Pass isCrypto flag to determine prevClose logic (only crypto uses UTC daily close)
  return await getYahooFinanceData(asset.symbol, asset.type === 'crypto');
}

