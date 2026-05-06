'use client';

import { useEffect, useState } from 'react';
import { AssetType, formatTargetTime, getNextWeeklyClose } from '@/lib/timer';

type MarketDefinition = {
  label: string;
  assetType: AssetType;
  timezone: 'UTC' | 'America/New_York';
  description: string;
};

const marketDefinitions: MarketDefinition[] = [
  {
    label: 'Crypto',
    assetType: 'crypto',
    timezone: 'UTC',
    description: 'Common UTC weekly candle boundary',
  },
  {
    label: 'Stocks',
    assetType: 'stock',
    timezone: 'America/New_York',
    description: 'Typical Friday regular-session close',
  },
  {
    label: 'Forex / Macro',
    assetType: 'forex',
    timezone: 'America/New_York',
    description: 'Typical Friday FX-style weekly close',
  },
];

function getTimeParts(target: Date, now: number) {
  const secondsRemaining = Math.max(0, Math.floor((target.getTime() - now) / 1000));

  return {
    days: Math.floor(secondsRemaining / 86400),
    hours: Math.floor((secondsRemaining % 86400) / 3600),
    minutes: Math.floor((secondsRemaining % 3600) / 60),
    seconds: secondsRemaining % 60,
  };
}

function formatUnit(value: number) {
  return value.toString().padStart(2, '0');
}

export function WeeklyCloseTimer() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const firstTick = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(firstTick);
      window.clearInterval(interval);
    };
  }, []);

  const cryptoTarget = now === null ? null : getNextWeeklyClose('crypto');
  const timeParts = cryptoTarget && now !== null ? getTimeParts(cryptoTarget, now) : null;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-6 mb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 mb-2">
        Live countdown
      </p>
      <h2 className="text-2xl font-bold text-white mb-3">Next Crypto Weekly Close</h2>
      <p className="text-neutral-400 leading-relaxed mb-6">
        Crypto trades 24/7, so DailyClose tracks the crypto weekly close at the end of the UTC week.
      </p>

      <div className="grid grid-cols-4 gap-3 mb-4" aria-label="Countdown to next crypto weekly close">
        {[
          ['Days', timeParts?.days],
          ['Hours', timeParts?.hours],
          ['Minutes', timeParts?.minutes],
          ['Seconds', timeParts?.seconds],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-neutral-800 bg-black/40 p-3 text-center">
            <div className="text-3xl font-mono font-bold tabular-nums text-white">
              {typeof value === 'number' ? formatUnit(value) : '--'}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wide text-neutral-500">
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="text-sm text-neutral-400 mb-6">
        {cryptoTarget ? (
          <>Next crypto weekly close: {formatTargetTime(cryptoTarget, 'UTC', true)}</>
        ) : (
          <>Loading next crypto weekly close...</>
        )}
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        {marketDefinitions.map((market) => {
          const target = now === null ? null : getNextWeeklyClose(market.assetType);

          return (
            <div key={market.label} className="rounded-lg border border-neutral-800 bg-black/30 p-4">
              <h3 className="text-sm font-semibold text-white mb-1">{market.label}</h3>
              <p className="text-xs text-neutral-500 mb-3">{market.description}</p>
              <p className="text-sm font-mono text-neutral-300">
                {target ? formatTargetTime(target, market.timezone, true) : '--'}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
