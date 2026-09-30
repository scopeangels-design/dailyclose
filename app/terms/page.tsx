import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';
const contactEmail = 'admin@dailyclose.com';

export const metadata: Metadata = {
  title: 'Terms of Use | DailyClose',
  description: 'Simple terms for using DailyClose, including informational use, market data limitations, no warranty, external links, and user responsibility.',
  alternates: {
    canonical: `${baseUrl}/terms`,
  },
  openGraph: {
    title: 'Terms of Use | DailyClose',
    description: 'Simple terms for using DailyClose, including informational use, market data limitations, no warranty, external links, and user responsibility.',
    url: `${baseUrl}/terms`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Terms of Use | DailyClose',
    description: 'Simple terms for using DailyClose.',
  },
};

export default function TermsPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Terms of Use</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-10">
          These terms are intentionally simple. By using DailyClose, you agree to use it as a market reference site and
          to verify any important data before making decisions.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Use of the Site</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose is provided as a reference tool for daily close times, weekly close context, current prices,
              and provider previous close values. You may use the site for personal research and general market
              reference.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Informational Purposes</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose is for informational and educational purposes only. Nothing on the site is financial,
              investment, trading, legal, or tax advice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">No Warranty</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose is provided as-is and as-available. The site may be unavailable, delayed, inaccurate,
              incomplete, or changed without notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Market Data Limitations</h2>
            <p className="text-neutral-400 leading-relaxed">
              Market data can differ across exchanges, brokers, charting platforms, sessions, settlements, and data
              providers. DailyClose does not guarantee that any displayed price, close value, timer, or session label
              matches the value used by your broker, exchange, or data provider.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">User Responsibility</h2>
            <p className="text-neutral-400 leading-relaxed">
              You are responsible for your own decisions, research, trades, risk management, and tax or legal
              obligations. Verify important information independently before acting.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">External Links</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may link to third-party sites, communities, data sources, or tools. Those sites are not
              controlled by DailyClose, and their content or practices may change.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Changes to the Site</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may add, remove, or change pages, assets, features, data providers, wording, or these terms at
              any time.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Contact</h2>
            <p className="text-neutral-400 leading-relaxed">
              For questions about these terms, email{' '}
              <a href={`mailto:${contactEmail}`} className="text-blue-400 hover:text-blue-300 underline">
                {contactEmail}
              </a>
              .
            </p>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
