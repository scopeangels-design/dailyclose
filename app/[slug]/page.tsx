import { AssetCard } from '@/components/asset-card';
import { Button } from '@/components/ui/button';
import { MarketAnalysis } from '@/components/market-analysis';
import { getAssetData, ASSET_MAP, getAssetFromSlug } from '@/lib/data';
import { notFound } from 'next/navigation';
import Link from 'next/link';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.keys(ASSET_MAP).map((asset) => ({
    slug: `${asset}-daily-close`,
  }));
}

export async function generateMetadata({ params }: SlugPageProps) {
  const { slug } = await params;
  
  if (!slug) {
    return {
      title: 'Asset Not Found - Daily Close',
    };
  }
  
  const assetName = getAssetFromSlug(slug);
  
  if (!assetName) {
    return {
      title: 'Asset Not Found - Daily Close',
    };
  }
  
  const assetInfo = ASSET_MAP[assetName];
  
  if (!assetInfo) {
    return {
      title: 'Asset Not Found - Daily Close',
    };
  }

  return {
    title: `${assetInfo.name} Daily Close - Daily Close`,
    description: `Track ${assetInfo.name} market closes and never miss a daily close. Cryptocurrency market hours run from 12:00 to 12:00 UTC and are open 24 hours a day, 365 days a year.`,
  };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  
  if (!slug) {
    notFound();
  }
  
  // Only load if URL ends with '-daily-close'
  const assetName = getAssetFromSlug(slug);
  
  if (!assetName) {
    notFound();
  }
  
  const assetInfo = ASSET_MAP[assetName];
  
  if (!assetInfo) {
    notFound();
  }

  const data = await getAssetData(assetName);

  // Handle null/undefined data
  if (!data) {
    return (
      <div className="min-h-screen bg-[#0a0a0a]">
        {/* Header */}
        <header className="border-b border-border/40">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link href="/" className="text-2xl font-bold hover:opacity-80 transition-opacity">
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
          <div className="max-w-4xl mx-auto">
            <div className="rounded-lg border border-border bg-card p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">{assetInfo.name} Daily Close</h2>
              <p className="text-muted-foreground">
                Data temporarily unavailable. Please refresh in a moment.
              </p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Get previous close directly from Yahoo Finance (static value for all assets)
  const prevClose = (data as any)?.prevClose || null;

  // Determine market status
  let marketStatus: 'bullish' | 'bearish' | 'flat' = 'flat';
  if (data.change24h !== null && data.change24h !== undefined) {
    if (data.change24h > 0.1) {
      marketStatus = 'bullish';
    } else if (data.change24h < -0.1) {
      marketStatus = 'bearish';
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <header className="border-b border-border/40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold hover:opacity-80 transition-opacity">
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
        <div className="max-w-4xl mx-auto">
          <AssetCard
            name={assetInfo.name}
            price={data.price || null}
            change24h={data.change24h || null}
            prevClose={prevClose}
            marketStatus={marketStatus}
            assetType={assetInfo.type}
            isHero={true}
          />
          
          <MarketAnalysis
            assetName={assetInfo.name}
            assetType={assetInfo.type}
            currentPrice={data.price || null}
            prevClose={prevClose}
            marketStatus={marketStatus}
          />
        </div>
      </main>
    </div>
  );
}

