'use client';

import { useEffect, useState } from 'react';
import { formatTargetTime, getCountdown, type AssetType } from '@/lib/timer';
import { CryptoCloseCountdown } from './crypto-close-countdown';

const OTHER_MARKETS: { label: string; assetType: AssetType; description: string }[] = [
  { label: 'Stocks (NYSE)', assetType: 'stock', description: 'Last regular-session close of the week, holiday aware' },
  { label: 'Futures & FX', assetType: 'commodity', description: 'Friday 5 PM ET session close (gold, oil, DXY)' },
];

function OtherMarketWeeklyCloses() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <div className="mt-6 grid gap-3 md:grid-cols-2">
      {OTHER_MARKETS.map((market) => {
        const countdown = mounted ? getCountdown(market.assetType, 'weekly') : null;
        return (
          <div key={market.label} className="rounded-lg border border-neutral-800 bg-black/30 p-4">
            <h3 className="text-sm font-semibold text-white mb-1">{market.label}</h3>
            <p className="text-xs text-neutral-500 mb-3">{market.description}</p>
            <p className="text-sm font-mono text-neutral-300">
              {countdown ? formatTargetTime(countdown.target, countdown.timeZone, true) : '--'}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function WeeklyCloseTimer() {
  return (
    <CryptoCloseCountdown
      kind="weekly"
      title="Next Bitcoin & Crypto Weekly Close"
      description="The crypto weekly candle closes at 00:00 UTC on Monday, the end of Sunday in UTC."
    >
      <OtherMarketWeeklyCloses />
    </CryptoCloseCountdown>
  );
}
