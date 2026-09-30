'use client';

import { useEffect, useState } from 'react';
import { getCountdown, formatTargetTime, AssetType, Timeframe } from '@/lib/timer';

interface TimerProps {
  assetType: AssetType;
  timeframe?: Timeframe;
  className?: string;
  showLabel?: boolean;
  // Show the target moment under the countdown, e.g. 'Wed 09:30 ET'
  showTarget?: boolean;
  size?: 'default' | 'compact';
}

const PLACEHOLDER_LABELS: Record<Timeframe, string> = {
  daily: 'Time until Daily Close',
  weekly: 'Time until Weekly Close',
  monthly: 'Time until Monthly Close',
};

function formatRemaining(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(' ');
}

export function Timer({
  assetType,
  timeframe = 'daily',
  className = '',
  showLabel = false,
  showTarget = false,
  size = 'default',
}: TimerProps) {
  // Null until mounted so server and client render the same placeholder.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const initialTick = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);

    return () => {
      window.clearTimeout(initialTick);
      window.clearInterval(interval);
    };
  }, []);

  // Recomputed every tick so the countdown rolls over to the next open/close by itself.
  const countdown = now === null ? null : getCountdown(assetType, timeframe, new Date(now));

  return (
    <div className={className}>
      {showLabel && (
        <div className={`${size === 'compact' ? 'text-xs mb-1.5' : 'text-sm mb-2'} text-neutral-400`}>
          {countdown?.label ?? PLACEHOLDER_LABELS[timeframe]}
        </div>
      )}
      <div className={`${size === 'compact' ? 'text-[34px]' : 'text-4xl'} font-mono font-bold tabular-nums text-white`}>
        {countdown && now !== null ? formatRemaining(countdown.target.getTime() - now) : '--'}
      </div>
      {showTarget && countdown && (
        <div className={`text-xs text-neutral-500 ${size === 'compact' ? 'mt-1' : 'mt-[8px]'}`}>
          {formatTargetTime(countdown.target, countdown.timeZone, timeframe === 'monthly')}
        </div>
      )}
    </div>
  );
}
