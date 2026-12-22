'use client';

import { useEffect, useState } from 'react';
import { formatTargetTime, getCountdown, type AssetType } from '@/lib/timer';

const OTHER_MARKETS: { label: string; assetType: AssetType; description: string }[] = [
  { label: 'Stocks (NYSE)', assetType: 'stock', description: 'Last regular-session close of the week, holiday aware' },
  { label: 'Futures & FX', assetType: 'commodity', description: 'Usually Friday 5 PM ET, holiday aware (gold, oil, DXY)' },
];

/** Next weekly close for stocks and futures, which end the week on Friday rather than Sunday UTC. */
export function OtherMarketWeeklyCloses() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <section className="mb-8" aria-labelledby="other-weekly-closes">
      <h2 id="other-weekly-closes" className="text-xl md:text-2xl font-bold text-white mb-3">
        Stocks and futures weekly close
      </h2>
      <div className="grid gap-3 md:grid-cols-2">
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
    </section>
  );
}
