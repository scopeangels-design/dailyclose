import { AssetCard } from '@/components/asset-card';
import { Button } from '@/components/ui/button';
import { MarketAnalysis } from '@/components/market-analysis';
import { getAssetData, ASSET_MAP, getAssetFromSlug } from '@/lib/data';
import { getSessionTheme } from '@/lib/theme';
import { Logo } from '@/components/logo';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ASSET_DESCRIPTIONS } from '@/lib/constants';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.values(ASSET_MAP).map((asset) => ({
    slug: asset.slug,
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

  // Get SEO description if available, otherwise use default
  const seoDescription = ASSET_DESCRIPTIONS[assetInfo.symbol] || 
    `Track ${assetInfo.name} market closes and never miss a daily close. Cryptocurrency market hours run from 12:00 to 12:00 UTC and are open 24 hours a day, 365 days a year.`;

  return {
    title: `${assetInfo.name} Daily Close - Daily Close`,
    description: seoDescription,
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
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </Link>
          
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

  // Determine session theme based on price vs previous close
  const sessionTheme = getSessionTheme(data.price || null, prevClose);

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
        <div className="max-w-4xl mx-auto">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-6"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </Link>
          
          <AssetCard
            name={assetInfo.name}
            price={data.price || null}
            change24h={data.change24h || null}
            prevClose={prevClose}
            marketStatus={sessionTheme}
            assetType={assetInfo.type === 'commodity' ? 'stock' : assetInfo.type as 'crypto' | 'stock' | 'forex'}
            isHero={true}
            slug={assetInfo.slug}
          />

          {/* SEO Description */}
          {ASSET_DESCRIPTIONS[assetInfo.symbol] && (
            <div className="mt-8 mb-6">
              <p className="text-neutral-400 leading-relaxed text-base">
                {ASSET_DESCRIPTIONS[assetInfo.symbol]}
              </p>
            </div>
          )}
          
          <MarketAnalysis
            assetName={assetInfo.name}
            assetType={assetInfo.type === 'commodity' ? 'stock' : assetInfo.type as 'crypto' | 'stock' | 'forex'}
            currentPrice={data.price || null}
            prevClose={prevClose}
            marketStatus={sessionTheme}
          />
        </div>
      </main>
    </div>
  );
}

