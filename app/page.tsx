import { AssetCard } from '@/components/asset-card';
import { Button } from '@/components/ui/button';
import { getYahooFinanceData, ASSET_MAP } from '@/lib/data';
import Link from 'next/link';

// Helper function to determine market status
function getMarketStatus(change24h: number | null): 'bullish' | 'bearish' | 'flat' {
  if (change24h === null) return 'flat';
  if (change24h > 0.1) return 'bullish';
  if (change24h < -0.1) return 'bearish';
  return 'flat';
}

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

  // Determine market statuses
  const btcStatus = getMarketStatus(btcData?.change24h || null);
  const spyStatus = getMarketStatus(spyData?.change24h || null);
  const dxyStatus = getMarketStatus(dxyData?.change24h || null);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-border/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold">DailyClose</h1>
          <Button asChild variant="default">
            <Link href="https://t.me/DailyCloseBot" target="_blank" rel="noopener noreferrer">
              Get Telegram Alerts
            </Link>
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Hero Card - Bitcoin */}
        <div className="mb-8">
          <AssetCard
            name="Bitcoin"
            price={btcData?.price || null}
            change24h={btcData?.change24h || null}
            prevClose={btcPrevClose}
            marketStatus={btcStatus}
            assetType="crypto"
            isHero={true}
          />
        </div>

        {/* Context Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <AssetCard
            name="S&P 500"
            price={spyData?.price || null}
            change24h={spyData?.change24h || null}
            prevClose={spyPrevClose}
            marketStatus={spyStatus}
            assetType="stock"
          />
          <AssetCard
            name="Dollar Index"
            price={dxyData?.price || null}
            change24h={dxyData?.change24h || null}
            prevClose={dxyPrevClose}
            marketStatus={dxyStatus}
            assetType="forex"
          />
        </div>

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
      </main>
    </div>
  );
}
