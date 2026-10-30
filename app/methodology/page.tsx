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
      <header data-track-section="header" className="relative z-10 w-full bg-black border-b border-neutral-800 h-20 md:h-24">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <Logo />
          <Button asChild variant="default">
            <Link href="https://t.me/DailyCloseBot" data-track="telegram_click" target="_blank" rel="noopener noreferrer">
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
          session states across cryptocurrency, equity, and macro markets. This page explains how closes are defined
          and where the data comes from.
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
            <Link href="#data-sources" className="text-blue-400 hover:text-blue-300 underline">
              Data sources
            </Link>
            <Link href="#proxy-instruments" className="text-blue-400 hover:text-blue-300 underline">
              Instruments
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
                DailyClose displays current price, previous close values, and countdowns to common close times. These values are reference data, not signals, recommendations, or predictions.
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
                The crypto weekly close is 00:00 UTC on Monday, the monthly close is 00:00 UTC on the 1st, and the
                yearly close is 00:00 UTC on January 1. In New York, 00:00 UTC is 8:00 PM ET during daylight saving
                time and 7:00 PM ET in winter.
              </p>
              <p>
                Crypto prices and previous closes come from Coinbase USD daily candles, so the previous close shown is
                the close of the last completed UTC day. Close history tables use the same candles.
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
                These markets operate on weekdays and close for market holidays. NYSE countdowns account for exchange
                holidays and 1:00 PM ET early closes. After-hours price movement can differ from the regular-session
                close, so DailyClose compares against the previous regular-session close.
              </p>
              <p>
                Gold, silver, crude oil and the Dollar Index trade nearly around the clock on futures markets, from
                Sunday 6:00 PM ET to Friday 5:00 PM ET with a daily break. DailyClose uses 5:00 PM ET as their daily
                session close. Official futures settlement prices can be set at different times.
              </p>
            </div>
          </section>

          <section id="data-sources">
            <h2 className="text-2xl font-bold mb-4 text-white">Data Sources</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                Crypto prices, previous closes and close history come from Coinbase USD daily candles. Stocks, indexes,
                futures and the Dollar Index come from public market data feeds. Prices on the page update in your
                browser about once a minute. If Coinbase is unavailable, crypto prices switch to a second feed
                automatically.
              </p>
              <p>
                The &quot;as of&quot; time under each price is when that price was set, shown in your own time zone. After
                the US stock market closes, stock and SPY prices are the official 4:00 PM ET regular-session close
                (after-hours trading is not shown). Free futures quotes for gold, silver, crude oil and the Dollar
                Index can trail the exchange by around 10 minutes, and their previous close is the prior session&apos;s
                close as reported by the data feed, which can differ slightly from the official exchange settlement
                price.
              </p>
              <p>
                Closing prices can differ slightly between exchanges and data vendors, and official futures settlement
                prices can differ from session closes. If every feed is temporarily unavailable, cards show the last
                known values with a delayed-data notice.
              </p>
            </div>
          </section>

          <section id="proxy-instruments">
            <h2 className="text-2xl font-bold mb-4 text-white">Instruments Shown</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <span className="text-white font-semibold">S&amp;P 500:</span> shown via the SPY ETF, which is the
                  most widely tracked S&amp;P 500 vehicle but is not the index itself.
                </li>
                <li>
                  <span className="text-white font-semibold">Dollar Index:</span> the ICE US Dollar Index (DXY) level.
                </li>
                <li>
                  <span className="text-white font-semibold">Gold, silver and crude oil:</span> front-month futures
                  (COMEX gold and silver, NYMEX WTI crude).
                </li>
                <li>
                  <span className="text-white font-semibold">10-Year Treasury:</span> the CBOE 10-Year Treasury yield
                  index, shown as a percentage yield.
                </li>
              </ul>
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
