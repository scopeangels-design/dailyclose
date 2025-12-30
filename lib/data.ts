import { unstable_cache } from 'next/cache';
import YahooFinance from 'yahoo-finance2';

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
async function fetchYahooFinanceData(symbol: string, isCrypto: boolean = false) {
  try {
    const quote = await yahooFinance.quote(symbol) as any;
    
    let prevClose: number | null = null;
    
    if (isCrypto) {
      // For crypto, fetch UTC daily close from candle data
      const cryptoPrevClose = await fetchCryptoDailyClose(symbol);
      if (cryptoPrevClose !== null) {
        prevClose = cryptoPrevClose;
      } else {
        // Fallback to regularMarketPreviousClose if candle data fails
        prevClose = quote.regularMarketPreviousClose as number | undefined || null;
      }
    } else {
      // For stocks/forex, use regularMarketPreviousClose
      prevClose = quote.regularMarketPreviousClose as number | undefined || null;
    }
    
    return {
      price: quote.regularMarketPrice as number,
      change24h: (quote.regularMarketChangePercent as number) || 0,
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

// Asset mapping - all assets use Yahoo Finance tickers
export const ASSET_MAP: Record<string, { symbol: string; name: string; type: 'crypto' | 'stock' | 'forex' | 'commodity'; slug: string }> = {
  // Crypto
  bitcoin: { symbol: 'BTC-USD', name: 'Bitcoin', type: 'crypto', slug: 'bitcoin-daily-close' },
  ethereum: { symbol: 'ETH-USD', name: 'Ethereum', type: 'crypto', slug: 'ethereum-daily-close' },
  solana: { symbol: 'SOL-USD', name: 'Solana', type: 'crypto', slug: 'solana-daily-close' },
  cardano: { symbol: 'ADA-USD', name: 'Cardano', type: 'crypto', slug: 'cardano-daily-close' },
  xrp: { symbol: 'XRP-USD', name: 'XRP', type: 'crypto', slug: 'xrp-daily-close' },
  link: { symbol: 'LINK-USD', name: 'Chainlink', type: 'crypto', slug: 'link-daily-close' },
  bnb: { symbol: 'BNB-USD', name: 'BNB', type: 'crypto', slug: 'bnb-daily-close' },
  doge: { symbol: 'DOGE-USD', name: 'Dogecoin', type: 'crypto', slug: 'doge-daily-close' },
  // Magnificent 7
  nvda: { symbol: 'NVDA', name: 'NVIDIA', type: 'stock', slug: 'nvidia-daily-close' },
  tsla: { symbol: 'TSLA', name: 'Tesla', type: 'stock', slug: 'tesla-daily-close' },
  msft: { symbol: 'MSFT', name: 'Microsoft', type: 'stock', slug: 'microsoft-daily-close' },
  aapl: { symbol: 'AAPL', name: 'Apple', type: 'stock', slug: 'apple-daily-close' },
  googl: { symbol: 'GOOGL', name: 'Alphabet', type: 'stock', slug: 'alphabet-daily-close' },
  amzn: { symbol: 'AMZN', name: 'Amazon', type: 'stock', slug: 'amazon-daily-close' },
  meta: { symbol: 'META', name: 'Meta', type: 'stock', slug: 'meta-daily-close' },
  // Macro
  spy: { symbol: 'SPY', name: 'S&P 500', type: 'stock', slug: 'spy-daily-close' },
  dxy: { symbol: 'DX-Y.NYB', name: 'Dollar Index', type: 'forex', slug: 'dxy-daily-close' },
  gold: { symbol: 'GC=F', name: 'Gold', type: 'commodity', slug: 'gold-daily-close' },
  silver: { symbol: 'SI=F', name: 'Silver', type: 'commodity', slug: 'silver-daily-close' },
};

// Helper function to extract asset from slug (removes '-daily-close' suffix)
export function getAssetFromSlug(slug: string): string | null {
  // Only process slugs that end with '-daily-close'
  if (!slug.endsWith('-daily-close')) {
    return null;
  }
  
  // Remove '-daily-close' suffix and convert to lowercase
  const assetName = slug.replace(/-daily-close$/, '').toLowerCase();
  
  // Check if asset exists in map
  if (ASSET_MAP[assetName]) {
    return assetName;
  }
  
  return null;
}

export async function getAssetData(assetSlug: string) {
  const asset = ASSET_MAP[assetSlug.toLowerCase()];
  if (!asset) return null;

  // All assets now use Yahoo Finance
  // Pass isCrypto flag to determine prevClose logic (only crypto uses UTC daily close)
  return await getYahooFinanceData(asset.symbol, asset.type === 'crypto');
}

