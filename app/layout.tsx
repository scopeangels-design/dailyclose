import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { GoogleAnalytics } from '@next/third-parties/google';
import { AnalyticsTracker } from '@/components/analytics-tracker';
import { LivePricesProvider } from '@/components/live-prices';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const baseUrl = 'https://dailyclose.com';

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "Daily Close - Your Source for Crypto and Global Market Closes",
  description: "Track daily close times, previous closes, and market session context for crypto, stocks, and macro assets.",
  alternates: {
    canonical: baseUrl,
  },
  openGraph: {
    url: baseUrl,
    siteName: 'Daily Close',
  },
  twitter: {
    card: 'summary_large_image',
  },
};

function sanitizeJsonLd(obj: object): string {
  return JSON.stringify(obj).replace(/</g, '\\u003c');
}

const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Daily Close',
  url: baseUrl,
  logo: `${baseUrl}/logo.png`,
  description: 'Track daily close times, previous closes, and market session context for cryptocurrency, stocks, and macro assets.',
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Daily Close',
  url: baseUrl,
  description: 'Your source for crypto and global market close times.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="bg-[#0a0a0a]">
      <head>
        <link rel="alternate" type="application/rss+xml" href={`${baseUrl}/api/rss`} title="Daily Close RSS" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(organizationJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: sanitizeJsonLd(websiteJsonLd) }} />
        {/* Set here rather than in metadata: pages that define their own `twitter` metadata would drop it. */}
        <meta name="twitter:site" content="@TheDailyClose" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0a0a0a]`}
      >
        <LivePricesProvider>{children}</LivePricesProvider>
        <GoogleAnalytics gaId="G-8SD53LV39V" />
        <AnalyticsTracker />
      </body>
    </html>
  );
}
