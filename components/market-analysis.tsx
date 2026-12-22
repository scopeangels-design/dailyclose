import { AssetType } from '@/lib/timer';
import { SessionTheme } from '@/lib/theme';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { LiveStatusDescription, LiveValue } from './live-value';
import Link from 'next/link';

interface MarketAnalysisProps {
  assetName: string;
  assetType: AssetType;
  slug: string;
  currentPriceText: string;
  prevCloseText: string;
  marketStatus: SessionTheme;
}

export function MarketAnalysis({
  assetName,
  assetType,
  slug,
  currentPriceText,
  prevCloseText,
  marketStatus,
}: MarketAnalysisProps) {
  return (
    <div className="mt-8 space-y-6">
      <div className="prose prose-invert max-w-none">
        <p className="text-neutral-400 leading-relaxed">
          The latest {assetName} price is <LiveValue slug={slug} field="price" initialText={currentPriceText} />.
          The previous daily close shown on this page is{' '}
          <LiveValue slug={slug} field="prevClose" initialText={prevCloseText} />.{' '}
          <LiveStatusDescription slug={slug} assetType={assetType} initialStatus={marketStatus} /> The label on the
          card simply compares the current price with the previous close: above, below, or near (within 0.1%). It
          is not a forecast of where the price will close. See our{' '}
          <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">
            methodology
          </Link>{' '}
          for data sources and caveats.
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
                  The previous close shown on DailyClose is the close of the last completed UTC daily candle. The
                  above / below label compares the current price to that close.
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
                  previous close value represents the prior completed session close.
                </p>
                <p>
                  Daily close timing can depend on the asset, exchange, session, and data convention. The previous
                  close is the reference point for the above / below label.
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
          <AccordionTrigger className="text-white">What the above / below labels mean</AccordionTrigger>
          <AccordionContent>
            <div className="text-neutral-400 space-y-3">
              <div>
                <p className="font-semibold text-white mb-1">Above the previous close (green)</p>
                <p>
                  The current price is more than 0.1% above the previous daily close. While the candle or
                  session is open, this can change before the close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Below the previous close (red)</p>
                <p>
                  The current price is more than 0.1% below the previous daily close. While the candle or
                  session is open, this can change before the close.
                </p>
              </div>
              <div>
                <p className="font-semibold text-white mb-1">Near the previous close (grey)</p>
                <p>The current price is within 0.1% of the previous daily close.</p>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
