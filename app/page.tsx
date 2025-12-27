import { Button } from '@/components/ui/button';
import { getYahooFinanceData, ASSET_MAP } from '@/lib/data';
import { getSessionTheme } from '@/lib/theme';
import { TimeframeCards } from '@/components/timeframe-cards';
import { getMarketStatus } from '@/lib/timer';
import { EmailCapture } from '@/components/email-capture';
import { Footer } from '@/components/footer';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Close - Your Source for Crypto and Global Market Closes',
  description: 'Cryptocurrency market hours run from 12:00 to 12:00 UTC and are open 24 hours a day, 365 days a year. Subscribe to the DailyClose market timers to never miss a close.',
};

export default async function Home() {
  // Fetch data for all assets using Yahoo Finance
  const [btcData, spyData, dxyData] = await Promise.all([
    getYahooFinanceData('BTC-USD'),
    getYahooFinanceData('SPY'),
    getYahooFinanceData('DX-Y.NYB'),
  ]);

  // Get previous closes directly from Yahoo Finance (static values for all assets)
  const btcPrevClose = (btcData as any)?.prevClose || null;
  const spyPrevClose = (spyData as any)?.prevClose || null;
  const dxyPrevClose = (dxyData as any)?.prevClose || null;

  // Determine session themes based on price vs previous close
  const btcTheme = getSessionTheme(btcData?.price || null, btcPrevClose);
  const spyTheme = getSessionTheme(spyData?.price || null, spyPrevClose);
  const dxyTheme = getSessionTheme(dxyData?.price || null, dxyPrevClose);

  // Get market status for stocks and DXY
  const spyMarketStatus = getMarketStatus('stock');
  const dxyMarketStatus = getMarketStatus('dxy');

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="relative z-10 border-b border-border/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-semibold text-white tracking-tight hover:opacity-80 transition-opacity">
            DailyClose
          </Link>
          <Button asChild variant="default">
            <Link href="https://t.me/DailyCloseBot" target="_blank" rel="noopener noreferrer">
              Get Telegram Alerts
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <TimeframeCards
          assets={[
            {
              name: 'Bitcoin',
              price: btcData?.price || null,
              change24h: btcData?.change24h || null,
              prevClose: btcPrevClose,
              marketStatus: btcTheme,
              assetType: 'crypto',
              slug: ASSET_MAP.bitcoin.slug,
              isHero: true,
            },
            {
              name: 'S&P 500',
              price: spyData?.price || null,
              change24h: spyData?.change24h || null,
              prevClose: spyPrevClose,
              marketStatus: spyTheme,
              assetType: 'stock',
              slug: ASSET_MAP.spy.slug,
              marketStatusInfo: spyMarketStatus,
            },
            {
              name: 'Dollar Index',
              price: dxyData?.price || null,
              change24h: dxyData?.change24h || null,
              prevClose: dxyPrevClose,
              marketStatus: dxyTheme,
              assetType: 'forex',
              slug: ASSET_MAP.dxy.slug,
              marketStatusInfo: dxyMarketStatus,
            },
          ]}
        />

        {/* All Daily Closes Navigation */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-6">All Daily Closes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {Object.entries(ASSET_MAP).map(([key, asset]) => (
              <Button
                key={key}
                asChild
                variant="outline"
                className="h-auto py-3 px-4"
              >
                <Link href={`/${asset.slug}`}>
                  {asset.name}
                </Link>
              </Button>
            ))}
          </div>
        </section>

        {/* Email Capture */}
        <div className="mb-12">
          <EmailCapture />
        </div>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
