import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';

export const metadata: Metadata = {
  title: 'About DailyClose | DailyClose',
  description: 'DailyClose is a trader-built reference site for commonly watched daily and weekly close times across crypto, stocks, commodities, and macro markets.',
  alternates: {
    canonical: `${baseUrl}/about`,
  },
  openGraph: {
    title: 'About DailyClose | DailyClose',
    description: 'DailyClose is a trader-built reference site for commonly watched daily and weekly close times across crypto, stocks, commodities, and macro markets.',
    url: `${baseUrl}/about`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'About DailyClose | DailyClose',
    description: 'A plainspoken origin story for DailyClose, a trader-built market close reference site.',
  },
};

export default function AboutPage() {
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

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">About DailyClose</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-10">
          DailyClose is a trader-built reference site for commonly watched daily and weekly close times across crypto,
          stocks, commodities, and macro markets. It exists because a simple question kept coming up in trading
          communities: when does this market close?
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Why DailyClose Exists</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                DailyClose started from a simple problem: traders kept asking when Bitcoin closed. In crypto groups,
                Telegram chats, Twitter/X threads, Reddit discussions, and trading communities, the same questions came
                up again and again: when is the Bitcoin daily close, what time does the candle close, and what does the
                daily close mean when crypto trades 24/7?
              </p>
              <p>
                The goal was never to make a complicated trading platform. The goal was to make a clear reference that
                answers the close-time question quickly.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">The Original Bitcoin Daily Close Problem</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                The founder got into crypto and trading around 2017. Back then, a lot of traders were learning market
                structure in public, and the daily candle close became a shared reference point for charts, bias, and
                discussion.
              </p>
              <p>
                DailyClose.com was available, so the domain was bought and a simple timer/reference site was built with
                help from an Upwork developer. It became something the founder used personally every day, and some early
                crypto influencers pointed people to it because the same question kept coming up.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">From a Simple Timer to a Broader Market Reference</h2>
            <p className="text-neutral-400 leading-relaxed">
              The current DailyClose rebuild expands that original idea beyond Bitcoin. More traders now move between
              crypto, stocks, commodities, yields, volatility, and macro charts, so the site now acts as a broader
              reference for daily close context and weekly close timing.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">What DailyClose Tracks Today</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose tracks current prices, previous close values from the configured market data provider, session
              state, and countdowns for assets like Bitcoin, Ethereum, Solana, Chainlink, S&amp;P 500, gold, silver,
              Treasury yield proxies, and major technology stocks.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Important Data Note</h2>
            <div className="text-neutral-400 space-y-3 leading-relaxed">
              <p>
                DailyClose is a reference site, not a broker, exchange, charting platform, or financial advisor. The
                current app shows provider previous close values and common close-time references. Those values may
                differ from exchange-specific candles, settlements, adjusted closes, or broker data.
              </p>
              <p>
                See the <Link href="/methodology" className="text-blue-400 hover:text-blue-300 underline">methodology</Link>{' '}
                for the current data definition and planned verification work.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Start Here</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/methodology">Methodology</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/weekly-close">Weekly close</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/bitcoin-daily-close">Bitcoin daily close</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/ethereum-daily-close">Ethereum daily close</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/solana-daily-close">Solana daily close</Link>
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
