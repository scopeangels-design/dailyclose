import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { WeeklyCloseTimer } from '@/components/weekly-close-timer';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

export const metadata: Metadata = {
  title: 'Weekly Close Time for Crypto & Markets | DailyClose',
  description: 'Learn what the weekly close means, when crypto traders commonly track the UTC weekly close, and how weekly close timing differs across markets.',
  alternates: {
    canonical: `${baseUrl}/weekly-close`,
  },
  openGraph: {
    title: 'Weekly Close Time for Crypto & Markets | DailyClose',
    description: 'Learn what the weekly close means, when crypto traders commonly track the UTC weekly close, and how weekly close timing differs across markets.',
    url: `${baseUrl}/weekly-close`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Weekly Close Time for Crypto & Markets | DailyClose',
    description: 'Learn what the weekly close means and how crypto weekly close timing works in UTC.',
  },
};

const faqItems = [
  {
    question: 'What is the weekly close?',
    answer: 'The weekly close is the closing price reference for a completed weekly period. Traders use it to compare the current week with the prior week and to identify broader market bias.',
  },
  {
    question: 'What time is the crypto weekly close?',
    answer: 'Crypto traders commonly track the weekly close at the end of the UTC week, around Sunday 23:59:59 UTC before the new UTC week begins.',
  },
  {
    question: 'Do stocks and crypto have the same weekly close?',
    answer: 'No. Crypto trades continuously and is commonly tracked on UTC boundaries, while stocks depend on exchange sessions, weekends, and market holidays.',
  },
  {
    question: 'Is the weekly close a trading signal?',
    answer: 'No. DailyClose treats weekly close values as reference data, not predictions, recommendations, or trading signals.',
  },
];

function sanitizeJsonLd(obj: object): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

export default function WeeklyClosePage() {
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <nav className="text-sm text-neutral-500 mb-6" aria-label="Breadcrumb">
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

        <h1 className="text-4xl md:text-5xl font-bold mb-6 text-white">
          Weekly Close Time for Crypto & Markets
        </h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-8">
          The weekly close is the price reference traders use when one market week ends and the next begins. Crypto
          traders commonly track the end of the UTC week, while stocks and macro assets depend on exchange sessions,
          weekends, and holidays.
        </p>

        <WeeklyCloseTimer />

        <section className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-6 mb-8">
          <h2 className="text-2xl font-bold text-white mb-3">Crypto Weekly Close</h2>
          <p className="text-neutral-400 leading-relaxed">
            Because crypto trades 24/7, there is no traditional market close. Bitcoin, Ethereum, Solana, Chainlink,
            and other crypto assets are commonly tracked against UTC candle boundaries. For weekly context, traders
            usually watch the end of the UTC week before the new weekly candle begins.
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
              DailyClose shows daily, weekly, and monthly countdowns in the market dashboard. The current Phase 1 app
              still uses provider previous close values for price cards, so historical weekly close tables should wait
              for the data verification phase.
            </p>
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">Popular Weekly Close Pages</h2>
          <div className="flex flex-wrap gap-3">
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
