import { getSessionTheme } from './theme';
import type { AssetData, AssetResult } from './types';

// Quotes older than this are labeled as delayed (served from cache after every source failed).
const STALE_AFTER_MS = 15 * 60_000;

interface ProcessAssetOptions {
  isHero?: boolean;
}

/**
 * Process raw asset data into formatted AssetData for components
 */
export function processAssetData(
  assetResults: (AssetResult | null)[],
  assetKey: string,
  options: ProcessAssetOptions = {}
): AssetData | null {
  const { isHero = false } = options;

  const result = assetResults.find(r => r?.key === assetKey);
  if (!result) return null;

  const { asset, data, periodCloses } = result;
  if (!data) {
    // Return error state instead of null
    return {
      name: asset.name,
      price: null,
      change24h: null,
      prevClose: null,
      marketStatus: 'flat',
      assetType: asset.type,
      slug: asset.slug,
      isHero,
      error: true,
      periodCloses,
    };
  }

  return {
    name: asset.name,
    price: data.price,
    change24h: data.change24h,
    prevClose: data.prevClose,
    marketStatus: getSessionTheme(data.price, data.prevClose),
    assetType: asset.type,
    slug: asset.slug,
    isHero,
    source: data.source,
    stale: Date.now() - data.asOf > STALE_AFTER_MS,
    marketTime: data.marketTime,
    periodCloses,
  };
}
