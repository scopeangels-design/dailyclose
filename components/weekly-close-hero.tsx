'use client';

import { useEffect, useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { getNextCryptoClose } from '@/lib/timer';
import { addDays, periodKey, previousPeriodKey, tradingDate, type PeriodCloses } from '@/lib/period-close';
import { formatAssetValue, formatChangePct } from '@/lib/format';
import { getSessionTheme, getThemeClasses } from '@/lib/theme';
import { googleCalendarUrl } from '@/lib/calendar';
import { useLiveQuote } from './live-prices';

const BTC_SLUG = 'bitcoin-daily-close';

interface WeeklyCloseHeroProps {
  // Server-rendered BTC quote; replaced by the live quote once /api/prices answers
  initialPrice: number | null;
  initialMarketTime: number | null;
  periodCloses: PeriodCloses | null;
  // Shown until the browser knows the visitor's time zone, e.g. "Sunday 7 PM ET"
  fallbackCloseText: string;
  // Server-computed next close, for the calendar link before the countdown starts
  nextCloseIso: string;
}

function countdownParts(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [
    ['Days', Math.floor(total / 86400)],
    ['Hours', Math.floor((total % 86400) / 3600)],
    ['Min', Math.floor((total % 3600) / 60)],
    ['Sec', total % 60],
  ] as const;
}

function formatLocalClose(date: Date): string {
  return date.toLocaleString([], { weekday: 'long', hour: 'numeric', minute: '2-digit' });
}

/** Above-the-fold answer for the weekly close: countdown, local time, last week's close and this week so far. */
export function WeeklyCloseHero({
  initialPrice,
  initialMarketTime,
  periodCloses: initialPeriodCloses,
  fallbackCloseText,
  nextCloseIso,
}: WeeklyCloseHeroProps) {
  const live = useLiveQuote(BTC_SLUG);
  const price = live?.price ?? initialPrice;
  const marketTime = live?.marketTime ?? initialMarketTime;
  const periodCloses = live?.periodCloses ?? initialPeriodCloses;

  // Null until mounted so server and browser render the same placeholder.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = window.setTimeout(tick, 0);
    const interval = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(interval);
    };
  }, []);

  const target = now === null ? null : getNextCryptoClose('weekly', new Date(now));

  // Last week's close is the week before the one the current price belongs to (the same rule as the homepage).
  const lastWeek = marketTime ? previousPeriodKey(periodKey(tradingDate(marketTime, 'crypto'), 'weekly'), 'weekly') : null;
  const lastWeekClose = periodCloses?.weekly.find((row) => row.period === lastWeek)?.close ?? null;
  // The weekly candle ends with Sunday's daily candle (week key is its Monday).
  const lastWeekDate = lastWeek && lastWeekClose !== null ? addDays(lastWeek, 6) : null;
  const changePct = price !== null && lastWeekClose ? ((price - lastWeekClose) / lastWeekClose) * 100 : null;
  const theme = getThemeClasses(getSessionTheme(price, lastWeekClose));
  const direction = changePct === null ? null : changePct > 0.1 ? 'above' : changePct < -0.1 ? 'below' : 'near';

  return (
    <section
      className="rounded-xl border border-neutral-800 bg-neutral-950/90 p-4 md:p-6 mb-6"
      aria-label="Next Bitcoin weekly close"
      data-track-section="weekly-hero"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-400 mb-3">Next weekly close in</p>

      <div className="grid grid-cols-4 gap-2 md:gap-3">
        {countdownParts(target && now !== null ? target.getTime() - now : 0).map(([label, value]) => (
          <div key={label} className="rounded-lg border border-neutral-800 bg-black/40 py-2 md:py-3 text-center">
            <div className="text-[28px] md:text-4xl font-mono font-bold tabular-nums leading-none text-white">
              {target ? value.toString().padStart(2, '0') : '--'}
            </div>
            <div className="mt-1 text-[11px] uppercase tracking-wide text-neutral-500">{label}</div>
          </div>
        ))}
      </div>

      <p className="mt-3 text-base text-white">
        <span className="font-semibold">{target ? formatLocalClose(target) : fallbackCloseText}</span>
        <span className="text-neutral-400"> {target ? 'your time' : ''} · 00:00 UTC Monday</span>
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 border-t border-neutral-800 pt-4">
        <div>
          <div className="text-xs text-neutral-400">Last week&apos;s close</div>
          <div className="text-xl md:text-2xl font-bold text-white tabular-nums">
            {lastWeekClose !== null ? formatAssetValue(lastWeekClose) : '--'}
          </div>
          {lastWeekDate && (
            <div className="text-xs text-neutral-500">
              {new Date(`${lastWeekDate}T00:00:00Z`).toLocaleDateString('en-US', {
                timeZone: 'UTC',
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}{' '}
              candle, BTC-USD
            </div>
          )}
        </div>
        <div>
          <div className="text-xs text-neutral-400">This week so far</div>
          <div className="text-xl md:text-2xl font-bold text-white tabular-nums">
            {price !== null ? formatAssetValue(price) : '--'}
          </div>
          <div className={`text-sm font-semibold ${theme.accent}`}>
            {changePct !== null ? formatChangePct(changePct) : 'Updating…'}
          </div>
        </div>
      </div>

      {direction && (
        <p className="mt-3 text-sm text-neutral-400">
          Bitcoin is {direction === 'near' ? 'near' : `${Math.abs(changePct!).toFixed(2)}% ${direction}`} last week&apos;s
          close. The weekly candle is still open, so this week&apos;s result is only decided at the close.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-neutral-800 pt-4">
        <span className="w-full text-sm text-neutral-300 sm:w-auto sm:mr-1">Get reminded every week:</span>
        <a
          href="/weekly-close/calendar.ics"
          data-track="add_to_calendar"
          data-track-item="ics"
          className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-2 text-sm font-semibold text-black hover:bg-neutral-200"
        >
          <CalendarPlus size={16} aria-hidden="true" />
          Add to calendar
        </a>
        <a
          href={googleCalendarUrl(target ?? new Date(nextCloseIso))}
          target="_blank"
          rel="noopener noreferrer"
          data-track="add_to_calendar"
          data-track-item="google"
          className="inline-flex items-center rounded-md border border-neutral-700 px-3 py-2 text-sm font-semibold text-white hover:bg-white/5"
        >
          Google Calendar
        </a>
      </div>
    </section>
  );
}
