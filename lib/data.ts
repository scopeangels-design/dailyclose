import { unstable_cache } from 'next/cache';
import YahooFinance from 'yahoo-finance2';
import type { QuoteData } from './types';
import { ASSET_MAP, getAssetFromSlug } from './asset-map';

// Create shared Yahoo Finance instance
const yahooFinance = new YahooFinance();

const FMP_API_KEY = process.env.FMP_API_KEY;
// FMP has moved to stable endpoints - use /stable/ instead of /api/v3/
const BASE_URL = 'https://financialmodelingprep.com/stable';

// DEBUG: Log API key status on module load
if (process.env.NODE_ENV === 'development') {
  if (FMP_API_KEY) {
    console.log(`✅ FMP API Key loaded: ${FMP_API_KEY.substring(0, 4)}...${FMP_API_KEY.substring(FMP_API_KEY.length - 4)} (length: ${FMP_API_KEY.length})`);
  } else {
    console.error('❌ FMP_API_KEY is MISSING in process.env!');
  }
}

// 1. FULL SYMBOL MAPPING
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
  'CL=F': 'USO', // Map to USO (United States Oil Fund ETF) - FMP compatible
  'DX-Y.NYB': 'UUP', // Map to UUP (Invesco DB US Dollar Index Fund) - FMP compatible
  '^TNX': 'IEF', // Map to IEF (7-10 Year Treasury Bond ETF) - FMP compatible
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
// Now using FMP-compatible ETFs for macro assets, so this set is mostly empty
const YAHOO_FINANCE_SYMBOLS = new Set<string>([
  // All crypto and macro assets now use FMP via ETF mappings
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
  // DEBUG: Check if key is loaded
  if (!FMP_API_KEY) {
    console.error('❌ FMP_API_KEY is MISSING in process.env!');
    return null;
  }

  const fmpSymbol = getFMPSymbol(symbol);
  
  // According to FMP docs: /stable/quote?symbol=XXX&apikey=YYY
  // For crypto, FMP might use different symbol formats or endpoints
  // Start with the standard quote endpoint for all symbols
  let url = `${BASE_URL}/quote?symbol=${fmpSymbol}&apikey=${FMP_API_KEY}`;
  
  // Log the exact URL being used (with masked key for security)
  if (process.env.NODE_ENV === 'development') {
    console.log(`🔍 Fetching: ${symbol} → ${fmpSymbol}`);
    console.log(`   URL: ${url.replace(FMP_API_KEY, '***')}`);
  }

  try {
    // Cache for 60 seconds
    const res = await fetch(url, {
      next: { revalidate: 60 },
    });

    // SPECIFIC 403 DEBUGGING
    if (res.status === 403) {
      console.error(`⚠️ 403 Forbidden for: ${fmpSymbol}`);
      console.error(`   Original Symbol: ${symbol}`);
      console.error(`   FMP Symbol: ${fmpSymbol}`);
      console.error(`   Is Crypto: ${isCrypto}`);
      console.error(`   Full URL: ${url.replace(FMP_API_KEY, '***')}`);
      console.error(`   API Key (first 8 chars): ${FMP_API_KEY.substring(0, 8)}...`);
      
      // Try to get error response body - this often contains helpful info
      try {
        const errorText = await res.text();
        console.error(`   Error Response: ${errorText}`);
        
        // Check if it's an API key issue
        if (errorText.toLowerCase().includes('invalid') || errorText.toLowerCase().includes('key')) {
          console.error(`   ❌ API Key appears to be invalid or expired`);
          console.error(`   💡 Check your FMP dashboard to verify the API key is active`);
        }
      } catch (e) {
        console.error(`   Could not read error response`);
      }
      
      console.error(`   💡 Troubleshooting:`);
      console.error(`      1. Verify API key is correct in .env.local`);
      console.error(`      2. Check FMP dashboard - is your subscription active?`);
      console.error(`      3. Verify your plan includes access to ${isCrypto ? 'crypto' : 'stock'} data`);
      console.error(`      4. Test the endpoint manually: ${url.replace(FMP_API_KEY, 'YOUR_KEY')}`);
      
      return null;
    }

    if (!res.ok) {
      const errorText = await res.text();
      console.error(`❌ FMP Error for ${symbol} (${fmpSymbol}): Status ${res.status}`);
      console.error(`   Error Response: ${errorText.substring(0, 200)}`);
      
      // Handle 402 Payment Required - symbol requires higher tier subscription
      // Automatically fallback to Yahoo Finance
      if (res.status === 402) {
        console.warn(`⚠️ 402 Payment Required for: ${fmpSymbol}`);
        console.warn(`   ⚠️ FMP requires premium tier for this symbol.`);
        console.warn(`   🔄 Falling back to Yahoo Finance...`);
        
        // Fallback to Yahoo Finance
        const yahooData = await fetchYahooFinanceData(symbol, isCrypto);
        if (yahooData) {
          console.log(`   ✅ Yahoo Finance fallback successful for ${symbol}`);
          return yahooData;
        }
        
        console.error(`   ❌ Yahoo Finance fallback also failed`);
        return null;
      }
      
      // Handle 403 Forbidden - API key issue or access denied
      if (res.status === 403) {
        console.error(`⚠️ 403 Forbidden for: ${fmpSymbol}`);
        console.error(`   Original Symbol: ${symbol}`);
        console.error(`   FMP Symbol: ${fmpSymbol}`);
        console.error(`   Is Crypto: ${isCrypto}`);
        console.error(`   Full URL: ${url.replace(FMP_API_KEY, '***')}`);
        console.error(`   API Key (first 8 chars): ${FMP_API_KEY.substring(0, 8)}...`);
        
        // Try to get error response body - this often contains helpful info
        try {
          const errorText = await res.text();
          console.error(`   Error Response: ${errorText}`);
          
          // Check if it's an API key issue
          if (errorText.toLowerCase().includes('invalid') || errorText.toLowerCase().includes('key')) {
            console.error(`   ❌ API Key appears to be invalid or expired`);
            console.error(`   💡 Check your FMP dashboard to verify the API key is active`);
          }
        } catch (e) {
          console.error(`   Could not read error response`);
        }
        
        console.error(`   💡 Troubleshooting:`);
        console.error(`      1. Verify API key is correct in .env.local`);
        console.error(`      2. Check FMP dashboard - is your subscription active?`);
        console.error(`      3. Verify your plan includes access to ${isCrypto ? 'crypto' : 'stock'} data`);
        console.error(`      4. Test the endpoint manually: ${url.replace(FMP_API_KEY, 'YOUR_KEY')}`);
        
        return null;
      }
      
      // For 404 errors with crypto - log but don't auto-fallback (crypto should work with FMP)
      if (res.status === 404 && isCrypto) {
        console.warn(`⚠️ 404 Not Found for crypto: ${fmpSymbol}`);
        console.warn(`   Symbol may not exist in FMP database or format is incorrect`);
        return null;
      }
      
      // For 404 errors with non-crypto, try Yahoo Finance fallback
      if (res.status === 404 && !isCrypto) {
        console.warn(`⚠️ 404 Not Found for: ${fmpSymbol}`);
        console.warn(`   Symbol may not exist in FMP database.`);
        console.warn(`   🔄 Falling back to Yahoo Finance...`);
        
        // Fallback to Yahoo Finance
        const yahooData = await fetchYahooFinanceData(symbol, isCrypto);
        if (yahooData) {
          console.log(`   ✅ Yahoo Finance fallback successful for ${symbol}`);
          return yahooData;
        }
        
        console.error(`   ❌ Yahoo Finance fallback also failed`);
        return null;
      }
      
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

// 4. HYBRID DATA FETCHER - Routes to FMP or Yahoo Finance based on symbol
export function getYahooFinanceData(symbol: string, isCrypto: boolean = false): Promise<QuoteData | null> {
  // Use Yahoo Finance for crypto and premium symbols that FMP doesn't support
  if (shouldUseYahooFinance(symbol)) {
    if (process.env.NODE_ENV === 'development') {
      console.log(`📊 Using Yahoo Finance for: ${symbol} (FMP doesn't support or requires premium)`);
    }
    return unstable_cache(
      async () => fetchYahooFinanceData(symbol, isCrypto),
      ['yahoo-finance-data', symbol, isCrypto ? 'crypto' : 'non-crypto'],
      { revalidate: 60, tags: ['asset-data', symbol] }
    )();
  }
  
  // Use FMP for everything else
  if (process.env.NODE_ENV === 'development') {
    console.log(`📊 Using FMP for: ${symbol}`);
  }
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
