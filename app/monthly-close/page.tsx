import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { CryptoCloseCountdown } from '@/components/crypto-close-countdown';
import { CloseTimeZones } from '@/components/close-time-zones';
import { CloseHistoryTable } from '@/components/close-history-table';
import { AlertAffiliateCard } from '@/components/alert-affiliate-card';
import { getCloseHistory, getYearlyCloses, type CloseRow } from '@/lib/close-history';
import { formatZoneTime, getNextCryptoClose } from '@/lib/timer';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

// Title and copy include the current ET time, which changes with daylight saving time.
export const revalidate = 900;

function getMonthlyCloseFacts() {
  const target = getNextCryptoClose('monthly');
  return {
    target,
    et: formatZoneTime(target, 'America/New_York'),
    pt: formatZoneTime(target, 'America/Los_Angeles'),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { et, pt } = getMonthlyCloseFacts();
  const title = `Bitcoin Monthly Close Time: 00:00 UTC (${et} ET) & Close History | DailyClose`;
  const description = `Bitcoin's monthly candle closes at 00:00 UTC on the 1st: ${et} ET (${pt} PT) on the last day of the month. Live monthly, quarterly and yearly close countdowns plus BTC close history.`;

  return {
    title,
    description,
    alternates: {
      canonical: `${baseUrl}/monthly-close`,
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/monthly-close`,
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
    question: 'What time is the Bitcoin monthly close?',
    answer: 'The Bitcoin monthly close is at 00:00 UTC on the 1st of each month, the moment the last day of the month ends in UTC. In New York that is 8:00 PM ET on the last day of the month during daylight saving time and 7:00 PM ET in winter.',
  },
  {
    question: 'What is the quarterly close?',
    answer: 'The quarterly close is the monthly close that ends a quarter: 00:00 UTC on January 1, April 1, July 1 and October 1. The March, June, September and December monthly closes are also the quarterly closes.',
  },
  {
    question: 'When is the Bitcoin yearly close?',
    answer: 'The yearly close is 00:00 UTC on January 1, when the December 31 daily candle closes. In New York that is 7:00 PM ET on December 31.',
  },
  {
    question: 'Is the monthly close the same on every exchange?',
    answer: 'The time is the same on major crypto exchanges and TradingView crypto charts, which all use UTC months. The closing price can differ slightly between exchanges because each has its own order book.',
  },
  {
    question: 'When is the monthly close for stocks?',
    answer: 'For US stocks, the monthly close is the last regular trading session of the month, usually 4:00 PM ET on the last weekday that is not a market holiday.',
  },
];

function sanitizeJsonLd(obj: object): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

// Quarter-end months are March, June, September and December; change is recomputed quarter over quarter.
function toQuarterlyRows(monthly: CloseRow[]): CloseRow[] {
  const quarterEnds = monthly.filter((row) => ['03', '06', '09', '12'].includes(row.date.slice(5, 7)));
  return quarterEnds.map((row, i) => {
    const prev = quarterEnds[i + 1]?.close;
    return { ...row, changePct: prev ? ((row.close - prev) / prev) * 100 : null };
  });
}

export default async function MonthlyClosePage() {
  const { target, et, pt } = getMonthlyCloseFacts();
  const [history, yearly] = await Promise.all([getCloseHistory('BTC-USD'), getYearlyCloses('BTC-USD', 2016)]);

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
        name: 'Monthly Close',
        item: `${baseUrl}/monthly-close`,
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <nav className="text-sm text-neutral-500 mb-6" aria-label="Breadcrumb" data-track-section="breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>/</li>
            <li className="text-neutral-300">Monthly Close</li>
          </ol>
        </nav>

        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">
          Bitcoin Monthly Close Time
        </h1>

        <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 p-5 mb-8">
          <p className="text-lg md:text-xl leading-relaxed text-white">
            The Bitcoin monthly close is at <strong>00:00 UTC on the 1st</strong>, which is{' '}
            <strong>{et} ET</strong> ({pt} PT) on the last day of the month.
          </p>
          <p className="mt-2 text-neutral-300 leading-relaxed">
            Quarterly closes fall on January 1, April 1, July 1 and October 1, and the yearly close is 00:00 UTC on
            January 1. The same times apply to every crypto asset.
          </p>
        </div>

        <CryptoCloseCountdown
          kind="monthly"
          title="Next Bitcoin Monthly Close"
          description="The monthly candle closes when the last day of the month ends in UTC."
        />

        <CloseTimeZones
          kind="monthly"
          initialTargetIso={target.toISOString()}
          title="Next monthly close in your time zone"
        />

        <AlertAffiliateCard
          placement="monthly-close"
          heading="Get an alert when the monthly candle closes"
          symbol="BTC-USD"
          interval="M"
        />

        <div className="grid gap-0 md:grid-cols-2 md:gap-6">
          <CryptoCloseCountdown kind="quarterly" title="Next Quarterly Close" />
          <div id="yearly-close">
            <CryptoCloseCountdown kind="yearly" title="Next Yearly Close" />
          </div>
        </div>

        <div className="space-y-8 mb-8">
          {history && (
            <>
              <CloseHistoryTable
                id="btc-monthly-close-history"
                title="Bitcoin monthly close history"
                description="The last 12 completed BTC monthly closes, each taken at 00:00 UTC on the 1st."
                rows={history.monthly}
                period="month"
              />
              <CloseHistoryTable
                id="btc-quarterly-close-history"
                title="Bitcoin quarterly closes"
                rows={toQuarterlyRows(history.monthly)}
                period="quarter"
              />
            </>
          )}
          {yearly && (
            <CloseHistoryTable
              id="btc-yearly-close-history"
              title="Bitcoin yearly close history"
              description="BTC closes at 00:00 UTC on January 1, the end of each calendar year."
              rows={yearly}
              period="year"
            />
          )}
        </div>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Monthly Close vs Weekly Close</h2>
          <div className="text-neutral-400 space-y-3 leading-relaxed">
            <p>
              Crypto weekly candles close every Monday at 00:00 UTC, while monthly candles close on the 1st of the month
              at 00:00 UTC. When the 1st falls on a Monday, the weekly and monthly close happen at the same moment.
            </p>
            <p>
              See the{' '}
              <Link href="/weekly-close" className="text-blue-400 hover:text-blue-300 underline">
                weekly close
              </Link>{' '}
              page for the weekly countdown and recent BTC weekly closes.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Monthly Close FAQ</h2>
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
