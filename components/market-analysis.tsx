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
  marketStatus 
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
          {assetName} is currently trading at {formatPrice(currentPrice)}. 
          The previous daily close was {formatPrice(prevClose)}. 
          {getStatusDescription()} 
          The session state is determined by comparing the current price to the previous daily close. 
          A bullish session indicates the price is above the previous close, a bearish session indicates it is below, 
          and a flat session indicates minimal change within 0.1%. Daily Close values are calculated using official market settlement rules — see our{' '}
          <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">
            methodology
          </Link>.
        </p>
      </div>

      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="market-structure">
          <AccordionTrigger className="text-white">
            {assetType === 'crypto' ? 'UTC Daily Close & 24h Market Structure' : 'Exchange Close vs Daily Settlement'}
          </AccordionTrigger>
          <AccordionContent>
            {assetType === 'crypto' ? (
              <div className="text-neutral-400 space-y-2">
                <p>
                  Cryptocurrency markets operate 24 hours a day, 365 days a year. The daily close is defined as the price at 00:00 UTC, 
                  which marks the beginning of a new trading day in UTC time.
                </p>
                <p>
                  The previous daily close represents the most recent fully completed UTC trading day. This value is calculated from 
                  daily candle data that aligns with UTC boundaries. The current session state compares the current price to this 
                  UTC daily close value.
                </p>
                <p>
                  Market structure in cryptocurrency follows a continuous 24-hour cycle, with each day resetting at midnight UTC. 
                  This differs from traditional markets that have specific trading hours and exchange closures.
                </p>
              </div>
            ) : (
              <div className="text-neutral-400 space-y-2">
                <p>
                  Traditional markets like stocks and indices have defined trading hours and exchange closures. 
                  The previous daily close represents the official closing price from the most recent trading session.
                </p>
                <p>
                  For {assetName === 'S&P 500' ? 'the S&P 500 index' : 'the Dollar Index'}, the daily close occurs at the end of 
                  regular trading hours. The previous daily close is the static closing value from the last completed trading day, 
                  which is used as the reference point for determining the current session state.
                </p>
                <p>
                  Daily settlement occurs after market close, and the previous close value remains fixed until the next trading session begins. 
                  This differs from cryptocurrency markets which operate continuously without daily closures.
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
                  The current price is more than 0.1% above the previous daily close. This indicates upward price movement 
                  relative to the previous close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Bearish Session</p>
                <p>
                  The current price is more than 0.1% below the previous daily close. This indicates downward price movement 
                  relative to the previous close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Flat Session</p>
                <p>
                  The current price is within 0.1% of the previous daily close (between -0.1% and +0.1%). This indicates 
                  minimal price change relative to the previous close, suggesting consolidation or stability.
                </p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}






