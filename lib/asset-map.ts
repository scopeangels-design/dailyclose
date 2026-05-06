// Asset mapping
// This file is safe to import in client components
export interface AssetMapEntry {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock' | 'forex' | 'commodity';
  slug: string;
  displayFormat?: 'currency' | 'percentage';
  percentageDivisor?: number;
  // Proxy disclosure: when the displayed price is from a proxy instrument
  // (e.g. UUP for DXY, USO for crude oil) rather than the named underlying.
  isProxyInstrument?: boolean;
  proxyFor?: string;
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
  spy: { symbol: 'SPY', name: 'S&P 500', type: 'stock', slug: 'spy-daily-close' },
  dxy: {
    symbol: 'DX-Y.NYB',
    name: 'Dollar Index',
    type: 'forex',
    slug: 'dxy-daily-close',
    isProxyInstrument: true,
    proxyFor: 'DXY',
    caveatLabel: 'Price shown via UUP ETF — DXY index data not available on current data plan.',
  },
  gold: { symbol: 'GC=F', name: 'Gold', type: 'commodity', slug: 'gold-daily-close' },
  silver: { symbol: 'SI=F', name: 'Silver', type: 'commodity', slug: 'silver-daily-close' },
  crude: {
    symbol: 'CL=F',
    name: 'Crude Oil',
    type: 'commodity',
    slug: 'crude-oil-daily-close',
    isProxyInstrument: true,
    proxyFor: 'WTI Crude Oil',
    caveatLabel: 'Price shown via USO ETF — WTI crude futures data not available on current data plan.',
  },
  tnx: {
    symbol: '^TNX',
    name: '10-Year Treasury',
    type: 'stock',
    slug: '10-year-treasury-daily-close',
    displayFormat: 'percentage',
  },
  vix: { symbol: '^VIX', name: 'VIX', type: 'stock', slug: 'vix-daily-close' },
};

// Helper function to extract asset key from slug
export function getAssetFromSlug(slug: string): string | null {
  // Only process slugs that end with '-daily-close'
  if (!slug.endsWith('-daily-close')) {
    return null;
  }
  
  // Find asset by matching slug
  const assetEntry = Object.entries(ASSET_MAP).find(([_, asset]) => asset.slug === slug);
  
  if (assetEntry) {
    return assetEntry[0]; // Return the key (e.g., 'aapl', 'msft')
  }
  
  return null;
}

