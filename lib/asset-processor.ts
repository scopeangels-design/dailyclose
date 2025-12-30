import { ASSET_MAP } from './data';
import { getMarketStatus } from './timer';
import { getSessionTheme } from './theme';
import type { AssetData, AssetResult, AssetInfo } from './types';
import type { MarketStatus } from './timer';

interface ProcessAssetOptions {
  isHero?: boolean;
  mag7Assets?: string[];
}

/**
 * Process raw asset data into formatted AssetData for components
 */
export function processAssetData(
  assetResults: (AssetResult | null)[],
  assetKey: string,
  options: ProcessAssetOptions = {}
): AssetData | null {
  const { isHero = false, mag7Assets = [] } = options;
  
  const result = assetResults.find(r => r?.key === assetKey);
  if (!result) return null;

  const { asset, data } = result;
  if (!data) {
    // Return error state instead of null
    return {
      name: asset.name,
      price: null,
      change24h: null,
      prevClose: null,
      marketStatus: 'flat',
      assetType: asset.type === 'commodity' ? 'stock' : asset.type as 'crypto' | 'stock' | 'forex',
      slug: asset.slug,
      isHero,
      error: true,
    };
  }

  const prevClose = data.prevClose ?? null;
  const theme = getSessionTheme(data.price ?? null, prevClose);
  
  let marketStatusInfo: MarketStatus | undefined = undefined;
  if (asset.type === 'stock' && (assetKey === 'spy' || mag7Assets.includes(assetKey) || assetKey === 'tnx' || assetKey === 'vix')) {
    marketStatusInfo = getMarketStatus('stock');
  } else if (assetKey === 'dxy') {
    marketStatusInfo = getMarketStatus('dxy');
  } else if ((assetKey === 'gold' || assetKey === 'crude') && asset.type === 'commodity') {
    // Gold and Crude Oil futures use stock market hours
    marketStatusInfo = getMarketStatus('stock');
  }

  return {
    name: asset.name,
    price: data.price,
    change24h: data.change24h,
    prevClose,
    marketStatus: theme,
    assetType: asset.type === 'commodity' ? 'stock' : asset.type as 'crypto' | 'stock' | 'forex',
    slug: asset.slug,
    isHero,
    marketStatusInfo,
  };
}

