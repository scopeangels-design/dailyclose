import { getQuote } from '@/lib/data';
import { formatAssetValue } from '@/lib/format';
import { formatZoneTime, getNextCryptoClose } from '@/lib/timer';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose: daily close times for crypto, stocks and macro markets';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const btc = await getQuote('BTC-USD', true);
  const et = formatZoneTime(getNextCryptoClose('daily'), 'America/New_York');

  return renderOgCard({
    eyebrow: 'Market close reference',
    title: 'Daily close times for crypto, stocks & macro',
    lines: [
      `Crypto daily close: 00:00 UTC (${et} ET) · NYSE close: 4:00 PM ET`,
      ...(btc ? [`Bitcoin now: ${formatAssetValue(btc.price)}`] : []),
    ],
  });
}
