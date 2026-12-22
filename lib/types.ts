import type { AssetType } from './timer';
import type { AssetMapEntry } from './asset-map';
import type { PeriodCloses } from './period-close';

export type QuoteSource = 'coinbase' | 'yahoo';

export interface QuoteData {
  price: number;
  prevClose: number | null;
  // Percent change vs prevClose (e.g. 1.25 for +1.25%)
  change24h: number | null;
  source: QuoteSource;
  // Epoch ms when the quote was fetched
  asOf: number;
  // Epoch ms of the price itself (last trade, or the session close once the market is closed)
  marketTime: number;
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
  source?: QuoteSource;
  stale?: boolean;
  marketTime?: number;
  error?: boolean;
  // Weekly/monthly reference closes for the timeframe toggle
  periodCloses?: PeriodCloses | null;
}

// Asset result from API fetch
export interface AssetResult {
  key: string;
  asset: AssetMapEntry;
  data: QuoteData | null;
  periodCloses?: PeriodCloses | null;
}
