import { AssetType } from '@/lib/timer';
import { SessionTheme } from '@/lib/theme';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import Link from 'next/link';

interface MarketAnalysisProps {
  assetName: string;
  assetType: AssetType;
  currentPrice: number | null;
  prevClose: number | null;
  marketStatus: SessionTheme;
}

export function MarketAnalysis({
  assetName,
  assetType,
  currentPrice,
  prevClose,
  marketStatus,
}: MarketAnalysisProps) {
  const formatPrice = (value: number | null) => {
    if (value === null) return 'unavailable';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const getStatusDescription = () => {
    switch (marketStatus) {
      case 'bullish':
        return 'The current price is above the previous daily close by more than 0.1%.';
      case 'bearish':
        return 'The current price is below the previous daily close by more than 0.1%.';
      case 'flat':
        return 'The current price is within 0.1% of the previous daily close.';
    }
  };

  return (
    <div className="mt-8 space-y-6">
      <div className="prose prose-invert max-w-none">
        <p className="text-neutral-400 leading-relaxed">
          {assetName} is currently trading at {formatPrice(currentPrice)}. The previous daily close shown on this
          page is {formatPrice(prevClose)}. {getStatusDescription()} The session state is determined by comparing the
          current price to the provider previous close. A bullish session indicates the price is above the previous
          close, a bearish session indicates it is below, and a flat session indicates minimal change within 0.1%.
          See our{' '}
          <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">
            methodology
          </Link>{' '}
          for the current data-provider caveat.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="market-structure">
          <AccordionTrigger className="text-white">
            {assetType === 'crypto' ? 'UTC Daily Close & 24h Market Structure' : 'Market Close & Daily Settlement Caveats'}
          </AccordionTrigger>
          <AccordionContent>
            {assetType === 'crypto' ? (
              <div className="text-neutral-400 space-y-2">
                <p>
                  Cryptocurrency markets operate 24 hours a day, 365 days a year. The daily close is commonly tracked
                  at 00:00 UTC, which marks the beginning of a new trading day in UTC time.
                </p>
                <p>
                  The previous close shown on DailyClose currently comes from the configured market data provider. The
                  current session state compares current price to that provider previous close value.
                </p>
                <p>
                  Market structure in cryptocurrency follows a continuous 24-hour cycle. This differs from traditional
                  markets that have specific trading hours and exchange closures.
                </p>
              </div>
            ) : (
              <div className="text-neutral-400 space-y-2">
                <p>
                  Traditional markets like stocks and indices have defined trading hours and exchange closures. The
                  previous close value represents the market data provider&apos;s prior completed close reference.
                </p>
                <p>
                  Daily close timing can depend on the asset, exchange, session, and data convention. The provider
                  previous close value is used as the reference point for determining the current session state.
                </p>
                <p>
                  After-hours prices can differ from the regular-session close. Weekend and holiday calendars can also
                  affect when the next close updates.
                </p>
              </div>
            )}
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="session-states">
          <AccordionTrigger className="text-white">Session State Definitions</AccordionTrigger>
          <AccordionContent>
            <div className="text-neutral-400 space-y-3">
              <div>
                <p className="font-semibold text-white mb-1">Bullish Session</p>
                <p>
                  The current price is more than 0.1% above the previous daily close. This indicates upward price
                  movement relative to the previous close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Bearish Session</p>
                <p>
                  The current price is more than 0.1% below the previous daily close. This indicates downward price
                  movement relative to the previous close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Flat Session</p>
                <p>
                  The current price is within 0.1% of the previous daily close. This indicates minimal price change
                  relative to the previous close.
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
