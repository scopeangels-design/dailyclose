import type { AssetMapEntry } from './asset-map';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const smallUsd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 4, maximumFractionDigits: 4 });
const plain = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Format a quote value according to the asset's display format ($ price, index level, or yield %). */
export function formatAssetValue(
  value: number,
  asset?: Pick<AssetMapEntry, 'displayFormat' | 'percentageDivisor'> | null
): string {
  switch (asset?.displayFormat) {
    case 'percentage':
      return `${(value / (asset.percentageDivisor ?? 1)).toFixed(2)}%`;
    case 'number':
      return plain.format(value);
    default:
      // Sub-dollar coins (DOGE, ADA) need more decimals to be meaningful.
      return value < 1 ? smallUsd.format(value) : usd.format(value);
  }
}

export function formatChangePct(value: number | null): string {
  if (value === null) return '--';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}
