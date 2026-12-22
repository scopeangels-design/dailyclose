'use client';

import { useEffect, useState } from 'react';
import { useLiveQuote } from './live-prices';
import { ASSET_MAP } from '@/lib/asset-map';
import { formatAssetValue } from '@/lib/format';
import { getSessionTheme, type SessionTheme } from '@/lib/theme';
import { isMarketOpen, type AssetType } from '@/lib/timer';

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
  bullish: 'The current price is more than 0.1% above the previous daily close.',
  bearish: 'The current price is more than 0.1% below the previous daily close.',
  flat: 'The current price is within 0.1% of the previous daily close.',
};

interface LiveStatusDescriptionProps {
  slug: string;
  assetType: AssetType;
  initialStatus: SessionTheme;
}

/** Above / below / near sentence that follows the live price, and whether the candle or session is still open. */
export function LiveStatusDescription({ slug, assetType, initialStatus }: LiveStatusDescriptionProps) {
  const live = useLiveQuote(slug);
  const status = live ? getSessionTheme(live.price, live.prevClose) : initialStatus;

  // Known only in the browser for stocks and futures: the cached page can be older than the session.
  const [open, setOpen] = useState<boolean | null>(assetType === 'crypto' ? true : null);
  useEffect(() => {
    const update = () => setOpen(isMarketOpen(assetType));
    const first = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, [assetType]);

  const candle = assetType === 'crypto' ? 'candle' : 'session';
  const session =
    open === null ? '' : open ? ` The ${candle} is still open.` : ' The market is closed right now, so this is the last session\u2019s price.';
  return <>{STATUS_DESCRIPTIONS[status]}{session}</>;
}
