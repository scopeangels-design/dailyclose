import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/logo';
import { ArrowLeft } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Close Methodology - Daily Close',
  description: 'Learn how DailyClose calculates official market closes for cryptocurrency, stocks, and forex. Understand UTC daily closes, session states, and market structure.',
};

export default function MethodologyPage() {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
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

      {/* Main Content */}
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
          DailyClose provides a standardized reference point for official market closes across cryptocurrency, 
          equity, and forex markets. This methodology explains how daily closes are calculated and how session 
          states are determined. DailyClose is a reference tool, not a trading signal or prediction platform.
        </p>

        <div className="space-y-8">
          {/* What Is the Daily Close? */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">What Is the Daily Close?</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                The daily close is the official price used to mark the end of a trading period and reset market bias. 
                It serves as a reference point for comparing current price action against the previous period's closing value.
              </p>
              <p>
                DailyClose calculates and displays these official closes to provide traders and analysts with a consistent, 
                standardized view of market performance. The daily close is not a signal, recommendation, or prediction—it is 
                a factual reference point based on official market data.
              </p>
            </div>
          </section>

          {/* Crypto Daily Close (UTC) */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Crypto Daily Close (UTC)</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                For cryptocurrency assets (Bitcoin, Ethereum, Solana, Cardano, XRP), the daily close is defined as the price 
                at 00:00 UTC. This marks the beginning of a new trading day in Coordinated Universal Time.
              </p>
              <p>
                UTC is used as the global standard because it avoids exchange bias and provides a consistent reference point 
                across all time zones. Cryptocurrency markets operate 24 hours a day, 365 days a year, making UTC the most 
                neutral and universally applicable time standard.
              </p>
              <p>
                The previous daily close represents the most recent fully completed UTC trading day. This value is calculated 
                from intraday chart data that aligns with UTC boundaries, ensuring accuracy and consistency.
              </p>
            </div>
          </section>

          {/* Equity & Index Daily Close */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Equity & Index Daily Close</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                For traditional markets like the S&P 500 (SPY) and Dollar Index (DXY), the daily close follows exchange-defined 
                settlement times. The S&P 500 uses the NYSE closing price at 16:00 America/New_York (Eastern Time), while the 
                Dollar Index uses end-of-day settlement at 17:00 America/New_York.
              </p>
              <p>
                These markets operate on weekdays only (Monday through Friday), excluding weekends and market holidays. The 
                previous daily close represents the official closing value from the most recent completed trading session.
              </p>
              <p>
                Different markets have different official close definitions based on their exchange rules and settlement procedures. 
                DailyClose uses the official closing prices provided by market data sources to ensure accuracy and consistency.
              </p>
            </div>
          </section>

          {/* Session State */}
          <section>
            <h2 className="text-2xl font-bold mb-4 text-white">Session State (Bullish / Bearish / Flat)</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                Session states are descriptive classifications based on the current price relative to the previous daily close. 
                These states are calculated using a threshold-based system:
              </p>
              <div className="space-y-2 mt-4">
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
                    The current price is within 0.1% of the previous daily close (between -0.1% and +0.1%). This indicates minimal 
                    price change relative to the previous close, suggesting consolidation or stability.
                  </p>
                </div>
              </div>
              <p className="mt-4">
                Session states are purely descriptive and do not imply future price direction, trading recommendations, or market 
                predictions. They provide a standardized way to describe current price action relative to the previous close.
              </p>
            </div>
          </section>
        </div>

        {/* Footer Navigation */}
        <div className="mt-12 pt-8 border-t border-neutral-800">
          <Link 
            href="/" 
            className="text-neutral-400 hover:text-white transition-colors"
          >
            ← Back to Dashboard
          </Link>
        </div>
      </main>
    </div>
  );
}

