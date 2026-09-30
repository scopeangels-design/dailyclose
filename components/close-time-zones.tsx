'use client';

import { useEffect, useState } from 'react';
import { getNextCryptoClose, type CryptoCloseKind } from '@/lib/timer';

// Zones ordered by where DailyClose visitors come from.
const ZONES = [
  { city: 'New York (ET)', timeZone: 'America/New_York' },
  { city: 'Los Angeles (PT)', timeZone: 'America/Los_Angeles' },
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'Amsterdam / Berlin', timeZone: 'Europe/Berlin' },
  { city: 'Dubai', timeZone: 'Asia/Dubai' },
  { city: 'Singapore', timeZone: 'Asia/Singapore' },
  { city: 'Sydney', timeZone: 'Australia/Sydney' },
  { city: 'UTC', timeZone: 'UTC' },
];

// Built from parts so server and browser render identical strings (ICU spacing differs).
function formatInZone(date: Date, timeZone: string): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value])
  );
  return `${parts.weekday}, ${parts.month} ${parts.day} · ${parts.hour}:${parts.minute} ${parts.dayPeriod}`;
}

interface CloseTimeZonesProps {
  kind: CryptoCloseKind;
  // Server-computed next close, so the table is in the HTML search engines see.
  initialTargetIso: string;
  title: string;
}

export function CloseTimeZones({ kind, initialTargetIso, title }: CloseTimeZonesProps) {
  const [target, setTarget] = useState(() => new Date(initialTargetIso));
  const [local, setLocal] = useState<{ timeZone: string; text: string } | null>(null);

  useEffect(() => {
    const update = () => {
      const next = getNextCryptoClose(kind);
      setTarget(next);
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setLocal({ timeZone, text: formatInZone(next, timeZone) });
    };
    const initial = window.setTimeout(update, 0);
    const interval = window.setInterval(update, 60_000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(interval);
    };
  }, [kind]);

  return (
    <section className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-5 md:p-6 mb-8" aria-labelledby={`${kind}-zones`}>
      <h2 id={`${kind}-zones`} className="text-xl md:text-2xl font-bold text-white mb-4">
        {title}
      </h2>
      {local && (
        <div className="mb-4 rounded-lg border border-blue-500/30 bg-blue-500/10 p-4">
          <div className="text-xs uppercase tracking-wide text-blue-300 mb-1">Your time ({local.timeZone.replace(/_/g, ' ')})</div>
          <div className="text-lg font-semibold text-white">{local.text}</div>
        </div>
      )}
      <table className="w-full text-sm">
        <tbody>
          {ZONES.map((zone) => (
            <tr key={zone.timeZone} className="border-t border-neutral-800 first:border-t-0">
              <th scope="row" className="py-2 pr-4 text-left font-normal text-neutral-400">
                {zone.city}
              </th>
              <td className="py-2 text-right font-mono text-neutral-200">{formatInZone(target, zone.timeZone)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
