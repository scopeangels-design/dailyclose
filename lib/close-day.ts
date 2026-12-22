// When a new crypto daily close becomes "the last close" on the site. Safe to import in client components.
const DAY_MS = 86_400_000;

// Wait this long after 00:00 UTC so Coinbase has written the final price of the candle that just closed.
export const CLOSE_SETTLE_MS = 60_000;

/** UTC day ('yyyy-MM-dd') whose candle is open, switching one minute after 00:00 UTC. Its previous day is the last close. */
export function getCloseDay(now: number = Date.now()): string {
  return new Date(now - CLOSE_SETTLE_MS).toISOString().slice(0, 10);
}

export function previousDay(day: string): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) - DAY_MS).toISOString().slice(0, 10);
}

/** Milliseconds until getCloseDay() moves to the next day. */
export function msUntilNextCloseDay(now: number = Date.now()): number {
  return DAY_MS - ((now - CLOSE_SETTLE_MS) % DAY_MS);
}

/** CDN cache header that never lets a response from before the daily close be served after it. */
export function cacheUntilClose(maxAgeSec: number, staleSec: number, now: number = Date.now()): string {
  const left = Math.max(1, Math.floor(msUntilNextCloseDay(now) / 1000));
  const maxAge = Math.min(maxAgeSec, left);
  return `public, s-maxage=${maxAge}, stale-while-revalidate=${Math.min(staleSec, left - maxAge)}`;
}
