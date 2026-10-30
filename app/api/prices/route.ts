import { NextResponse } from 'next/server';
import { ASSET_MAP, getQuote } from '@/lib/data';
import type { QuoteSource } from '@/lib/types';

// Live prices for every asset, polled by the browser about once a minute (see components/live-prices.tsx).
// Vercel's CDN caches the response for 30s, so upstream source calls don't grow with visitors.
export const dynamic = 'force-dynamic';

// Quotes older than this are fetched fresh instead of served from the data cache. With the 30s CDN cache
// and the browser polling every 60s, a visitor's prices are at most about a minute and a half old.
const MAX_QUOTE_AGE_MS = 45_000;

export interface LivePriceQuote {
  price: number;
  prevClose: number | null;
  source: QuoteSource;
  asOf: number;
  marketTime: number;
}

export async function GET() {
  const entries = await Promise.all(
    Object.values(ASSET_MAP).map(async (asset) => {
      const quote = await getQuote(asset.symbol, asset.type === 'crypto', MAX_QUOTE_AGE_MS);
      if (!quote) return null;
      const live: LivePriceQuote = {
        price: quote.price,
        prevClose: quote.prevClose,
        source: quote.source,
        asOf: quote.asOf,
        marketTime: quote.marketTime ?? quote.asOf,
      };
      return [asset.slug, live] as const;
    })
  );

  return NextResponse.json(
    { generatedAt: Date.now(), quotes: Object.fromEntries(entries.filter((entry) => entry !== null)) },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=30',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
