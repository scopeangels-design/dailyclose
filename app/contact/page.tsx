import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Footer } from '@/components/footer';
import { Logo } from '@/components/logo';
import type { Metadata } from 'next';

const baseUrl = 'https://dailyclose.com';
const contactEmail = 'admin@dailyclose.com';

export const metadata: Metadata = {
  title: 'Contact DailyClose | DailyClose',
  description: 'Contact DailyClose for feedback, corrections, data questions, partnership inquiries, or issues with daily close reference pages.',
  alternates: {
    canonical: `${baseUrl}/contact`,
  },
  openGraph: {
    title: 'Contact DailyClose | DailyClose',
    description: 'Contact DailyClose for feedback, corrections, data questions, partnership inquiries, or issues with daily close reference pages.',
    url: `${baseUrl}/contact`,
    siteName: 'Daily Close',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contact DailyClose | DailyClose',
    description: 'Feedback, corrections, data questions, partnerships, and general contact for DailyClose.',
  },
};

export default function ContactPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6">Contact DailyClose</h1>

        <p className="text-neutral-400 text-lg leading-relaxed mb-8">
          Send feedback, corrections, data questions, partnership ideas, or issues with any DailyClose reference page.
          A simple email is the best contact path for now.
        </p>

        <div className="rounded-lg border border-neutral-800 bg-neutral-950/80 p-6 mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-blue-400 mb-2">General contact</p>
          <a href={`mailto:${contactEmail}`} className="text-2xl font-bold text-white hover:text-blue-300 transition-colors">
            {contactEmail}
          </a>
        </div>

        <div className="space-y-8">
          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Feedback and Corrections</h2>
            <p className="text-neutral-400 leading-relaxed">
              If a page is confusing, a close-time explanation needs clearer wording, or an asset label looks wrong,
              please send the page URL and a short note.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Data Questions</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose currently shows market reference data from configured providers. If you notice a difference
              between DailyClose and your exchange, broker, or charting platform, include the asset, timestamp,
              timezone, and source you are comparing against.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Partnerships, API, and Widgets</h2>
            <p className="text-neutral-400 leading-relaxed">
              DailyClose may add public data feeds, embeddable widgets, or partner integrations later. For partnership
              or API-related questions, email the same address with a short description of what you want to build.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold text-white mb-3">Useful Links</h2>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/methodology">Methodology</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/disclaimer">Disclaimer</Link>
              </Button>
              <Button asChild variant="outline" className="h-auto py-2 px-4">
                <Link href="/privacy">Privacy</Link>
              </Button>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
