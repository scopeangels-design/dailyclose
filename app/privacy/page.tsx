import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';
const contactEmail = 'admin@dailyclose.com';

export const metadata: Metadata = {
  title: 'Privacy Policy | DailyClose',
  description: 'How DailyClose handles analytics, voluntary email signup information, server logs, and third-party data providers.',
  alternates: {
    canonical: `${baseUrl}/privacy`,
  },
  openGraph: {
    title: 'Privacy Policy | DailyClose',
    description: 'How DailyClose handles analytics, voluntary email signup information, server logs, and third-party data providers.',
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
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Privacy Policy</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-10">
          DailyClose is a market reference site. This page explains the basic information that may be collected when
          you use the site.
        </p>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Analytics</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may use analytics tools to understand site traffic, popular pages, device types, countries,
              and general usage patterns. This helps improve the site and prioritize useful market reference pages.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Email Signup</h2>
            <p className="text-neutral-400 leading-relaxed">
              If an email signup is available and you voluntarily submit your email address, DailyClose may use that
              email to send updates related to the site. Do not submit an email address if you do not want to be
              contacted.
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
