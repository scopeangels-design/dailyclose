// Asset mapping
// This file is safe to import in client components
export interface AssetMapEntry {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock' | 'forex' | 'commodity';
  slug: string;
  // 'number' for index levels without a currency (DXY, VIX); 'percentage' for yields.
  displayFormat?: 'currency' | 'number' | 'percentage';
  percentageDivisor?: number;
  // Shown on the card when the displayed price needs a disclosure.
  caveatLabel?: string;
}

export const ASSET_MAP: Record<string, AssetMapEntry> = {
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
  // SPY ETF price (about 1/10 of the S&P 500 index level), so it's labeled as SPY, not "S&P 500".
  spy: { symbol: 'SPY', name: 'SPY (S&P 500 ETF)', type: 'stock', slug: 'spy-daily-close' },
  dxy: { symbol: 'DX-Y.NYB', name: 'Dollar Index', type: 'forex', slug: 'dxy-daily-close', displayFormat: 'number' },
  gold: { symbol: 'GC=F', name: 'Gold', type: 'commodity', slug: 'gold-daily-close' },
  silver: { symbol: 'SI=F', name: 'Silver', type: 'commodity', slug: 'silver-daily-close' },
  crude: { symbol: 'CL=F', name: 'Crude Oil', type: 'commodity', slug: 'crude-oil-daily-close' },
  tnx: {
    symbol: '^TNX',
    name: '10-Year Treasury',
    type: 'stock',
    slug: '10-year-treasury-daily-close',
    displayFormat: 'percentage',
  },
  vix: { symbol: '^VIX', name: 'VIX', type: 'stock', slug: 'vix-daily-close', displayFormat: 'number' },
};

// Helper function to extract asset key from slug
export function getAssetFromSlug(slug: string): string | null {
  // Only process slugs that end with '-daily-close'
  if (!slug.endsWith('-daily-close')) {
    return null;
  }
  
  // Find asset by matching slug
  const assetEntry = Object.entries(ASSET_MAP).find(([, asset]) => asset.slug === slug);
  
  if (assetEntry) {
    return assetEntry[0]; // Return the key (e.g., 'aapl', 'msft')
  }
  
  return null;
}

