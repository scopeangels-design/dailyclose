import { getCloseHistory } from '@/lib/close-history';
import { formatAssetValue } from '@/lib/format';
import { formatZoneTime, formatZoneWeekday, getNextCryptoClose } from '@/lib/timer';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Bitcoin weekly close time in ET and UTC';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image() {
  const target = getNextCryptoClose('weekly');
  const lastWeek = (await getCloseHistory('BTC-USD'))?.weekly[0];

  return renderOgCard({
    eyebrow: 'Bitcoin weekly close',
    title: 'The Bitcoin weekly candle closes',
    value: `${formatZoneWeekday(target, 'America/New_York')} ${formatZoneTime(target, 'America/New_York')} ET`,
    lines: [
      '00:00 UTC Monday · live countdown in your time zone',
      ...(lastWeek ? [`Last BTC weekly close: ${formatAssetValue(lastWeek.close)}`] : []),
    ],
  });
}
