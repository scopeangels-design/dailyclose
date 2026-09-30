import { NextResponse } from 'next/server';

// TEMPORARY: verifies the free data sources are not rate-limited from Vercel's servers.
// Disabled in production; delete once the preview check has passed.
export const dynamic = 'force-dynamic';

const UA = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';
const YAHOO = ['BTC-USD', 'ETH-USD', 'SOL-USD', 'ADA-USD', 'XRP-USD', 'LINK-USD', 'BNB-USD', 'DOGE-USD', 'NVDA', 'TSLA', 'MSFT', 'AAPL', 'GOOGL', 'AMZN', 'META', 'SPY', 'DX-Y.NYB', 'GC=F', 'SI=F', 'CL=F', '^TNX', '^VIX'];
const COINBASE = ['BTC-USD', 'ETH-USD', 'SOL-USD', 'ADA-USD', 'XRP-USD', 'LINK-USD', 'BNB-USD', 'DOGE-USD'];
const RSS = ['https://cointelegraph.com/rss', 'https://decrypt.co/feed', 'https://www.cnbc.com/id/10000664/device/rss/rss.html'];

async function statuses(urls: string[]) {
  const started = Date.now();
  const codes = await Promise.all(
    urls.map(async (url) => {
      try {
        const res = await fetch(url, { cache: 'no-store', headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(8000) });
        return String(res.status);
      } catch {
        return 'ERR';
      }
    })
  );
  const tally = codes.reduce<Record<string, number>>((acc, code) => ({ ...acc, [code]: (acc[code] ?? 0) + 1 }), {});
  return { tally, ms: Date.now() - started };
}

export async function GET() {
  if (process.env.VERCEL_ENV === 'production') {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const yahooUrls = YAHOO.map((s) => `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(s)}?range=1d&interval=1d`);
  const coinbaseUrls = COINBASE.map((s) => `https://api.exchange.coinbase.com/products/${s}/candles?granularity=86400`);

  const results: Record<string, unknown> = { region: process.env.VERCEL_REGION ?? 'local' };
  // 3 back-to-back rounds = 3x the load of one full cache refresh.
  for (let round = 1; round <= 3; round++) {
    results[`yahoo_round_${round}`] = await statuses(yahooUrls);
    results[`coinbase_round_${round}`] = await statuses(coinbaseUrls);
  }
  results.yahoo_burst_66 = await statuses([...yahooUrls, ...yahooUrls, ...yahooUrls]);
  results.rss = await statuses(RSS);

  return NextResponse.json(results, { headers: { 'X-Robots-Tag': 'noindex, nofollow' } });
}
