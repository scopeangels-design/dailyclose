import { Button } from '@/components/ui/button';
import { getYahooFinanceData, ASSET_MAP } from '@/lib/data';
import { MarketDashboard } from '@/components/market-dashboard';
import { EmailCapture } from '@/components/email-capture';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { FeaturedGrid } from '@/components/featured-grid';
import { NewsTicker } from '@/components/news-ticker';
import { SocialFeed } from '@/components/social-feed';
import { processAssetData } from '@/lib/asset-processor';
import type { AssetResult } from '@/lib/types';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Close - Market Dashboard for Crypto, Stocks & Macro',
  description: 'Institutional grade market data dashboard. Track official closes for cryptocurrency, Magnificent 7 stocks, and macro assets. Never miss a daily close.',
};

export default async function Home() {
  // Featured Big 4 assets - restored with FMP-compatible ETFs
  // Using Fibonacci design system with golden ratio layout
  const featuredAssets = ['bitcoin', 'spy', 'dxy', 'gold'];
  
  // Define asset categories (excluding featured assets to avoid duplicates)
  const cryptoAssets = ['ethereum', 'solana', 'cardano', 'xrp', 'link', 'bnb', 'doge'];
  // Mag 7 sorted by volatility: NVDA, TSLA, MSFT, AAPL, GOOGL, AMZN, META
  const mag7Assets = ['nvda', 'tsla', 'msft', 'aapl', 'googl', 'amzn', 'meta'];
  // Macro: SPY, DXY, Gold, Silver, Crude Oil, Treasury, VIX (restored with FMP-compatible ETFs)
  const macroAssets = ['spy', 'dxy', 'gold', 'silver', 'crude', 'tnx', 'vix'];

  // Fetch all asset data in parallel
  const allAssetKeys = [...featuredAssets, ...cryptoAssets, ...mag7Assets, ...macroAssets];
  const assetDataPromises = allAssetKeys.map(async (key): Promise<AssetResult | null> => {
    const asset = ASSET_MAP[key];
    if (!asset) return null;
    const data = await getYahooFinanceData(asset.symbol, asset.type === 'crypto');
    return {
      key,
      asset,
      data,
    };
  });

  const assetResults = await Promise.all(assetDataPromises);

  // Process featured assets (Big 4) - all as hero cards with timers
  const featuredData = featuredAssets
    .map(key => processAssetData(assetResults, key, { isHero: false, mag7Assets }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);
  
  // Organize assets by category
  const cryptoData = cryptoAssets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0, mag7Assets }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);
  const mag7Data = mag7Assets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0, mag7Assets }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);
  const macroData = macroAssets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0, mag7Assets }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);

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
      <main className="container mx-auto px-[21px] py-[34px] pb-20">
        {/* Featured Big 4 Grid - Always visible at top */}
        <FeaturedGrid assets={featuredData} />

        {/* Market Dashboard Tabs - Below featured grid */}
        <MarketDashboard
          cryptoAssets={cryptoData}
          mag7Assets={mag7Data}
          macroAssets={macroData}
        />

        {/* All Daily Closes Navigation */}
        <section className="mb-[55px]">
          <h2 className="text-[34px] font-bold mb-[34px]">All Daily Closes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-[21px]">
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

        {/* Email Capture - Temporarily hidden until GetResponse credentials are configured */}
        {/* <div className="mb-[89px]">
          <EmailCapture />
        </div> */}

        {/* Market Pulse Social Feed */}
        <div className="mb-[89px]">
          <SocialFeed />
        </div>
      </main>

      {/* Footer */}
      <Footer />

      {/* News Ticker - Fixed at bottom */}
      <NewsTicker />
    </div>
  );
}
