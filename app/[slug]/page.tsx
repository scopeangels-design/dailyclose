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
import type { Metadata } from 'next';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return Object.values(ASSET_MAP).map((asset) => ({
    slug: asset.slug,
  }));
}

/**
 * Helper function to format asset titles for SEO
 * Examples: "Bitcoin (BTC)", "NVDA / USD", "S&P 500 (SPY)"
 */
function formatTitle(symbol: string, name?: string): string {
  // Clean up symbol: remove -USD suffix, handle special characters
  let cleanSymbol = symbol.toUpperCase();
  
  // For crypto, extract just the base (BTC-USD -> BTC)
  if (cleanSymbol.includes('-USD')) {
    cleanSymbol = cleanSymbol.replace('-USD', '');
  }
  
  // For stocks/forex, keep as is but format nicely
  if (name) {
    // If name exists, format as "Name (SYMBOL)"
    return `${name} (${cleanSymbol})`;
  }
  
  // Fallback: just return the cleaned symbol
  return cleanSymbol;
}

/**
 * Format price for display in metadata
 */
function formatPrice(price: number | null): string {
  if (price === null) return '---';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  
  if (!slug) {
    return {
      title: 'Asset Not Found - Daily Close',
      description: 'The requested asset page could not be found.',
    };
  }
  
  const assetName = getAssetFromSlug(slug);
  
  if (!assetName) {
    return {
      title: 'Asset Not Found - Daily Close',
      description: 'The requested asset page could not be found.',
    };
  }
  
  const assetInfo = ASSET_MAP[assetName];

  if (!assetInfo) {
    return {
      title: 'Asset Not Found - Daily Close',
      description: 'The requested asset page could not be found.',
    };
  }

  // Fetch real-time data for OpenGraph and enhanced descriptions
  const data = await getAssetData(assetName);
  const displayTitle = formatTitle(assetInfo.symbol, assetInfo.name);
  const formattedPrice = formatPrice(data?.price ?? null);
  
  // Determine market status for description
  const marketStatus = data?.price && data?.prevClose
    ? (data.price > data.prevClose ? 'Bullish' : data.price < data.prevClose ? 'Bearish' : 'Flat')
    : 'Active';

  // Get SEO description if available, otherwise generate one
  const seoDescription = ASSET_DESCRIPTIONS[assetInfo.symbol] || 
    `Track the official daily close, real-time price, and institutional market data for ${displayTitle}. Get exclusive analysis and never miss a daily close.`;

  return {
    title: `${displayTitle} Price & Official Daily Close | Daily Close`,
    description: seoDescription,
    openGraph: {
      title: `${displayTitle} - Daily Close`,
      description: `Official Daily Close price: ${formattedPrice}. Market Status: ${marketStatus}. Track institutional-grade market data.`,
      type: 'website',
      url: `https://dailyclose.com/${assetInfo.slug}`,
      siteName: 'Daily Close',
      images: assetInfo.symbol 
        ? [`https://image.financialmodelingprep.com/stable/image?symbol=${assetInfo.symbol}`]
        : [],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${displayTitle} - Daily Close`,
      description: `Official Daily Close: ${formattedPrice}. Track institutional market data.`,
    },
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
  const prevClose = data?.prevClose ?? null;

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
            <p className="text-neutral-400 mt-4 text-sm md:text-base max-w-2xl leading-relaxed">
              {ASSET_DESCRIPTIONS[assetInfo.symbol]}
            </p>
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

