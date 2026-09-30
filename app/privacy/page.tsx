import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';
const contactEmail = 'admin@dailyclose.com';

export const metadata: Metadata = {
  title: 'Privacy Policy | DailyClose',
  description: 'How DailyClose handles analytics, affiliate links, server logs, and third-party data providers.',
  alternates: {
    canonical: `${baseUrl}/privacy`,
  },
  openGraph: {
    title: 'Privacy Policy | DailyClose',
    description: 'How DailyClose handles analytics, affiliate links, server logs, and third-party data providers.',
    url: `${baseUrl}/privacy`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Privacy Policy | DailyClose',
    description: 'Privacy information for DailyClose users.',
  },
};

export default function PrivacyPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Privacy Policy</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-10">
          DailyClose is a market reference site. This page explains the basic information that may be collected when
          you use the site.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Analytics</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose uses Google Analytics to understand site traffic, popular pages, device types, countries,
              and general usage patterns, including which links, buttons and page sections visitors click. This
              helps improve the site and prioritize useful market reference pages.
            </p>
            <p className="text-neutral-400 leading-relaxed mt-3">
              DailyClose may also use Microsoft Clarity, which records how visitors scroll and click (heatmaps and
              session replays) to find layout and usability problems. Clarity masks sensitive text by default.
              These tools use cookies or similar technologies; you can block them in your browser settings.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Affiliate Links</h2>
            <p className="text-neutral-400 leading-relaxed">
              Some pages link to TradingView through an affiliate link. If you click one, TradingView receives the
              DailyClose affiliate ID and the page the click came from, so it can attribute sign-ups. TradingView
              handles your information under its own privacy policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Server Logs</h2>
            <p className="text-neutral-400 leading-relaxed">
              Like most websites, DailyClose or its hosting provider may keep basic server logs. These logs can include
              information such as IP address, browser type, requested URL, timestamps, and error information.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Third-Party Providers</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may use third-party data, analytics, hosting, email, or API providers. Those providers may
              process information according to their own policies and infrastructure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">External Links</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may link to Telegram, data sources, social platforms, or other external sites. DailyClose does
              not control the privacy practices of external sites.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Privacy Questions</h2>
            <p className="text-neutral-400 leading-relaxed">
              For privacy questions, email{' '}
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
