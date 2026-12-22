import { NextResponse } from 'next/server';
import { cacheUntilClose } from '@/lib/close-day';
import { getPeriodCloses } from '@/lib/close-history';
import { ASSET_MAP, getQuote } from '@/lib/data';
import type { PeriodCloses } from '@/lib/period-close';
import type { QuoteSource } from '@/lib/types';

// Prices for every asset, polled by the browser every 5 minutes while a tab is visible (see
// components/live-prices.tsx). Quotes come from the 15-minute data cache and the CDN caches this response
// for 5 minutes (never past the daily close), so neither CPU time nor cache writes grow with visitors or with tabs left open.
// (It used to bypass the cache for any quote older than 45s, which hit every upstream source for every
// asset about once a minute, around the clock, and blew through the Hobby CPU and ISR write limits.)
export const dynamic = 'force-dynamic';

export interface LivePriceQuote {
  price: number;
  prevClose: number | null;
  source: QuoteSource;
  asOf: number;
  marketTime: number;
  // Crypto only: newest weekly and monthly closes, so open tabs roll over at 00:00 UTC without a reload
  periodCloses?: PeriodCloses | null;
}

export async function GET() {
  const entries = await Promise.all(
    Object.values(ASSET_MAP).map(async (asset) => {
      const isCrypto = asset.type === 'crypto';
      const [quote, periodCloses] = await Promise.all([
        getQuote(asset.symbol, isCrypto),
        isCrypto ? getPeriodCloses(asset) : undefined,
      ]);
      if (!quote) return null;
      const live: LivePriceQuote = {
        price: quote.price,
        prevClose: quote.prevClose,
        source: quote.source,
        asOf: quote.asOf,
        marketTime: quote.marketTime ?? quote.asOf,
        periodCloses,
      };
      return [asset.slug, live] as const;
    })
  );

  return NextResponse.json(
    { generatedAt: Date.now(), quotes: Object.fromEntries(entries.filter((entry) => entry !== null)) },
    {
      headers: {
        'Cache-Control': cacheUntilClose(300, 600),
        'X-Robots-Tag': 'noindex, nofollow',
      },
    }
  );
}
