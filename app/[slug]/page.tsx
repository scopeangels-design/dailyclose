import type { ReactNode } from 'react';
import { AssetCard } from '@/components/asset-card';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { MarketAnalysis } from '@/components/market-analysis';
import { getAssetData, ASSET_MAP, getAssetFromSlug } from '@/lib/data';
import { getSessionTheme } from '@/lib/theme';
import { Logo } from '@/components/logo';
import { ArrowLeft } from 'lucide-react';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ASSET_DESCRIPTIONS } from '@/lib/constants';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

interface FaqItem {
  question: string;
  answer: string;
}

interface SeoSectionProps {
  id: string;
  title: string;
  children: ReactNode;
}

export async function generateStaticParams() {
  return Object.values(ASSET_MAP).map((asset) => ({
    slug: asset.slug,
  }));
}

function getDisplaySymbol(symbol: string): string {
  const cleanSymbol = symbol.toUpperCase();
  return cleanSymbol.includes('-USD') ? cleanSymbol.replace('-USD', '') : cleanSymbol;
}

function formatTitle(symbol: string, name?: string): string {
  const cleanSymbol = getDisplaySymbol(symbol);
  return name ? `${name} (${cleanSymbol})` : cleanSymbol;
}

function formatPrice(price: number | null): string {
  if (price === null) return 'unavailable';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);
}

function getCardAssetType(assetType: 'crypto' | 'stock' | 'forex' | 'commodity') {
  return assetType === 'commodity' ? 'stock' : assetType;
}

function getAssetGroup(assetKey: string, assetType: 'crypto' | 'stock' | 'forex' | 'commodity') {
  if (assetType === 'crypto') {
    return {
      name: 'Crypto',
      href: '/#crypto-daily-closes',
      schemaUrl: `${baseUrl}/#crypto-daily-closes`,
    };
  }

  if (assetType === 'commodity' || assetType === 'forex' || ['spy', 'tnx', 'vix'].includes(assetKey)) {
    return {
      name: 'Macro',
      href: '/#macro-daily-closes',
      schemaUrl: `${baseUrl}/#macro-daily-closes`,
    };
  }

  return {
    name: 'Stocks',
    href: '/#stock-daily-closes',
    schemaUrl: `${baseUrl}/#stock-daily-closes`,
  };
}

function getRelatedAssetKeys(assetKey: string, assetType: 'crypto' | 'stock' | 'forex' | 'commodity') {
  const crypto = ['bitcoin', 'ethereum', 'solana', 'link'];
  const stocks = ['spy', 'nvda', 'msft', 'aapl'];
  const macro = ['gold', 'silver', 'tnx', 'vix'];
  const related = assetType === 'crypto'
    ? crypto
    : assetType === 'commodity' || assetType === 'forex' || ['spy', 'tnx', 'vix'].includes(assetKey)
      ? macro
      : stocks;

  return related.filter((key) => key !== assetKey && ASSET_MAP[key]).slice(0, 4);
}

function getMetadataDescription(assetKey: string): string {
  const asset = ASSET_MAP[assetKey];
  const symbol = getDisplaySymbol(asset.symbol);

  if (asset.type === 'crypto') {
    return `${asset.name}'s daily close is commonly tracked at 00:00 UTC. See the latest ${symbol} previous close, current price vs close, next close countdown, weekly close, and methodology.`;
  }

  return `${asset.name} daily close price, current price vs previous close, market close context, session caveats, and DailyClose methodology.`;
}

function buildFaqItems(assetKey: string): FaqItem[] {
  const asset = ASSET_MAP[assetKey];
  const symbol = getDisplaySymbol(asset.symbol);

  if (asset.type === 'crypto') {
    return [
      {
        question: `What time is the ${asset.name} daily close?`,
        answer: `${asset.name}'s daily close is commonly tracked at 00:00 UTC. DailyClose treats that UTC candle boundary as the common crypto daily close reference while showing previous close data from our provider.`,
      },
      {
        question: `Does ${asset.name} close on weekends?`,
        answer: `No. ${asset.name} trades 24/7, including weekends and holidays. Traders still use daily and weekly UTC candle boundaries to create consistent reference points.`,
      },
      {
        question: 'What is the crypto daily close time?',
        answer: 'The crypto daily close time is commonly tracked at 00:00 UTC. That is when one UTC daily candle ends and the next begins.',
      },
      {
        question: 'What is the weekly close?',
        answer: 'The crypto weekly close is commonly watched at the end of the UTC week, around Sunday 23:59:59 UTC before the new weekly candle begins.',
      },
      {
        question: `Is the ${symbol} daily close the same on every exchange?`,
        answer: `Not always. Exchanges can have different feeds and candle construction rules. DailyClose currently shows provider previous close values and links to methodology so the data definition stays transparent.`,
      },
    ];
  }

  return [
    {
      question: `What does the ${asset.name} daily close mean?`,
      answer: `${asset.name} daily close refers to the prior completed market close reference returned by the data provider. The exact market session can depend on the asset, exchange, and data convention.`,
    },
    {
      question: `What timezone matters for ${asset.name}?`,
      answer: 'For US stocks and many market proxies, Eastern Time is the most relevant market-hours timezone. Some commodities, indexes, and macro proxies may use different session or settlement conventions.',
    },
    {
      question: `Do weekends or holidays affect the ${asset.name} close?`,
      answer: 'Yes. Traditional markets can close on weekends and market holidays, so the previous close may remain unchanged until the next completed trading session.',
    },
    {
      question: `Do after-hours moves count as the ${asset.name} daily close?`,
      answer: 'Usually not for regular-session stock closes. After-hours moves can differ from the prior regular close, and DailyClose treats provider previous close values as reference data.',
    },
    {
      question: 'Where does DailyClose get the previous close?',
      answer: 'The current app shows previous close values returned by the configured market data provider. A later data phase should verify asset-specific candle and session close history.',
    },
  ];
}

function sanitizeJsonLd(obj: object): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

function SeoSection({ id, title, children }: SeoSectionProps) {
  return (
    <section id={id} className="border-t border-neutral-800 pt-6">
      <h2 className="text-2xl font-bold text-white mb-3">{title}</h2>
      <div className="text-neutral-400 space-y-3 leading-relaxed">
        {children}
      </div>
    </section>
  );
}

export async function generateMetadata({ params }: SlugPageProps): Promise<Metadata> {
  const { slug } = await params;
  const assetName = slug ? getAssetFromSlug(slug) : null;

  if (!assetName || !ASSET_MAP[assetName]) {
    return {
      title: 'Asset Not Found - DailyClose',
      description: 'The requested asset page could not be found.',
    };
  }

  const assetInfo = ASSET_MAP[assetName];
  const data = await getAssetData(assetName);
  const displayTitle = formatTitle(assetInfo.symbol, assetInfo.name);
  const formattedPrice = formatPrice(data?.price ?? null);
  const canonicalUrl = `${baseUrl}/${assetInfo.slug}`;
  const title = assetInfo.type === 'crypto'
    ? `${assetInfo.name} Daily Close Time, Price & UTC Close | DailyClose`
    : `${assetInfo.name} Daily Close Price & Market Close | DailyClose`;
  const description = getMetadataDescription(assetName);

  // FMP image CDN only resolves clean stock/ETF tickers (e.g. NVDA, SPY).
  // Index, futures, and crypto-pair symbols (^VIX, ^TNX, GC=F, BTC-USD, etc.)
  // do not have logos and would 404, breaking the OG card on those pages.
  const ogImage =
    assetInfo.type === 'stock' && /^[A-Z]+$/.test(assetInfo.symbol)
      ? `https://image.financialmodelingprep.com/stable/image?symbol=${assetInfo.symbol}`
      : null;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description: `${displayTitle} current price: ${formattedPrice}. Track previous close, session context, and DailyClose methodology.`,
      type: 'website',
      url: canonicalUrl,
      siteName: 'Daily Close',
      images: ogImage ? [ogImage] : [],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;

  if (!slug) {
    notFound();
  }

  const assetName = getAssetFromSlug(slug);

  if (!assetName || !ASSET_MAP[assetName]) {
    notFound();
  }

  const assetInfo = ASSET_MAP[assetName];
  const data = await getAssetData(assetName);
  const prevClose = data?.prevClose ?? null;
  const sessionTheme = getSessionTheme(data?.price ?? null, prevClose);
  const cardAssetType = getCardAssetType(assetInfo.type);
  const canonicalUrl = `${baseUrl}/${assetInfo.slug}`;
  const group = getAssetGroup(assetName, assetInfo.type);
  const faqItems = buildFaqItems(assetName);
  const relatedAssetKeys = getRelatedAssetKeys(assetName, assetInfo.type);
  const isCrypto = assetInfo.type === 'crypto';
  const symbol = getDisplaySymbol(assetInfo.symbol);
  const pageDescription = ASSET_DESCRIPTIONS[assetInfo.symbol] || getMetadataDescription(assetName);

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: group.name,
        item: group.schemaUrl,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: `${assetInfo.name} Daily Close`,
        item: canonicalUrl,
      },
    ],
  };

  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqItems.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(faqJsonLd) }}
      />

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

      <main className="container mx-auto px-4 py-6 md:py-8">
        <div className="max-w-5xl mx-auto">
          <nav className="text-sm text-neutral-500 mb-4" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
              </li>
              <li>/</li>
              <li>
                <Link href={group.href} className="hover:text-white transition-colors">
                  {group.name}
                </Link>
              </li>
              <li>/</li>
              <li className="text-neutral-300">{assetInfo.name} Daily Close</li>
            </ol>
          </nav>

          <section className="mb-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,440px)] lg:items-start">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl font-bold text-white">
                {assetInfo.name} Daily Close Time and Price
              </h1>

              <p className="text-lg font-medium leading-relaxed text-white">
                {isCrypto
                  ? `${assetInfo.name}'s daily close is commonly tracked at 00:00 UTC.`
                  : `${assetInfo.name}'s daily close follows the relevant market session and provider previous close reference.`}
              </p>

              {isCrypto ? (
                <p className="text-neutral-400 leading-relaxed">
                  Crypto trades 24/7 and does not have a traditional market close. Traders commonly use the UTC daily
                  candle close as the daily close reference for {assetInfo.name}. DailyClose shows current price,
                  provider previous close, countdowns, and methodology context for {symbol}.
                </p>
              ) : (
                <p className="text-neutral-400 leading-relaxed">
                  Traditional assets can be affected by exchange hours, weekends, holidays, and after-hours movement.
                  DailyClose shows current price, provider previous close, and session context while keeping methodology
                  caveats visible.
                </p>
              )}
            </div>

            <AssetCard
              name={assetInfo.name}
              price={data?.price ?? null}
              change24h={data?.change24h ?? null}
              prevClose={prevClose}
              marketStatus={sessionTheme}
              assetType={cardAssetType}
              isHero={true}
              slug={assetInfo.slug}
              timerFirst={true}
              error={!data}
            />
          </section>

          <Link
            href="/"
            className="inline-flex items-center gap-2 text-neutral-400 hover:text-white transition-colors mb-8"
          >
            <ArrowLeft size={18} />
            <span>Back to Dashboard</span>
          </Link>

          <MarketAnalysis
            assetName={assetInfo.name}
            assetType={cardAssetType}
            currentPrice={data?.price ?? null}
            prevClose={prevClose}
            marketStatus={sessionTheme}
          />

          <div className="mt-10 space-y-8">
            <SeoSection id="asset-close-context" title={`${assetInfo.name} daily close context`}>
              <p>{pageDescription}</p>
            </SeoSection>

            {isCrypto ? (
              <>
                <SeoSection id="daily-close-time" title={`What time is the ${assetInfo.name} daily close?`}>
                  <p>
                    {assetInfo.name}&apos;s daily close is commonly tracked at 00:00 UTC. That is the UTC candle
                    boundary many traders use to compare one crypto day with the next.
                  </p>
                  <p>
                    DailyClose currently displays provider previous close values alongside the UTC close timer. The
                    next data phase should verify true UTC candle-close history before adding historical close tables.
                  </p>
                </SeoSection>

                <SeoSection id="does-crypto-close" title={`Does ${assetInfo.name} ever close?`}>
                  <p>
                    No. {assetInfo.name} trades continuously across global crypto venues. There is no weekend close,
                    holiday close, or single exchange bell that defines the whole market.
                  </p>
                </SeoSection>

                <SeoSection id="utc-close" title="Why traders use the UTC daily close">
                  <p>
                    UTC gives crypto traders a neutral global timestamp. It avoids local-time confusion and lets Bitcoin,
                    Ethereum, Solana, Chainlink, and other assets share the same daily candle boundary.
                  </p>
                </SeoSection>

                <SeoSection id="daily-vs-weekly" title="Daily close vs weekly close">
                  <p>
                    The daily close helps compare one UTC day with the next. The weekly close gives a broader reference
                    for the completed UTC week and is commonly watched around Sunday 23:59:59 UTC.
                  </p>
                  <p>
                    See the <Link href="/weekly-close" className="text-blue-400 hover:text-blue-300 underline">weekly close guide</Link>{' '}
                    for more detail.
                  </p>
                </SeoSection>

                <SeoSection id="dailyclose-methodology" title="How DailyClose calculates this page">
                  <p>
                    This page uses live quote data and previous close values returned by the configured market data
                    provider, then compares current price with the provider previous close to label the session state.
                  </p>
                  <p>
                    The <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">DailyClose methodology</Link>{' '}
                    explains the current provider caveat and the planned path toward verified candle-close history.
                  </p>
                </SeoSection>
              </>
            ) : (
              <>
                <SeoSection id="market-close-meaning" title={`${assetInfo.name} market close meaning`}>
                  <p>
                    For non-crypto assets, the daily close usually refers to a completed market session or provider
                    previous close field. The exact definition can vary by exchange, instrument, and data convention.
                  </p>
                </SeoSection>

                <SeoSection id="timezone-session" title="Timezone and session caveats">
                  <p>
                    US equities commonly use Eastern Time market hours, while commodities, Treasury proxies, volatility
                    indexes, and currency proxies can follow different session or settlement conventions.
                  </p>
                </SeoSection>

                <SeoSection id="weekends-holidays" title="Weekends, holidays, and after-hours prices">
                  <p>
                    Traditional markets can close on weekends and holidays. After-hours moves may not count as the
                    regular-session close, so DailyClose treats provider previous close values as reference data.
                  </p>
                </SeoSection>

                <SeoSection id="dailyclose-methodology" title="How DailyClose calculates this page">
                  <p>
                    DailyClose compares current price with the provider previous close to label the current session as
                    bullish, bearish, or flat. See the{' '}
                    <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">methodology</Link>{' '}
                    for the current provider caveat and data verification roadmap.
                  </p>
                </SeoSection>
              </>
            )}

            <section id="related-assets" className="border-t border-neutral-800 pt-6">
              <h2 className="text-2xl font-bold text-white mb-4">
                Related {group.name.toLowerCase()} daily closes
              </h2>
              <div className="flex flex-wrap gap-3">
                {relatedAssetKeys.map((key) => {
                  const asset = ASSET_MAP[key];
                  return (
                    <Button key={key} asChild variant="outline" className="h-auto py-2 px-4">
                      <Link href={`/${asset.slug}`}>{asset.name} daily close</Link>
                    </Button>
                  );
                })}
                <Button asChild variant="outline" className="h-auto py-2 px-4">
                  <Link href="/methodology">Methodology</Link>
                </Button>
                <Button asChild variant="outline" className="h-auto py-2 px-4">
                  <Link href="/weekly-close">Weekly close</Link>
                </Button>
              </div>
            </section>

            <section id="faq" className="border-t border-neutral-800 pt-6">
              <h2 className="text-2xl font-bold text-white mb-4">{assetInfo.name} Daily Close FAQ</h2>
              <div className="space-y-4">
                {faqItems.map((item) => (
                  <div key={item.question} className="border border-neutral-800 rounded-lg bg-neutral-950/80 p-5">
                    <h3 className="text-lg font-semibold text-white mb-2">{item.question}</h3>
                    <p className="text-neutral-400 leading-relaxed">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
