import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Close Methodology: UTC, Market Hours & Weekly Close',
  description: 'How DailyClose defines crypto UTC closes, stock market closes, weekly closes, session states, and previous close calculations.',
  alternates: {
    canonical: 'https://dailyclose.com/methodology',
  },
  openGraph: {
    title: 'Daily Close Methodology: UTC, Market Hours & Weekly Close',
    description: 'How DailyClose defines crypto UTC closes, stock market closes, weekly closes, session states, and previous close calculations.',
    url: 'https://dailyclose.com/methodology',
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daily Close Methodology: UTC, Market Hours & Weekly Close',
    description: 'How DailyClose defines crypto UTC closes, stock market closes, weekly closes, session states, and previous close calculations.',
  },
};

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <header className="relative z-10 w-full bg-black border-b border-neutral-800 h-20 md:h-24">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Logo />
          <Button asChild variant="default">
            <Link href="https://t.me/DailyCloseBot" target="_blank" rel="noopener noreferrer">
              Get Telegram Alerts
            </Link>
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-6"
        >
          <ArrowLeft size={18} />
          <span>Back to Dashboard</span>
        </Link>

        <h1 className="text-4xl font-bold mb-6 text-white">Daily Close Methodology</h1>

        <p className="text-neutral-400 text-lg mb-8 leading-relaxed">
          DailyClose provides a standardized reference point for daily close times, previous close values, and
          session states across cryptocurrency, equity, and macro markets. This page explains the current
          methodology and where provider data may differ from a true candle or exchange-session close.
        </p>

        <nav className="mb-10 rounded-lg border border-neutral-800 bg-neutral-950/80 p-5">
          <h2 className="text-lg font-bold text-white mb-3">On this page</h2>
          <div className="flex flex-wrap gap-3 text-sm">
            <Link href="#what-is-daily-close" className="text-blue-400 hover:text-blue-300 underline">
              What is the daily close?
            </Link>
            <Link href="#crypto-utc-close" className="text-blue-400 hover:text-blue-300 underline">
              Crypto UTC close
            </Link>
            <Link href="#market-hours" className="text-blue-400 hover:text-blue-300 underline">
              Market hours
            </Link>
            <Link href="#provider-data" className="text-blue-400 hover:text-blue-300 underline">
              Provider caveat
            </Link>
            <Link href="#proxy-instruments" className="text-blue-400 hover:text-blue-300 underline">
              Proxy instruments
            </Link>
            <Link href="#session-state" className="text-blue-400 hover:text-blue-300 underline">
              Session states
            </Link>
          </div>
        </nav>

        <div className="space-y-8">
          <section id="what-is-daily-close">
            <h2 className="text-2xl font-bold mb-4 text-white">What Is the Daily Close?</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                The daily close is the price reference traders use to mark the end of a trading period and reset
                market bias. It serves as a reference point for comparing current price action against the previous
                period&apos;s closing value.
              </p>
              <p>
                DailyClose displays current price, previous close values from our data provider, and countdowns to
                common close times. These values are reference data, not signals, recommendations, or predictions.
              </p>
            </div>
          </section>

          <section id="crypto-utc-close">
            <h2 className="text-2xl font-bold mb-4 text-white">Crypto Daily Close (UTC)</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                Crypto markets trade 24 hours a day, 7 days a week, so they do not have a traditional exchange close.
                Traders commonly use the 00:00 UTC candle boundary as the crypto daily close reference.
              </p>
              <p>
                UTC is used because it avoids exchange and local-time bias. It gives Bitcoin, Ethereum, Solana,
                Chainlink, and other crypto assets a shared daily reference point across global markets.
              </p>
              <p>
                In the current Phase 1 implementation, page cards show the previous close value returned by the market
                data provider. A later data phase should verify true UTC candle-close history before DailyClose labels
                those values as calculated UTC candle closes.
              </p>
            </div>
          </section>

          <section id="market-hours">
            <h2 className="text-2xl font-bold mb-4 text-white">Equity & Index Daily Close</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                For traditional markets like stocks, ETFs, and some macro proxies, the daily close depends on market
                hours, exchange rules, holidays, and data-provider conventions. US equity sessions commonly close at
                16:00 Eastern Time.
              </p>
              <p>
                These markets generally operate on weekdays and may be closed for market holidays. After-hours price
                movement can differ from the regular-session close, so DailyClose treats provider previous close values
                as reference data.
              </p>
              <p>
                Different assets have different close definitions. The current app uses provider quote fields for
                previous close display; a later data phase should verify asset-specific close and settlement rules
                before using stricter language.
              </p>
            </div>
          </section>

          <section id="provider-data">
            <h2 className="text-2xl font-bold mb-4 text-white">Provider Previous Close Caveat</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                The current DailyClose cards use current price and previous close fields returned by the configured
                market data provider. For many assets this is a useful reference, but it may not always match a
                manually calculated UTC candle close, futures settlement, exchange close, or adjusted historical close.
              </p>
              <p>
                Phase 1 improves search clarity without changing the data provider. A future phase should verify true
                candle and session close data before adding historical close tables or stronger claims.
              </p>
            </div>
          </section>

          <section id="proxy-instruments">
            <h2 className="text-2xl font-bold mb-4 text-white">Disclosed Proxy Instruments</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                A small number of macro and commodity assets are not available on our current data plan tier. To keep
                the page useful, those assets show a disclosed ETF proxy instead of the underlying index or futures
                contract. The card on those pages always carries a visible caveat label.
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <span className="text-white font-semibold">Dollar Index (DXY):</span> shown via the UUP ETF (Invesco DB
                  US Dollar Index Bullish Fund). UUP tracks DXY direction but trades at a different absolute price
                  level. The DXY index quote itself is not available on our current data plan.
                </li>
                <li>
                  <span className="text-white font-semibold">Crude Oil (WTI):</span> shown via the USO ETF (United States
                  Oil Fund). USO holds front-month WTI futures and has known tracking error vs spot WTI. The WTI
                  futures contract is not available on our current data plan.
                </li>
                <li>
                  <span className="text-white font-semibold">S&amp;P 500:</span> shown via the SPY ETF, which is the
                  most widely tracked S&amp;P 500 vehicle but is not the index itself.
                </li>
              </ul>
              <p>
                The 10-Year Treasury yield is now sourced from a dedicated Treasury rates feed and reflects the actual
                yield, not an ETF proxy.
              </p>
            </div>
          </section>

          <section id="session-state">
            <h2 className="text-2xl font-bold mb-4 text-white">Session State (Bullish / Bearish / Flat)</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                Session states are descriptive classifications based on the current price relative to the previous
                daily close. These states are calculated using a threshold-based system:
              </p>
              <div className="space-y-2 mt-4">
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
              <p className="mt-4">
                Session states are descriptive only and do not imply future price direction, trading recommendations,
                or market predictions.
              </p>
            </div>
          </section>
        </div>

        <div className="mt-12 pt-8 border-t border-neutral-800">
          <div className="flex flex-wrap gap-4 text-sm">
            <Link href="/" className="text-neutral-400 hover:text-white transition-colors">
              Home
            </Link>
            <Link href="/bitcoin-daily-close" className="text-neutral-400 hover:text-white transition-colors">
              Bitcoin daily close
            </Link>
            <Link href="/ethereum-daily-close" className="text-neutral-400 hover:text-white transition-colors">
              Ethereum daily close
            </Link>
            <Link href="/solana-daily-close" className="text-neutral-400 hover:text-white transition-colors">
              Solana daily close
            </Link>
            <Link href="/weekly-close" className="text-neutral-400 hover:text-white transition-colors">
              Weekly close
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
