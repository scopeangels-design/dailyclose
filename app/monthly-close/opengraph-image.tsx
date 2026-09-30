import { getCloseHistory } from '@/lib/close-history';
import { formatAssetValue } from '@/lib/format';
import { formatZoneTime, getNextCryptoClose } from '@/lib/timer';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Bitcoin monthly, quarterly and yearly close times';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const target = getNextCryptoClose('monthly');
  const lastMonth = (await getCloseHistory('BTC-USD'))?.monthly[0];

  return renderOgCard({
    eyebrow: 'Bitcoin monthly close',
    title: 'The Bitcoin monthly candle closes',
    value: `${formatZoneTime(target, 'America/New_York')} ET`,
    lines: [
      '00:00 UTC on the 1st · last day of the month in the US',
      ...(lastMonth ? [`Last BTC monthly close: ${formatAssetValue(lastMonth.close)}`] : []),
    ],
  });
}
