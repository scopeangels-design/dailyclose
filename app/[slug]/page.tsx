import type { ReactNode } from 'react';
import { AssetCard } from '@/components/asset-card';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { MarketAnalysis } from '@/components/market-analysis';
import { CloseTimeZones } from '@/components/close-time-zones';
import { CloseHistoryTable } from '@/components/close-history-table';
import { AlertAffiliateCard } from '@/components/alert-affiliate-card';
import { getAssetData, ASSET_MAP, getAssetFromSlug } from '@/lib/data';
import { getCloseHistory } from '@/lib/close-history';
import { formatZoneTime, getNextCryptoClose } from '@/lib/timer';
import { formatAssetValue } from '@/lib/format';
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

type AssetType = 'crypto' | 'stock' | 'forex' | 'commodity';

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

function formatValue(assetKey: string, value: number | null): string {
  return value === null ? 'unavailable' : formatAssetValue(value, ASSET_MAP[assetKey]);
}

// The crypto daily close in US time zones, e.g. { et: '8 PM', pt: '5 PM' } (changes with daylight saving time).
function getCryptoCloseTimes() {
  const target = getNextCryptoClose('daily');
  return {
    target,
    et: formatZoneTime(target, 'America/New_York'),
    pt: formatZoneTime(target, 'America/Los_Angeles'),
  };
}

function getAssetGroup(assetKey: string, assetType: AssetType) {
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

function getRelatedAssetKeys(assetKey: string, assetType: AssetType) {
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

function getMetadataDescription(assetKey: string, prevClose: number | null): string {
  const asset = ASSET_MAP[assetKey];
  const symbol = getDisplaySymbol(asset.symbol);

  if (asset.type === 'crypto') {
    const { et, pt } = getCryptoCloseTimes();
    const lastClose = prevClose === null ? '' : ` Last close ${formatValue(assetKey, prevClose)}.`;
    return `${asset.name}'s daily candle closes at 00:00 UTC (${et} ET, ${pt} PT). Live countdown and the last 30 daily and 12 weekly ${symbol} closes.${lastClose}`;
  }

  return `${asset.name} daily close price, current price vs previous close, market close countdown, session caveats, and DailyClose methodology.`;
}

function buildFaqItems(assetKey: string): FaqItem[] {
  const asset = ASSET_MAP[assetKey];
  const symbol = getDisplaySymbol(asset.symbol);

  if (asset.type === 'crypto') {
    return [
      {
        question: `What time is the ${asset.name} daily close?`,
        answer: `${asset.name}'s daily close is at 00:00 UTC, when one UTC daily candle ends and the next begins. That is 8:00 PM ET during US daylight saving time and 7:00 PM ET in winter.`,
      },
      {
        question: `What time is the ${symbol} daily close in EST and PST?`,
        answer: 'In winter the crypto daily close is 7:00 PM EST, which is 4:00 PM PST. During US daylight saving time (mid-March to early November) it is 8:00 PM EDT, which is 5:00 PM PDT.',
      },
      {
        question: `Does ${asset.name} close on weekends?`,
        answer: `No. ${asset.name} trades 24/7, including weekends and holidays. Traders still use daily and weekly UTC candle boundaries to create consistent reference points.`,
      },
      {
        question: 'What is the weekly close?',
        answer: 'The crypto weekly candle closes at 00:00 UTC on Monday, the end of Sunday in UTC. That is Sunday 8:00 PM ET during daylight saving time and 7:00 PM ET in winter.',
      },
      {
        question: `Is the ${symbol} daily close the same on every exchange?`,
        answer: `The time is the same on major exchanges because they use UTC candles, but the closing price can differ slightly between exchanges. DailyClose shows Coinbase ${symbol}-USD daily candle closes.`,
      },
    ];
  }

  return [
    {
      question: `What does the ${asset.name} daily close mean?`,
      answer: `${asset.name} daily close refers to the last completed market session close. The exact session can depend on the asset, exchange, and data convention.`,
    },
    {
      question: `What timezone matters for ${asset.name}?`,
      answer: 'For US stocks and many market proxies, Eastern Time is the most relevant market-hours timezone. Some commodities, indexes, and macro proxies may use different session or settlement conventions.',
    },
    {
      question: `Do weekends or holidays affect the ${asset.name} close?`,
      answer: 'Yes. Traditional markets close on weekends and market holidays, so the previous close stays unchanged until the next completed trading session. DailyClose countdowns account for NYSE holidays and early closes.',
    },
    {
      question: `Do after-hours moves count as the ${asset.name} daily close?`,
      answer: 'Usually not for regular-session stock closes. After-hours moves can differ from the prior regular close, and DailyClose compares against the previous regular-session close.',
    },
    {
      question: 'Where does DailyClose get the previous close?',
      answer: 'Prices and previous closes come from public market data feeds and are refreshed about every minute. See the DailyClose methodology for sources and caveats.',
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
  const formattedPrice = formatValue(assetName, data?.price ?? null);
  const canonicalUrl = `${baseUrl}/${assetInfo.slug}`;
  const title = assetInfo.type === 'crypto'
    ? `${assetInfo.name} Daily Close Time: 00:00 UTC (${getCryptoCloseTimes().et} ET) & Close History | DailyClose`
    : `${assetInfo.name} Daily Close Price & Market Close | DailyClose`;
  const description = getMetadataDescription(assetName, data?.prevClose ?? null);

  // The share image comes from ./opengraph-image.tsx.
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
  const isCrypto = assetInfo.type === 'crypto';
  const [data, history] = await Promise.all([
    getAssetData(assetName),
    isCrypto ? getCloseHistory(assetInfo.symbol) : Promise.resolve(null),
  ]);
  const prevClose = data?.prevClose ?? null;
  const sessionTheme = getSessionTheme(data?.price ?? null, prevClose);
  const canonicalUrl = `${baseUrl}/${assetInfo.slug}`;
  const group = getAssetGroup(assetName, assetInfo.type);
  const faqItems = buildFaqItems(assetName);
  const relatedAssetKeys = getRelatedAssetKeys(assetName, assetInfo.type);
  const symbol = getDisplaySymbol(assetInfo.symbol);
  const pageDescription = ASSET_DESCRIPTIONS[assetInfo.symbol] || getMetadataDescription(assetName, prevClose);
  const closeTimes = isCrypto ? getCryptoCloseTimes() : null;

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

      <main className="container mx-auto px-4 py-6 md:py-8">
        <div className="max-w-5xl mx-auto">
          <nav className="text-sm text-neutral-500 mb-4" aria-label="Breadcrumb" data-track-section="breadcrumb">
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
                {closeTimes
                  ? `${assetInfo.name}'s daily close is at 00:00 UTC, which is ${closeTimes.et} ET (${closeTimes.pt} PT).`
                  : `${assetInfo.name}'s daily close follows the relevant market session close.`}
              </p>

              {isCrypto ? (
                <p className="text-neutral-400 leading-relaxed">
                  Crypto trades 24/7 and does not have a traditional market close. Traders use the UTC daily candle
                  close as the daily close reference for {assetInfo.name}. DailyClose shows the current price, the last
                  UTC daily close, a live countdown and recent {symbol} close history.
                </p>
              ) : (
                <p className="text-neutral-400 leading-relaxed">
                  Traditional assets can be affected by exchange hours, weekends, holidays, and after-hours movement.
                  DailyClose shows current price, previous close, and session context while keeping methodology
                  caveats visible.
                </p>
              )}
            </div>

            <AssetCard
              name={assetInfo.name}
              price={data?.price ?? null}
              prevClose={prevClose}
              marketStatus={sessionTheme}
              assetType={assetInfo.type}
              isHero={true}
              slug={assetInfo.slug}
              timerFirst={true}
              source={data?.source}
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

          {closeTimes && (
            <>
              <CloseTimeZones
                kind="daily"
                initialTargetIso={closeTimes.target.toISOString()}
                title={`Next ${assetInfo.name} daily close in your time zone`}
              />
              <AlertAffiliateCard
                placement={assetInfo.slug}
                heading={`Get an alert when ${symbol} hits your level`}
                symbol={assetInfo.symbol}
                interval="D"
              />
            </>
          )}

          <MarketAnalysis
            assetName={assetInfo.name}
            assetType={assetInfo.type}
            currentPriceText={formatValue(assetName, data?.price ?? null)}
            prevCloseText={formatValue(assetName, prevClose)}
            marketStatus={sessionTheme}
          />

          <div className="mt-10 space-y-8">
            {history && (
              <>
                <CloseHistoryTable
                  id="daily-close-history"
                  title={`${assetInfo.name} daily close history`}
                  description={`The last 30 completed ${symbol} daily closes at 00:00 UTC.`}
                  rows={history.daily}
                  period="day"
                />
                <CloseHistoryTable
                  id="weekly-close-history"
                  title={`${assetInfo.name} weekly close history`}
                  description={`The last 12 completed ${symbol} weekly closes at 00:00 UTC Monday.`}
                  rows={history.weekly}
                  period="week"
                />
              </>
            )}

            <SeoSection id="asset-close-context" title={`${assetInfo.name} daily close context`}>
              <p>{pageDescription}</p>
            </SeoSection>

            {isCrypto ? (
              <>
                <SeoSection id="daily-close-time" title={`What time is the ${assetInfo.name} daily close?`}>
                  <p>
                    {assetInfo.name}&apos;s daily close is at 00:00 UTC. That is the UTC candle boundary traders use
                    to compare one crypto day with the next. In New York it is 8:00 PM ET during daylight saving time
                    and 7:00 PM ET in winter.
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
                    for the completed UTC week and happens at 00:00 UTC on Monday.
                  </p>
                  <p>
                    See the <Link href="/weekly-close" className="text-blue-400 hover:text-blue-300 underline">weekly close guide</Link>{' '}
                    and the <Link href="/monthly-close" className="text-blue-400 hover:text-blue-300 underline">monthly close</Link>{' '}
                    for more detail.
                  </p>
                </SeoSection>

                <SeoSection id="dailyclose-methodology" title="How DailyClose calculates this page">
                  <p>
                    Prices and closes on this page come from Coinbase {symbol}-USD daily candles. The previous close is
                    the close of the last completed UTC day, and the session state compares the current price with it.
                  </p>
                  <p>
                    The <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">DailyClose methodology</Link>{' '}
                    explains data sources and backup feeds.
                  </p>
                </SeoSection>
              </>
            ) : (
              <>
                <SeoSection id="market-close-meaning" title={`${assetInfo.name} market close meaning`}>
                  <p>
                    For non-crypto assets, the daily close usually refers to a completed market session. The exact
                    definition can vary by exchange, instrument, and data convention.
                  </p>
                </SeoSection>

                <SeoSection id="timezone-session" title="Timezone and session caveats">
                  <p>
                    US equities use Eastern Time market hours, closing at 4:00 PM ET (1:00 PM ET on early-close days).
                    Commodity futures and the Dollar Index follow a near-24-hour session that closes at 5:00 PM ET.
                  </p>
                </SeoSection>

                <SeoSection id="weekends-holidays" title="Weekends, holidays, and after-hours prices">
                  <p>
                    Traditional markets close on weekends and holidays. After-hours moves may not count as the
                    regular-session close, so DailyClose compares against the previous regular-session close.
                  </p>
                </SeoSection>

                <SeoSection id="dailyclose-methodology" title="How DailyClose calculates this page">
                  <p>
                    DailyClose compares current price with the previous close to label the current session as
                    bullish, bearish, or flat. See the{' '}
                    <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">methodology</Link>{' '}
                    for data sources and caveats.
                  </p>
                </SeoSection>
              </>
            )}

            <section id="related-assets" className="border-t border-neutral-800 pt-6" data-track-section="related">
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
                <Button asChild variant="outline" className="h-auto py-2 px-4">
                  <Link href="/monthly-close">Monthly close</Link>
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
