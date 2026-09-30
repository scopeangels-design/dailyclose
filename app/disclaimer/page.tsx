import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

export const metadata: Metadata = {
  title: 'Disclaimer | DailyClose',
  description: 'DailyClose provides market reference information for educational and informational purposes only. It is not financial advice.',
  alternates: {
    canonical: `${baseUrl}/disclaimer`,
  },
  openGraph: {
    title: 'Disclaimer | DailyClose',
    description: 'DailyClose provides market reference information for educational and informational purposes only. It is not financial advice.',
    url: `${baseUrl}/disclaimer`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Disclaimer | DailyClose',
    description: 'DailyClose is a market reference site, not financial advice.',
  },
};

export default function DisclaimerPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Disclaimer</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-10">
          DailyClose provides market reference information for educational and informational purposes only. It is not
          financial advice, trading advice, investment advice, legal advice, or tax advice.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Informational Reference Only</h2>
            <p className="text-neutral-400 leading-relaxed">
              Nothing on DailyClose is a recommendation to buy, sell, hold, trade, or avoid any asset. DailyClose is a
              reference tool for close-time context, current prices, previous close values, and market-session
              explanations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Market Data Limitations</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                Market data may be delayed, inaccurate, incomplete, unavailable, or different from exchange-specific,
                session-specific, broker, settlement, or charting-platform definitions.
              </p>
              <p>
                Crypto daily close commonly refers to the UTC candle close, but exchanges, charting platforms, and data
                providers may construct candles differently. Stocks, commodities, Treasury, volatility, and macro pages
                may use provider previous close or reference data that differs from a specific exchange or settlement.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Verify Before Acting</h2>
            <p className="text-neutral-400 leading-relaxed">
              Before making any financial, trading, tax, legal, or investment decision, verify prices and close
              definitions with your broker, exchange, charting platform, or official data provider. You are responsible
              for your own decisions and risk management.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">No Asset or Exchange Affiliation</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose is not affiliated with Bitcoin, Ethereum, Solana, Nasdaq, NYSE, CME, the U.S. Treasury, or
              any listed asset, company, protocol, exchange, or data venue unless explicitly stated.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Affiliate Links</h2>
            <p className="text-neutral-400 leading-relaxed">
              Some pages include affiliate links, such as links to TradingView. If you sign up or subscribe through
              one of these links, DailyClose may earn a commission at no extra cost to you. Affiliate links are
              labeled where they appear and do not affect the market data shown on DailyClose.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Methodology</h2>
            <p className="text-neutral-400 leading-relaxed">
              See the <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">DailyClose methodology</Link>{' '}
              for current data-source wording, provider previous close caveats, and close-time definitions used on the
              site.
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
