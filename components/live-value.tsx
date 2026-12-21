'use client';

import { useLiveQuote } from './live-prices';
import { ASSET_MAP } from '@/lib/asset-map';
import { formatAssetValue } from '@/lib/format';
import { getSessionTheme, type SessionTheme } from '@/lib/theme';

function findAsset(slug: string) {
  return Object.values(ASSET_MAP).find((asset) => asset.slug === slug);
}

/** A price or previous close in running text that switches to the live value once it arrives. */
export function LiveValue({ slug, field, initialText }: { slug: string; field: 'price' | 'prevClose'; initialText: string }) {
  const live = useLiveQuote(slug);
  const value = live?.[field];
  return <>{typeof value === 'number' ? formatAssetValue(value, findAsset(slug)) : initialText}</>;
}

const STATUS_DESCRIPTIONS: Record<SessionTheme, string> = {
  bullish: 'The current price is more than 0.1% above the previous daily close. The candle is still open.',
  bearish: 'The current price is more than 0.1% below the previous daily close. The candle is still open.',
  flat: 'The current price is within 0.1% of the previous daily close.',
};

/** Above / below / near sentence that follows the live price. */
export function LiveStatusDescription({ slug, initialStatus }: { slug: string; initialStatus: SessionTheme }) {
  const live = useLiveQuote(slug);
  const status = live ? getSessionTheme(live.price, live.prevClose) : initialStatus;
  return <>{STATUS_DESCRIPTIONS[status]}</>;
}
