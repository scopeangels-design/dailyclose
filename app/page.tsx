import { Button } from '@/components/ui/button';
import { getYahooFinanceData, ASSET_MAP } from '@/lib/data';
import { getSessionTheme } from '@/lib/theme';
import { MarketDashboard } from '@/components/market-dashboard';
import { getMarketStatus } from '@/lib/timer';
import { EmailCapture } from '@/components/email-capture';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { FeaturedGrid } from '@/components/featured-grid';
import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Daily Close - Market Dashboard for Crypto, Stocks & Macro',
  description: 'Institutional grade market data dashboard. Track official closes for cryptocurrency, Magnificent 7 stocks, and macro assets. Never miss a daily close.',
};

export default async function Home() {
  // Featured Big 4 assets (always visible at top)
  const featuredAssets = ['bitcoin', 'spy', 'dxy', 'gold'];
  
  // Define asset categories (excluding featured assets to avoid duplicates)
  const cryptoAssets = ['ethereum', 'solana', 'cardano', 'xrp', 'link', 'bnb', 'doge'];
  // Mag 7 sorted by volatility: NVDA, TSLA, MSFT, AAPL, GOOGL, AMZN, META
  const mag7Assets = ['nvda', 'tsla', 'msft', 'aapl', 'googl', 'amzn', 'meta'];
  const macroAssets = ['silver']; // Gold is in featured, so only Silver here

  // Fetch all asset data in parallel
  const allAssetKeys = [...featuredAssets, ...cryptoAssets, ...mag7Assets, ...macroAssets];
  const assetDataPromises = allAssetKeys.map(key => {
    const asset = ASSET_MAP[key];
    if (!asset) return null;
    return getYahooFinanceData(asset.symbol, asset.type === 'crypto').then(data => ({
      key,
      asset,
      data,
    }));
  });

  const assetResults = await Promise.all(assetDataPromises);

  // Helper function to process asset data
  const processAsset = (key: string, isHero: boolean = false) => {
    const result = assetResults.find(r => r?.key === key);
    if (!result) return null;

    const { asset, data } = result;
    const prevClose = data?.prevClose || null;
    const theme = getSessionTheme(data?.price || null, prevClose);
    
    let marketStatusInfo = undefined;
    if (asset.type === 'stock' && (key === 'spy' || mag7Assets.includes(key))) {
      marketStatusInfo = getMarketStatus('stock');
    } else if (key === 'dxy') {
      marketStatusInfo = getMarketStatus('dxy');
    } else if (key === 'gold' && asset.type === 'commodity') {
      // Gold futures use stock market hours
      marketStatusInfo = getMarketStatus('stock');
    }

    return {
      name: asset.name,
      price: data?.price || null,
      change24h: data?.change24h || null,
      prevClose,
      marketStatus: theme,
      assetType: asset.type === 'commodity' ? 'stock' : asset.type as 'crypto' | 'stock' | 'forex',
      slug: asset.slug,
      isHero,
      marketStatusInfo,
    };
  };

  // Process featured assets (Big 4) - all as hero cards with timers
  const featuredData = featuredAssets.map(key => processAsset(key, false)).filter(Boolean);
  
  // Organize assets by category
  const cryptoData = cryptoAssets.map((key, index) => processAsset(key, index === 0)).filter(Boolean);
  const mag7Data = mag7Assets.map((key, index) => processAsset(key, index === 0)).filter(Boolean);
  const macroData = macroAssets.map((key, index) => processAsset(key, index === 0)).filter(Boolean);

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
      <main className="container mx-auto px-4 py-8">
        {/* Featured Big 4 Grid - Always visible at top */}
        <FeaturedGrid assets={featuredData as any} />

        {/* Market Dashboard Tabs - Below featured grid */}
        <MarketDashboard
          cryptoAssets={cryptoData as any}
          mag7Assets={mag7Data as any}
          macroAssets={macroData as any}
        />

        {/* All Daily Closes Navigation */}
        <section className="mb-8">
          <h2 className="text-2xl font-bold mb-6">All Daily Closes</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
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
