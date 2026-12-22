const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';
const MAX_ATTEMPTS = 4;

/**
 * GET from the Coinbase Exchange public API. Right after a daily close every coin's price and history load at
 * once, which can hit Coinbase's per-second limit, so a 429 waits briefly and tries again.
 */
export async function fetchCoinbase(path: string, label: string, timeoutMs: number, retryDelayMs = 500): Promise<unknown> {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(`https://api.exchange.coinbase.com${path}`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });
    if (res.ok) return res.json();
    if (res.status !== 429 || attempt === MAX_ATTEMPTS) throw new Error(`${label} HTTP ${res.status}`);
    // Random spread, so the refused requests don't all come back at the same moment.
    await new Promise((resolve) => setTimeout(resolve, retryDelayMs * attempt * (1 + Math.random())));
  }
}
