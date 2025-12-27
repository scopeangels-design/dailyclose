'use client';

import { useEffect, useState } from 'react';
import { getTimer, AssetType } from '@/lib/timer';
import { differenceInSeconds } from 'date-fns';

interface TimerProps {
  assetType: AssetType;
  className?: string;
  showLabel?: boolean;
  targetDate?: Date;
  label?: string;
}

export function Timer({ 
  assetType, 
  className = '', 
  showLabel = false,
  targetDate,
  label,
}: TimerProps) {
  const [mounted, setMounted] = useState(false);
  const [timer, setTimer] = useState(() => {
    // Return placeholder values on initial render to prevent hydration mismatch
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  });
  const [isMarketClosed, setIsMarketClosed] = useState(false);

  useEffect(() => {
    // Mark as mounted and set initial timer value
    setMounted(true);
    
    const updateTimer = () => {
      if (targetDate) {
        // Use custom target date
        const now = new Date();
        const secondsRemaining = Math.max(0, differenceInSeconds(targetDate, now));
        const days = Math.floor(secondsRemaining / 86400);
        const hours = Math.floor((secondsRemaining % 86400) / 3600);
        const minutes = Math.floor((secondsRemaining % 3600) / 60);
        const seconds = secondsRemaining % 60;
        setTimer({ days, hours, minutes, seconds });
        // For custom target dates, assume market is open (this is for weekly/monthly)
        setIsMarketClosed(false);
      } else {
        // Use default asset type logic
        const timerResult = getTimer(assetType);
        const days = Math.floor(timerResult.hours / 24);
        const hours = timerResult.hours % 24;
        setTimer({
          days,
          hours,
          minutes: timerResult.minutes,
          seconds: timerResult.seconds,
        });
        setIsMarketClosed(timerResult.isMarketClosed);
      }
    };
    
    updateTimer();

    // Start interval after mount
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [assetType, targetDate]);

  const getLabel = () => {
    if (label) {
      return label;
    }
    if (assetType === 'crypto') {
      return 'Time until Daily Close (UTC)';
    } else {
      // Show "Open" if market is closed, "Close" if market is open
      return isMarketClosed ? 'Time until NYSE Open' : 'Time until NYSE Close';
    }
  };

  const formatCompactTime = () => {
    // Show placeholder until mounted
    if (!mounted) {
      return '—';
    }

    const parts: string[] = [];
    if (timer.days > 0) {
      parts.push(`${timer.days}d`);
    }
    if (timer.hours > 0 || timer.days > 0) {
      parts.push(`${timer.hours}h`);
    }
    if (timer.minutes > 0 || timer.hours > 0 || timer.days > 0) {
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

