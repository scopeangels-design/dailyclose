import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { OtherMarketWeeklyCloses } from '@/components/weekly-close-timer';
import { WeeklyCloseHero } from '@/components/weekly-close-hero';
import { CloseTimeZones } from '@/components/close-time-zones';
import { CloseHistoryTable } from '@/components/close-history-table';
import { AlertAffiliateCard } from '@/components/alert-affiliate-card';
import { getCloseHistory, getPeriodCloses } from '@/lib/close-history';
import { ASSET_MAP, getQuote } from '@/lib/data';
import { getCryptoCloseLocalTimes } from '@/lib/timer';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

// Title and copy include the current ET time, which changes with daylight saving time.
export const revalidate = 900;

function getWeeklyCloseFacts() {
  return getCryptoCloseLocalTimes('weekly');
}

export async function generateMetadata(): Promise<Metadata> {
  const { etDay, et, pt } = getWeeklyCloseFacts();
  const title = `Bitcoin Weekly Close Time: ${etDay} ${et} ET / 00:00 UTC | DailyClose`;
  const description = `Bitcoin's weekly candle closes at 00:00 UTC Monday: ${etDay} ${et} ET (${pt} PT). Live countdown, your local time, and the last 12 BTC weekly closes.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/weekly-close`,
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/weekly-close`,
      siteName: 'Daily Close',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

const faqItems = [
  {
    question: 'What time is the Bitcoin weekly close?',
    answer: 'The Bitcoin weekly close is at 00:00 UTC on Monday, the moment Sunday ends in UTC. In New York that is Sunday 8:00 PM ET during daylight saving time and Sunday 7:00 PM ET in winter.',
  },
  {
    question: 'What time is the crypto weekly close in EST and PST?',
    answer: 'In winter the weekly close is Sunday 7:00 PM EST, which is 4:00 PM PST. During US daylight saving time (mid-March to early November) it is Sunday 8:00 PM EDT, which is 5:00 PM PDT.',
  },
  {
    question: 'What time is the weekly close in the UK and Australia?',
    answer: 'In London the weekly close is 1:00 AM Monday during British Summer Time and midnight (00:00) Monday in winter. In Sydney it is 10:00 AM Monday from early April to early October and 11:00 AM Monday during Australian daylight time (early October to early April).',
  },
  {
    question: 'When does the weekly candle close on Binance, Coinbase and TradingView?',
    answer: 'Crypto weekly candles on major exchanges and TradingView crypto charts run Monday to Sunday in UTC, so the weekly candle closes at 00:00 UTC on Monday and the new weekly candle opens at the same moment.',
  },
  {
    question: 'Do stocks and crypto have the same weekly close?',
    answer: 'No. Crypto trades continuously and closes its weekly candle at 00:00 UTC Monday. US stocks close the week at the last regular session of the week, usually Friday 4:00 PM ET, and futures such as gold and oil close Friday 5:00 PM ET.',
  },
  {
    question: 'Is the weekly close a trading signal?',
    answer: 'No. DailyClose treats weekly close values as reference data, not predictions, recommendations, or trading signals.',
  },
];

function sanitizeJsonLd(obj: object): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export default async function WeeklyClosePage() {
  const { target, etDay, et, pt } = getWeeklyCloseFacts();
  const [history, periodCloses, btc] = await Promise.all([
    getCloseHistory('BTC-USD'),
    getPeriodCloses(ASSET_MAP.bitcoin),
    getQuote('BTC-USD', true),
  ]);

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
        name: 'Weekly Close',
        item: `${baseUrl}/weekly-close`,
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

      <main className="container mx-auto px-4 py-4 md:py-8 max-w-4xl">
        <nav className="text-sm text-neutral-500 mb-3 md:mb-6" aria-label="Breadcrumb" data-track-section="breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>/</li>
            <li className="text-neutral-300">Weekly Close</li>
          </ol>
        </nav>

        <h1 className="text-3xl md:text-5xl font-bold mb-2 md:mb-4 text-white">
          Bitcoin Weekly Close Time
        </h1>

        <p className="text-base md:text-xl leading-snug text-neutral-200 mb-4 md:mb-6">
          The Bitcoin weekly close is at <strong className="text-white">00:00 UTC on Monday</strong>, which is{' '}
          <strong className="text-white">{etDay} {et} ET</strong> ({pt} PT).
        </p>

        <WeeklyCloseHero
          initialPrice={btc?.price ?? null}
          initialMarketTime={btc?.marketTime ?? null}
          periodCloses={periodCloses}
          fallbackCloseText={`${etDay} ${et} ET`}
          nextCloseIso={target.toISOString()}
        />

        <div className="text-neutral-400 leading-relaxed space-y-3 mb-8">
          <p>
            That is when the weekly candle closes on Coinbase, Binance and TradingView crypto charts. It is the same for
            Ethereum, Solana, XRP and every other crypto asset.
          </p>
          <p>
            The weekly close is the price reference traders use when one market week ends and the next begins. Crypto
            uses the end of the UTC week, while stocks and futures close the week on Friday.
          </p>
        </div>

        <CloseTimeZones
          kind="weekly"
          initialTargetIso={target.toISOString()}
          title="Next weekly close in your time zone"
        />

        <OtherMarketWeeklyCloses />

        <AlertAffiliateCard
          placement="weekly-close"
          heading="Get an alert when the weekly candle closes"
          symbol="BTC-USD"
          interval="W"
        />

        {history && (
          <div className="mb-8">
            <CloseHistoryTable
              id="btc-weekly-close-history"
              title="Bitcoin weekly close history"
              description="The last 12 completed BTC weekly closes, each taken at 00:00 UTC Monday."
              rows={history.weekly}
              period="week"
            />
          </div>
        )}

        <section className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-3">Crypto Weekly Close</h2>
          <p className="text-neutral-400 leading-relaxed">
            Because crypto trades 24/7, there is no traditional market close. Bitcoin, Ethereum, Solana, Chainlink,
            and other crypto assets are tracked against UTC candle boundaries. The weekly candle runs from Monday
            00:00 UTC to the next Monday 00:00 UTC, so the weekly close lands on Sunday evening in the Americas and
            Monday morning in Asia and Australia.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Daily Close vs Weekly Close</h2>
          <div className="text-neutral-400 space-y-3 leading-relaxed">
            <p>
              The daily close helps traders compare price action from one day to the next. The weekly close zooms out
              and gives a broader reference for trend, momentum, and important price levels.
            </p>
            <p>
              The last daily close of the week and the weekly close are the same moment: Sunday&apos;s daily candle
              closes at 00:00 UTC Monday together with the weekly candle. For month-end timing, see the{' '}
              <Link href="/monthly-close" className="text-blue-400 hover:text-blue-300 underline">
                monthly close
              </Link>
              .
            </p>
          </div>
        </section>

        <section className="mb-8" data-track-section="related">
          <h2 className="text-2xl font-bold text-white mb-4">Popular Close Pages</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/bitcoin-daily-close">Bitcoin daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/monthly-close">Monthly close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/ethereum-daily-close">Ethereum daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/solana-daily-close">Solana daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/methodology">DailyClose methodology</Link>
            </Button>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Weekly Close FAQ</h2>
          <div className="space-y-4">
            {faqItems.map((item) => (
              <div key={item.question} className="border border-neutral-800 rounded-lg bg-neutral-950/80 p-5">
                <h3 className="text-lg font-semibold text-white mb-2">{item.question}</h3>
                <p className="text-neutral-400 leading-relaxed">{item.answer}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
