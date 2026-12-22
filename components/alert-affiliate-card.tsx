import { BellRing } from 'lucide-react';
import { getTradingViewChartUrl } from '@/lib/affiliate';
import { TrackImpression } from './track-impression';

interface AlertAffiliateCardProps {
  // Where the card is shown, e.g. 'weekly-close'; sent to GA as `section` and to TradingView as aff_sub
  placement: string;
  heading: string;
  // DailyClose crypto symbol for the chart, e.g. 'BTC-USD'
  symbol: string;
  interval: 'D' | 'W' | 'M';
}

/**
 * TradingView alert suggestion linking to the matching chart through the DailyClose referral link.
 * Sends `affiliate_impression` when seen and `affiliate_click` when clicked (via AnalyticsTracker).
 */
export function AlertAffiliateCard({ placement, heading, symbol, interval }: AlertAffiliateCardProps) {
  return (
    <TrackImpression event="affiliate_impression" section={placement} item="tradingview">
      <aside
        className="mb-8 rounded-lg border border-neutral-800 bg-neutral-950/80 p-5"
        aria-label="Sponsored"
        data-track-section={placement}
      >
        <div className="flex items-start gap-4">
          <BellRing className="mt-1 shrink-0 text-blue-400" size={22} aria-hidden="true" />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-white">{heading}</h2>
            <p className="mt-1 text-sm leading-relaxed text-neutral-400">
              TradingView can alert you when price crosses a level or a candle closes, on your phone or desktop. A
              free plan is available. New customers who buy a paid plan through this link get $15 off their next one.
            </p>
            <a
              href={getTradingViewChartUrl(symbol, interval, placement)}
              target="_blank"
              rel="sponsored noopener noreferrer"
              data-track="affiliate_click"
              data-track-item="tradingview"
              className="mt-3 inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200"
            >
              Open the chart on TradingView →
            </a>
            <p className="mt-2 text-xs text-neutral-500">
              Affiliate link: DailyClose may earn a commission if you subscribe, at no extra cost to you.
            </p>
          </div>
        </div>
      </aside>
    </TrackImpression>
  );
}
