import { AssetType, MarketStatus } from './timer';

// Yahoo Finance API response types
export interface YahooFinanceQuote {
  regularMarketPrice: number;
  regularMarketChangePercent: number;
  regularMarketPreviousClose?: number;
}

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

