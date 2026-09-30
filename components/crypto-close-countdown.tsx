'use client';

import { useEffect, useState } from 'react';
import { formatTargetTime, getNextCryptoClose, type CryptoCloseKind } from '@/lib/timer';

function getTimeParts(target: Date, now: number) {
  const secondsRemaining = Math.max(0, Math.floor((target.getTime() - now) / 1000));

  return {
    days: Math.floor(secondsRemaining / 86400),
    hours: Math.floor((secondsRemaining % 86400) / 3600),
    minutes: Math.floor((secondsRemaining % 3600) / 60),
    seconds: secondsRemaining % 60,
  };
}

interface CryptoCloseCountdownProps {
  kind: CryptoCloseKind;
  title: string;
  description?: string;
  children?: React.ReactNode;
}

/** Days/hours/minutes/seconds countdown to the next crypto UTC close of the given kind. */
export function CryptoCloseCountdown({ kind, title, description, children }: CryptoCloseCountdownProps) {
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

  const target = now === null ? null : getNextCryptoClose(kind, new Date(now));
  const timeParts = target && now !== null ? getTimeParts(target, now) : null;

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-5 md:p-6 mb-8">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 mb-2">
        Live countdown
      </p>
      <h2 className="text-2xl font-bold text-white mb-3">{title}</h2>
      {description && <p className="text-neutral-400 leading-relaxed mb-6">{description}</p>}

      <div className="grid grid-cols-4 gap-3 mb-4" aria-label={title}>
        {[
          ['Days', timeParts?.days],
          ['Hours', timeParts?.hours],
          ['Minutes', timeParts?.minutes],
          ['Seconds', timeParts?.seconds],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-neutral-800 bg-black/40 p-3 text-center">
            <div className="text-2xl md:text-3xl font-mono font-bold tabular-nums text-white">
              {typeof value === 'number' ? value.toString().padStart(2, '0') : '--'}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wide text-neutral-500">
              {label}
            </div>
          </div>
        ))}
      </div>

      <div className="text-sm text-neutral-400">
        {target ? <>Next close: {formatTargetTime(target, 'UTC', true)}</> : <>Loading next close...</>}
      </div>
      {children}
    </section>
  );
}
