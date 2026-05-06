import { AssetType, MarketStatus } from './timer';

// Quote data interface (compatible with FMP and other providers)
export interface QuoteData {
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
}

// Asset configuration
export interface AssetInfo {
  symbol: string;
  name: string;
  type: 'crypto' | 'stock' | 'forex' | 'commodity';
  slug: string;
  displayFormat?: 'currency' | 'percentage';
  percentageDivisor?: number;
  isProxyInstrument?: boolean;
  proxyFor?: string;
  caveatLabel?: string;
}

// Processed asset data for components
export interface AssetData {
  name: string;
  price: number | null;
  change24h: number | null;
  prevClose: number | null;
  marketStatus: 'bullish' | 'bearish' | 'flat';
  assetType: AssetType;
  slug: string;
  isHero?: boolean;
  marketStatusInfo?: MarketStatus;
  error?: boolean;
}

// Asset result from API fetch
export interface AssetResult {
  key: string;
  asset: AssetInfo;
  data: QuoteData | null;
}

