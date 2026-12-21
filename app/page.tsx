import { Button } from '@/components/ui/button';
import { getQuote, ASSET_MAP } from '@/lib/data';
import { MarketDashboard } from '@/components/market-dashboard';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { FeaturedGrid } from '@/components/featured-grid';
import { NewsTicker } from '@/components/news-ticker';
import { SocialFeed } from '@/components/social-feed';
import { AlertAffiliateCard } from '@/components/alert-affiliate-card';
import { processAssetData } from '@/lib/asset-processor';
import { getPeriodCloses } from '@/lib/close-history';
import type { AssetResult } from '@/lib/types';
import Link from 'next/link';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

export const metadata: Metadata = {
  title: 'Daily Close Times for Crypto, Stocks & Macro | DailyClose',
  description: "Track today's daily close, previous close, and next close time for Bitcoin, Ethereum, Solana, S&P 500, gold, silver, Treasury yields, and more.",
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    title: 'Daily Close Times for Crypto, Stocks & Macro | DailyClose',
    description: "Track today's daily close, previous close, and next close time for Bitcoin, Ethereum, Solana, S&P 500, gold, silver, Treasury yields, and more.",
    url: baseUrl,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Daily Close Times for Crypto, Stocks & Macro | DailyClose',
    description: "Track today's close context for Bitcoin, Ethereum, Solana, S&P 500, gold, silver, Treasury yields, and more.",
  },
};

export default async function Home() {
  // Featured Big 3 assets - Using Fibonacci design system with golden ratio layout
  const featuredAssets = ['bitcoin', 'spy', 'gold'];
  
  // Define asset categories (excluding featured assets to avoid duplicates)
  const cryptoAssets = ['ethereum', 'solana', 'cardano', 'xrp', 'link', 'bnb', 'doge'];
  // Mag 7 sorted by volatility: NVDA, TSLA, MSFT, AAPL, GOOGL, AMZN, META
  const mag7Assets = ['nvda', 'tsla', 'msft', 'aapl', 'googl', 'amzn', 'meta'];
  // Macro: SPY, DXY, Gold, Silver, Crude Oil, Treasury, VIX
  const macroAssets = ['spy', 'dxy', 'gold', 'silver', 'crude', 'tnx', 'vix'];

  // Fetch all asset data in parallel (deduplicated: featured assets also appear in categories)
  const allAssetKeys = [...new Set([...featuredAssets, ...cryptoAssets, ...mag7Assets, ...macroAssets])];
  const assetDataPromises = allAssetKeys.map(async (key): Promise<AssetResult | null> => {
    const asset = ASSET_MAP[key];
    if (!asset) return null;
    const data = await getQuote(asset.symbol, asset.type === 'crypto');
    return {
      key,
      asset,
      data,
    };
  });

  // Weekly/monthly reference closes for the featured cards' timeframe toggle
  const [assetResults, featuredPeriodCloses] = await Promise.all([
    Promise.all(assetDataPromises),
    Promise.all(featuredAssets.map((key) => getPeriodCloses(ASSET_MAP[key]))),
  ]);

  // Process featured assets (Big 4) - all as hero cards with timers
  const featuredData = featuredAssets
    .map((key, i) => {
      const asset = processAssetData(assetResults, key, { isHero: false });
      return asset && { ...asset, periodCloses: featuredPeriodCloses[i] };
    })
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);

  // Organize assets by category
  const cryptoData = cryptoAssets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0 }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);
  const mag7Data = mag7Assets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0 }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);
  const macroData = macroAssets
    .map((key, index) => processAssetData(assetResults, key, { isHero: index === 0 }))
    .filter((asset): asset is NonNullable<typeof asset> => asset !== null);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header data-track-section="header" className="relative z-10 w-full bg-black border-b border-neutral-800 h-16 md:h-24">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-full flex items-center justify-between">
          <Logo />
          <Button asChild variant="default">
            <Link href="https://t.me/DailyCloseBot" data-track="telegram_click" target="_blank" rel="noopener noreferrer">
              Get Telegram Alerts
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-[21px] py-[16px] md:py-[34px] pb-20">
        <section className="mb-[13px] md:mb-[55px] max-w-5xl">
          <p className="text-xs md:text-sm font-semibold uppercase tracking-[0.14em] text-blue-400 mb-[8px] md:mb-[13px]">
            Market close reference
          </p>
          <h1 className="text-[30px] md:text-[55px] font-bold leading-tight text-white md:mb-[21px]">
            Daily close times for crypto, stocks, and macro markets
          </h1>
          <p className="hidden md:block text-neutral-300 text-lg leading-relaxed max-w-3xl mb-[21px]">
            DailyClose tracks current prices, previous closes, and countdowns to common daily,
            weekly, and monthly close reference points for major crypto, equity, and macro assets.
          </p>
          <div className="hidden md:flex flex-wrap gap-[13px]" data-track-section="intro-links">
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/bitcoin-daily-close">Bitcoin daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/ethereum-daily-close">Ethereum daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/solana-daily-close">Solana daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/weekly-close">Weekly close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/monthly-close">Monthly close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/methodology">Methodology</Link>
            </Button>
          </div>
        </section>

        {/* Featured Big 4 Grid - Always visible at top */}
        <FeaturedGrid assets={featuredData} />

        <AlertAffiliateCard
          placement="home"
          heading="Get an alert at the Bitcoin daily close"
          symbol="BTC-USD"
          interval="D"
        />

        <p className="mb-[21px] text-neutral-300 text-base leading-relaxed md:hidden">
          Track current prices, previous closes, and countdowns to common daily, weekly, and monthly close
          reference points.
        </p>

        <section
          className="mb-[55px] flex flex-wrap gap-[13px] md:hidden"
          aria-label="Popular DailyClose links"
          data-track-section="intro-links"
        >
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/bitcoin-daily-close">Bitcoin daily close</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/ethereum-daily-close">Ethereum daily close</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/solana-daily-close">Solana daily close</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/weekly-close">Weekly close</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/monthly-close">Monthly close</Link>
          </Button>
          <Button asChild variant="outline" className="h-auto py-2 px-4">
            <Link href="/methodology">Methodology</Link>
          </Button>
        </section>

        {/* Market Dashboard Tabs - Below featured grid */}
        <MarketDashboard
          cryptoAssets={cryptoData}
          mag7Assets={mag7Data}
          macroAssets={macroData}
        />

        {/* All Daily Closes Navigation */}
        <section className="mb-[55px]" id="all-daily-closes" data-track-section="all-daily-closes">
          <h2 className="text-[34px] font-bold mb-[34px]">All Daily Closes</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[21px] mb-[34px]">
            <div id="crypto-daily-closes" className="border border-neutral-800 bg-neutral-950/80 rounded-lg p-[21px]">
              <h3 className="text-[21px] font-bold text-white mb-[8px]">Crypto daily close</h3>
              <p className="text-sm text-neutral-400 mb-[13px]">
                Crypto trades continuously, so traders commonly track the UTC candle close as the daily close.
              </p>
              <Link href="/bitcoin-daily-close" className="text-sm text-blue-400 hover:text-blue-300 underline">
                Start with Bitcoin
              </Link>
            </div>
            <div id="stock-daily-closes" className="border border-neutral-800 bg-neutral-950/80 rounded-lg p-[21px]">
              <h3 className="text-[21px] font-bold text-white mb-[8px]">Stock daily close</h3>
              <p className="text-sm text-neutral-400 mb-[13px]">
                Follow previous closes and session countdowns for the SPY S&P 500 ETF and large-cap technology stocks.
              </p>
              <Link href="/spy-daily-close" className="text-sm text-blue-400 hover:text-blue-300 underline">
                View SPY (S&P 500 ETF)
              </Link>
            </div>
            <div id="macro-daily-closes" className="border border-neutral-800 bg-neutral-950/80 rounded-lg p-[21px]">
              <h3 className="text-[21px] font-bold text-white mb-[8px]">Macro and commodities</h3>
              <p className="text-sm text-neutral-400 mb-[13px]">
                Track close context for gold, silver, crude oil, Treasury yields, VIX, and dollar strength.
              </p>
              <Link href="/gold-daily-close" className="text-sm text-blue-400 hover:text-blue-300 underline">
                View gold
              </Link>
            </div>
          </div>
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

        {/* Market Pulse News Feed */}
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
