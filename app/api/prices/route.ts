import { NextResponse } from 'next/server';
import { ASSET_MAP, getQuote } from '@/lib/data';
import type { QuoteSource } from '@/lib/types';

// Prices for every asset, polled by the browser every 5 minutes while a tab is visible (see
// components/live-prices.tsx). Quotes come from the 15-minute data cache and the CDN caches this response
// for 5 minutes, so neither CPU time nor cache writes grow with visitors or with tabs left open.
// (It used to bypass the cache for any quote older than 45s, which hit every upstream source for every
// asset about once a minute, around the clock, and blew through the Hobby CPU and ISR write limits.)
export const dynamic = 'force-dynamic';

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
      const quote = await getQuote(asset.symbol, asset.type === 'crypto');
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
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
