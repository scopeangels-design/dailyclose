import { BellRing } from 'lucide-react';
import { TrackedAffiliateLink } from './tracked-affiliate-link';

// Set TRADINGVIEW_AFFILIATE_URL in Vercel (then redeploy) to switch the card on.
const AFFILIATE_URL = process.env.TRADINGVIEW_AFFILIATE_URL?.startsWith('https://')
  ? process.env.TRADINGVIEW_AFFILIATE_URL
  : null;

interface AlertAffiliateCardProps {
  // Where the card is shown, e.g. 'weekly-close'; reported with each click
  placement: string;
  heading: string;
}

/** TradingView alert suggestion. Renders nothing until an affiliate URL is configured. */
export function AlertAffiliateCard({ placement, heading }: AlertAffiliateCardProps) {
  if (!AFFILIATE_URL) return null;

  return (
    <aside className="mb-8 rounded-lg border border-neutral-800 bg-neutral-950/80 p-5" aria-label="Sponsored">
      <div className="flex items-start gap-4">
        <BellRing className="mt-1 shrink-0 text-blue-400" size={22} aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-lg font-semibold text-white">{heading}</h2>
          <p className="mt-1 text-sm leading-relaxed text-neutral-400">
            TradingView can alert you when price crosses a level or a candle closes, on your phone or desktop. A free
            plan is available.
          </p>
          <TrackedAffiliateLink
            href={AFFILIATE_URL}
            program="tradingview"
            placement={placement}
            className="mt-3 inline-flex items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-black hover:bg-neutral-200"
          >
            Set an alert on TradingView →
          </TrackedAffiliateLink>
          <p className="mt-2 text-xs text-neutral-500">
            Affiliate link: DailyClose may earn a commission if you subscribe, at no extra cost to you.
          </p>
        </div>
      </div>
    </aside>
  );
}
