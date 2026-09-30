const USER_AGENT = 'Mozilla/5.0 (compatible; DailyClose/1.0; +https://dailyclose.com)';
const SUMMARY_MAX_CHARS = 240;

// Free publisher RSS feeds: crypto first (most DailyClose traffic), then markets.
const FEEDS = [
  { site: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { site: 'Decrypt', url: 'https://decrypt.co/feed' },
  { site: 'CNBC', url: 'https://www.cnbc.com/id/10000664/device/rss/rss.html' },
];

export interface NewsItem {
  // Stable short id derived from the article URL, used for /news#id anchors
  id: string;
  title: string;
  url: string;
  site: string;
  publishedDate: string;
  summary: string;
}

function decodeEntities(value: string): string {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCharCode(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

// RSS fields can be CDATA, entity-encoded HTML, or plain text; reduce all of them to plain text.
function toPlainText(raw: string): string {
  const unwrapped = raw.trim().replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/, '$1');
  const html = decodeEntities(unwrapped);
  return decodeEntities(html.replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function readTag(item: string, tag: string): string | null {
  const match = item.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`));
  return match ? toPlainText(match[1]) : null;
}

// Publisher self-promotion and paid posts aren't news. Feeds label most of them: Decrypt uses the
// "Our Company" category and CNBC a <metadata:sponsored> flag. The title checks catch unlabeled ones.
const PROMO_CATEGORIES = /^(our company|sponsored|press releases?|partner content|paid content|advertorial)$/i;
const PROMO_TITLE = /\b(sponsored|press release|partner content|paid content)\b/i;
const SELF_PROMO_TITLE = /\b(introducing|powered by|presented by|announces|launches|join us|webinar|giveaway)\b/i;

function isPromotional(item: string, title: string, site: string): boolean {
  const categories = [...item.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/g)].map(([, raw]) => toPlainText(raw));
  if (categories.some((category) => PROMO_CATEGORIES.test(category))) return true;
  if (/<metadata:sponsored>\s*true\s*</i.test(item)) return true;
  if (PROMO_TITLE.test(title)) return true;
  return title.toLowerCase().includes(site.toLowerCase()) && SELF_PROMO_TITLE.test(title);
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max)).replace(/[,;:.\s]+$/, '')}…`;
}

function hashId(value: string): string {
  let hash = 5381;
  for (let i = 0; i < value.length; i++) hash = ((hash * 33) ^ value.charCodeAt(i)) >>> 0;
  return hash.toString(36);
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
    if (isPromotional(item, title, feed.site)) return [];
    const summary = truncate(readTag(item, 'description') ?? '', SUMMARY_MAX_CHARS);
    return [{ id: hashId(url), title, url, site: feed.site, publishedDate: published.toISOString(), summary }];
  }).slice(0, 10);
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
  const rows = (await res.json()) as { title?: string; url?: string; site?: string; publishedDate?: string; text?: string }[];
  return rows.flatMap((row) => {
    const published = new Date(row.publishedDate ?? '');
    if (!row.title || !row.url || Number.isNaN(published.getTime())) return [];
    return [{
      id: hashId(row.url),
      title: row.title,
      url: row.url,
      site: row.site ?? 'Market News',
      publishedDate: published.toISOString(),
      summary: truncate(toPlainText(row.text ?? ''), SUMMARY_MAX_CHARS),
    }];
  });
}

/** Newest headlines across the free feeds (FMP news as backup), newest first. */
export async function getNews(limit: number = 10): Promise<NewsItem[]> {
  const results = await Promise.allSettled(FEEDS.map(fetchFeed));
  let items = results.flatMap((result, i) => {
    if (result.status === 'rejected') {
      console.warn(`News feed ${FEEDS[i].site} failed:`, result.reason);
      return [];
    }
    return result.value;
  });

  if (items.length === 0) {
    try {
      items = await fetchFmpNews();
    } catch (error) {
      console.error('News Fetch Error:', error);
    }
  }

  return items.sort((a, b) => b.publishedDate.localeCompare(a.publishedDate)).slice(0, limit);
}
