import { NextResponse } from 'next/server';
import { ASSET_MAP } from '@/lib/asset-map';
import { cacheUntilClose } from '@/lib/close-day';
import { getLastClose } from '@/lib/close-history';
import { formatAssetValue, formatChangePct } from '@/lib/format';

/**
 * Escape XML special characters to prevent parsing errors
 */
function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/'/g, '&apos;')
    .replace(/"/g, '&quot;');
}

const FEED_ASSETS = [
  { key: 'bitcoin', label: 'Bitcoin' },
  { key: 'spy', label: 'SPY (S&P 500 ETF)' },
  { key: 'dxy', label: 'DXY' },
  { key: 'gold', label: 'Gold' },
];

// "Mon, 21 Dec 2026" for a 'yyyy-MM-dd' day
function formatDay(day: string): string {
  return new Date(`${day}T00:00:00Z`).toUTCString().slice(0, 16);
}

export async function GET() {
  try {
    // One item per UTC day, published at the Bitcoin daily close. Every row is a completed close with the
    // change from the close before it, never a mix of an old close and the current price.
    const btc = await getLastClose(ASSET_MAP.bitcoin);
    if (!btc) throw new Error('No Bitcoin daily close available');
    const closes = await Promise.all(FEED_ASSETS.map(({ key }) => getLastClose(ASSET_MAP[key], btc.date)));

    const displayDate = formatDay(btc.date);
    const publishedAt = new Date(Date.parse(`${btc.date}T00:00:00Z`) + 86_400_000).toUTCString().replace('GMT', '+0000');

    const cell = 'padding: 10px; border-bottom: 1px solid #ddd;';
    const rows = FEED_ASSETS.map(({ key, label }, i) => {
      const last = closes[i];
      return `
          <tr>
            <td style="${cell}"><strong>${label}</strong></td>
            <td style="${cell}">${last ? formatDay(last.date) : 'N/A'}</td>
            <td style="${cell} text-align: right;">${last ? formatAssetValue(last.close, ASSET_MAP[key]) : 'N/A'}</td>
            <td style="${cell} text-align: right;">${last && last.changePct !== null ? formatChangePct(last.changePct) : 'N/A'}</td>
          </tr>`;
    }).join('');

    // Escape XML for plain text fields
    const channelTitle = escapeXml('The Daily Close');
    const channelDescription = escapeXml('Daily market closes for Bitcoin, SPY (S&P 500 ETF), Dollar Index, and Gold');
    const itemTitle = escapeXml(`Market Close for ${displayDate}`);
    const guid = `daily-close-${btc.date}`;

    // HTML description (inside CDATA - no escaping needed for HTML tags or &)
    const description = `<![CDATA[
        <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
          <tr style="background-color: #f5f5f5;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Asset</th>
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Session</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Close Price</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Change</th>
          </tr>${rows}
        </table>
        <p style="margin-top: 20px; text-align: center;">
          <a href="https://dailyclose.com" style="color: #0066cc; text-decoration: none;">Visit The Daily Close</a>
        </p>
      ]]>`;

    // Generate RSS XML
    const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${channelTitle}</title>
    <link>https://dailyclose.com</link>
    <description>${channelDescription}</description>
    <language>en-us</language>
    <lastBuildDate>${publishedAt}</lastBuildDate>
    <pubDate>${publishedAt}</pubDate>
    <item>
      <title>${itemTitle}</title>
      <link>https://dailyclose.com</link>
      <guid isPermaLink="false">${guid}</guid>
      <pubDate>${publishedAt}</pubDate>
      <description>${description}</description>
    </item>
  </channel>
</rss>`;

    return new NextResponse(rssXml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'Cache-Control': cacheUntilClose(3600, 86_400),
      },
    });
  } catch (error) {
    console.error('[RSS] Error generating feed:', error);
    
    // Return a minimal RSS feed on error (with escaped XML)
    const errorTitle = escapeXml('The Daily Close');
    const errorDescription = escapeXml('Daily market closes for Bitcoin, S&P 500, and Dollar Index');
    const errorItemTitle = escapeXml('Error Loading Data');
    const errorItemDescription = escapeXml('Unable to fetch market data at this time. Please try again later.');
    
    const errorRss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${errorTitle}</title>
    <link>https://dailyclose.com</link>
    <description>${errorDescription}</description>
    <item>
      <title>${errorItemTitle}</title>
      <description>${errorItemDescription}</description>
    </item>
  </channel>
</rss>`;

    return new NextResponse(errorRss, {
      status: 500,
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
      },
    });
  }
}

