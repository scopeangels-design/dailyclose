import { NextResponse } from 'next/server';
import { getYahooFinanceData } from '@/lib/data';
import { format } from 'date-fns';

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

export async function GET() {
  try {
    // Fetch data for Bitcoin, S&P 500, DXY, and Gold
    const [btcData, spyData, dxyData, goldData] = await Promise.all([
      getYahooFinanceData('BTC-USD', true), // true = isCrypto
      getYahooFinanceData('SPY', false),
      getYahooFinanceData('DX-Y.NYB', false), // Now using FMP-compatible UUP mapping
      getYahooFinanceData('GC=F', false),
    ]);

    // Get current date in RSS format (RFC 822)
    const now = new Date();
    // Format date for display (e.g., "Mon, 29 Dec 2025")
    const displayDate = format(now, 'EEE, dd MMM yyyy');
    
    // Format RSS date in UTC (RFC 822 format: "Mon, 29 Dec 2025 00:00:00 +0000")
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const utcDate = new Date(now.toUTCString());
    const dayName = days[utcDate.getUTCDay()];
    const day = String(utcDate.getUTCDate()).padStart(2, '0');
    const month = months[utcDate.getUTCMonth()];
    const year = utcDate.getUTCFullYear();
    const hours = String(utcDate.getUTCHours()).padStart(2, '0');
    const minutes = String(utcDate.getUTCMinutes()).padStart(2, '0');
    const seconds = String(utcDate.getUTCSeconds()).padStart(2, '0');
    const rssDate = `${dayName}, ${day} ${month} ${year} ${hours}:${minutes}:${seconds} +0000`;

    // Helper function to format price
    const formatPrice = (price: number | null): string => {
      if (price === null) return 'N/A';
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(price);
    };

    // Helper function to format change percentage
    const formatChange = (change: number | null): string => {
      if (change === null) return 'N/A';
      const sign = change > 0 ? '+' : '';
      return `${sign}${change.toFixed(2)}%`;
    };

    // Get values with fallbacks
    const btcPrice = btcData?.price || null;
    const btcChange = btcData?.change24h || null;
    const btcClose = btcData?.prevClose || null;

    const spyPrice = spyData?.price || null;
    const spyChange = spyData?.change24h || null;
    const spyClose = spyData?.prevClose || null;

    const dxyPrice = dxyData?.price || null;
    const dxyChange = dxyData?.change24h || null;
    const dxyClose = dxyData?.prevClose || null;

    const goldPrice = goldData?.price || null;
    const goldChange = goldData?.change24h || null;
    const goldClose = goldData?.prevClose || null;

    // Escape XML for plain text fields
    const channelTitle = escapeXml('The Daily Close');
    const channelDescription = escapeXml('Daily market closes for Bitcoin, S&P 500, Dollar Index, and Gold');
    const itemTitle = escapeXml(`Market Close for ${displayDate}`);
    const guid = escapeXml(displayDate);

    // HTML description (inside CDATA - no escaping needed for HTML tags or &)
    const description = `<![CDATA[
        <table style="width: 100%; border-collapse: collapse; font-family: Arial, sans-serif;">
          <tr style="background-color: #f5f5f5;">
            <th style="padding: 10px; text-align: left; border-bottom: 2px solid #ddd;">Asset</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Close Price</th>
            <th style="padding: 10px; text-align: right; border-bottom: 2px solid #ddd;">Change</th>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Bitcoin</strong></td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatPrice(btcClose)}</td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatChange(btcChange)}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>S&P 500</strong></td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatPrice(spyClose)}</td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatChange(spyChange)}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>DXY</strong></td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatPrice(dxyClose)}</td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatChange(dxyChange)}</td>
          </tr>
          <tr>
            <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>Gold</strong></td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatPrice(goldClose)}</td>
            <td style="padding: 10px; text-align: right; border-bottom: 1px solid #ddd;">${formatChange(goldChange)}</td>
          </tr>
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
    <lastBuildDate>${rssDate}</lastBuildDate>
    <pubDate>${rssDate}</pubDate>
    <item>
      <title>${itemTitle}</title>
      <link>https://dailyclose.com</link>
      <guid isPermaLink="false">${guid}</guid>
      <pubDate>${rssDate}</pubDate>
      <description>${description}</description>
    </item>
  </channel>
</rss>`;

    return new NextResponse(rssXml, {
      status: 200,
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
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

