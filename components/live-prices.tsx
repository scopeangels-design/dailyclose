'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { LivePriceQuote } from '@/app/api/prices/route';
import { msUntilNextCloseDay } from '@/lib/close-day';

const POLL_INTERVAL_MS = 5 * 60_000;
// Quotes are cached up to 15 minutes server-side plus 5 minutes at the CDN, so a quote older than this
// means every source failed; cards show a delayed-data note.
const STALE_AFTER_MS = 30 * 60_000;

export interface LiveQuote extends LivePriceQuote {
  stale: boolean;
}

interface LivePricesContextValue {
  quotes: Record<string, LiveQuote>;
  subscribe: () => () => void;
}

const LivePricesContext = createContext<LivePricesContextValue | null>(null);

/**
 * Keeps prices current in the browser. Pages are cached HTML that can be hours old for the first visitor
 * after a quiet period, so price components fetch /api/prices on mount and then every 5 minutes while visible,
 * plus once right after each crypto daily close.
 * Polling only runs while at least one price component is on the page.
 */
export function LivePricesProvider({ children }: { children: React.ReactNode }) {
  const [quotes, setQuotes] = useState<Record<string, LiveQuote>>({});
  const [subscribers, setSubscribers] = useState(0);
  const active = subscribers > 0;

  const subscribe = useCallback(() => {
    setSubscribers((count) => count + 1);
    return () => setSubscribers((count) => count - 1);
  }, []);

  useEffect(() => {
    if (!active) return;
    let cancelled = false;

    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/prices');
        if (!res.ok) return;
        const data = (await res.json()) as { quotes?: Record<string, LivePriceQuote> };
        if (cancelled || !data.quotes) return;
        const now = Date.now();
        setQuotes(
          Object.fromEntries(
            Object.entries(data.quotes).map(([slug, quote]) => [slug, { ...quote, stale: now - quote.asOf > STALE_AFTER_MS }])
          )
        );
      } catch {
        // Keep showing the last prices; the next poll retries.
      }
    };

    const onVisibilityChange = () => {
      if (!document.hidden) load();
    };

    // The new daily close is available about a minute after 00:00 UTC; spread open tabs over 10 seconds.
    let closeTimeout: number;
    const scheduleCloseRefresh = () => {
      closeTimeout = window.setTimeout(() => {
        load();
        scheduleCloseRefresh();
      }, msUntilNextCloseDay() + 2000 + Math.random() * 10_000);
    };

    load();
    scheduleCloseRefresh();
    const interval = window.setInterval(load, POLL_INTERVAL_MS);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.clearTimeout(closeTimeout);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [active]);

  const value = useMemo(() => ({ quotes, subscribe }), [quotes, subscribe]);
  return <LivePricesContext.Provider value={value}>{children}</LivePricesContext.Provider>;
}

/** Latest live quote for an asset page slug, or null until the first poll returns. */
export function useLiveQuote(slug?: string): LiveQuote | null {
  const context = useContext(LivePricesContext);
  const subscribe = context?.subscribe;

  useEffect(() => {
    if (!subscribe || !slug) return;
    return subscribe();
  }, [subscribe, slug]);

  return slug && context ? context.quotes[slug] ?? null : null;
}

/** "as of 4:00 PM EDT" in the visitor's own time zone, with the date when it isn't today. */
export function AsOfTime({ time, className }: { time?: number; className?: string }) {
  const [text, setText] = useState<string | null>(null);

  useEffect(() => {
    if (!time) return;
    const update = () => {
      const date = new Date(time);
      const isToday = date.toDateString() === new Date().toDateString();
      const clock = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });
      setText(isToday ? clock : `${date.toLocaleDateString([], { month: 'short', day: 'numeric' })}, ${clock}`);
    };
    // Rendered only in the browser: the server doesn't know the visitor's time zone.
    const timeout = window.setTimeout(update, 0);
    return () => window.clearTimeout(timeout);
  }, [time]);

  if (!text) return null;
  return <span className={className}>as of {text}</span>;
}
