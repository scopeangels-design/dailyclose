import { NextResponse } from 'next/server';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';

// Free publisher RSS feeds: crypto first (most DailyClose traffic), then markets.
const FEEDS = [
  { site: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { site: 'Decrypt', url: 'https://decrypt.co/feed' },
  { site: 'CNBC', url: 'https://www.cnbc.com/id/10000664/device/rss/rss.html' },
];

export interface NewsItem {
  title: string;
  url: string;
  site: string;
  publishedDate: string;
}

function decodeXml(value: string): string {
  return value
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

function readTag(item: string, tag: string): string | null {
  const match = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? decodeXml(match[1].trim()) : null;
}

async function fetchFeed(feed: (typeof FEEDS)[number]): Promise<NewsItem[]> {
  const res = await fetch(feed.url, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(5000),
    headers: { 'User-Agent': USER_AGENT },
  });
  if (!res.ok) {
    throw new Error(`${feed.site} RSS HTTP ${res.status}`);
  }

  const xml = await res.text();
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const title = readTag(item, 'title');
    const url = readTag(item, 'link');
    const published = new Date(readTag(item, 'pubDate') ?? '');
    if (!title || !url?.startsWith('https://') || Number.isNaN(published.getTime())) return [];
    return [{ title, url, site: feed.site, publishedDate: published.toISOString() }];
  });
}

// Paid backup while the FMP subscription is active.
async function fetchFmpNews(): Promise<NewsItem[]> {
  const key = process.env.FMP_API_KEY;
  if (!key) return [];
  const res = await fetch(`https://financialmodelingprep.com/stable/news/general-latest?limit=20&apikey=${key}`, {
    next: { revalidate: 300 },
    signal: AbortSignal.timeout(5000),
  });
  if (!res.ok) {
    throw new Error(`FMP news HTTP ${res.status}`);
  }
  const rows = (await res.json()) as { title?: string; url?: string; site?: string; publishedDate?: string }[];
  return rows.flatMap((row) =>
    row.title && row.url
      ? [{ title: row.title, url: row.url, site: row.site ?? 'Market News', publishedDate: row.publishedDate ?? '' }]
      : []
  );
}

export async function GET() {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  let items = results.flatMap((result, i) => {
    if (result.status === 'rejected') {
      console.warn(`News feed ${FEEDS[i].site} failed:`, result.reason);
      return [];
    }
    return result.value.slice(0, 10);
  });

  if (items.length === 0) {
    try {
      items = await fetchFmpNews();
    } catch (error) {
      console.error('News Fetch Error:', error);
    }
  }

  if (items.length === 0) {
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 502, headers: noindexHeaders });
  }

  items.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
  return NextResponse.json(items.slice(0, 20), { headers: noindexHeaders });
}
