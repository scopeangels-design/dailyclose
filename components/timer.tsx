'use client';

import { useEffect, useState } from 'react';
import { getTimer, AssetType } from '@/lib/timer';

interface TimerProps {
  assetType: AssetType;
  className?: string;
  showLabel?: boolean;
}

export function Timer({ assetType, className = '', showLabel = false }: TimerProps) {
  const [mounted, setMounted] = useState(false);
  const [timer, setTimer] = useState(() => {
    // Return placeholder values on initial render to prevent hydration mismatch
    return { hours: 0, minutes: 0, seconds: 0 };
  });

  useEffect(() => {
    // Mark as mounted and set initial timer value
    setMounted(true);
    setTimer(getTimer(assetType));

    // Start interval after mount
    const interval = setInterval(() => {
      setTimer(getTimer(assetType));
    }, 1000);

    return () => clearInterval(interval);
  }, [assetType]);

  const getLabel = () => {
    if (assetType === 'crypto') {
      return 'Time until Daily Close (UTC)';
    } else {
      return 'Time until NYSE Close';
    }
  };

  const formatCompactTime = () => {
    // Show placeholder until mounted
    if (!mounted) {
      return '—';
    }

    const parts: string[] = [];
    if (timer.hours > 0) {
      parts.push(`${timer.hours}h`);
    }
    if (timer.minutes > 0 || timer.hours > 0) {
      parts.push(`${timer.minutes}m`);
    }
    parts.push(`${timer.seconds}s`);
    return parts.join(' ');
  };

  return (
    <div className={className}>
      {showLabel && (
        <div className="text-sm text-neutral-400 mb-2">{getLabel()}</div>
      )}
      <div className="text-4xl font-mono font-bold tabular-nums text-white">
        {formatCompactTime()}
      </div>
    </div>
  );
}

