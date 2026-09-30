import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import { AlertAffiliateCard } from '@/components/alert-affiliate-card';
import { getNews } from '@/lib/news';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

export const revalidate = 300;

// Headlines and short excerpts from other publishers: useful for visitors, but not original content,
// so the page is kept out of search results to avoid thin/duplicate-content signals.
export const metadata: Metadata = {
  title: 'Crypto & Market News Today | DailyClose',
  description: 'The latest crypto and market headlines from Cointelegraph, Decrypt and CNBC, updated every few minutes.',
  alternates: {
    canonical: `${baseUrl}/news`,
  },
  robots: {
    index: false,
    follow: true,
  },
};

function formatPublished(iso: string): string {
  return new Date(iso).toLocaleString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }) + ' UTC';
}

export default async function NewsPage() {
  const items = await getNews(10);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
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

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        <nav className="text-sm text-neutral-500 mb-6" aria-label="Breadcrumb" data-track-section="breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/" className="hover:text-white transition-colors">
                Home
              </Link>
            </li>
            <li>/</li>
            <li className="text-neutral-300">News</li>
          </ol>
        </nav>

        <h1 className="text-4xl md:text-5xl font-bold mb-3 text-white">Market News</h1>
        <p className="text-neutral-400 text-lg leading-relaxed mb-8">
          The top 10 crypto and market headlines right now, from Cointelegraph, Decrypt and CNBC. Updated every few
          minutes.
        </p>

        {items.length === 0 ? (
          <p className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-6 text-neutral-400">
            News is temporarily unavailable. Please check back in a few minutes.
          </p>
        ) : (
          <ol className="space-y-4 mb-10" data-track-section="news-page">
            {items.map((item, index) => (
              <li
                key={item.id}
                id={item.id}
                className="scroll-mt-6 rounded-lg border border-neutral-800 bg-neutral-950/80 p-5 target:border-blue-500/60 target:bg-blue-500/10"
              >
                <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                  <span className="rounded bg-black/40 px-2 py-0.5 font-bold text-blue-400">
                    {index + 1}. {item.site}
                  </span>
                  <span className="text-neutral-500">{formatPublished(item.publishedDate)}</span>
                </div>
                <h2 className="text-lg md:text-xl font-semibold leading-snug text-white">{item.title}</h2>
                {item.summary && <p className="mt-2 text-sm leading-relaxed text-neutral-400">{item.summary}</p>}
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-track="news_click"
                  data-track-item={item.site}
                  className="mt-3 inline-flex text-sm font-semibold text-blue-400 hover:text-blue-300"
                >
                  Read the full story on {item.site} →
                </a>
              </li>
            ))}
          </ol>
        )}

        <AlertAffiliateCard
          placement="news"
          heading="Get an alert at the Bitcoin daily close"
          symbol="BTC-USD"
          interval="D"
        />

        <section className="mb-8" data-track-section="related">
          <h2 className="text-2xl font-bold text-white mb-4">Close times</h2>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/bitcoin-daily-close">Bitcoin daily close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/weekly-close">Weekly close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/monthly-close">Monthly close</Link>
            </Button>
            <Button asChild variant="outline" className="h-auto py-2 px-4">
              <Link href="/">All markets</Link>
            </Button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
