import { ASSET_MAP, getAssetData, getAssetFromSlug } from '@/lib/data';
import { formatAssetValue } from '@/lib/format';
import { formatZoneTime, getNextCryptoClose } from '@/lib/timer';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose asset daily close price and close time';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const revalidate = 3600;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const assetKey = getAssetFromSlug(slug);
  const asset = assetKey ? ASSET_MAP[assetKey] : null;

  if (!assetKey || !asset) {
    return renderOgCard({ eyebrow: 'DailyClose', title: 'Daily close times for crypto, stocks & macro' });
  }

  const data = await getAssetData(assetKey);
  const closeLine =
    asset.type === 'crypto'
      ? `Daily close: 00:00 UTC (${formatZoneTime(getNextCryptoClose('daily'), 'America/New_York')} ET)`
      : asset.type === 'stock'
        ? 'Daily close: 4:00 PM ET (NYSE)'
        : 'Daily session close: 5:00 PM ET';

  return renderOgCard({
    eyebrow: `${asset.name} daily close`,
    title: `${asset.name} Daily Close Time & Price`,
    value: data ? formatAssetValue(data.price, asset) : undefined,
    changePct: data?.change24h ?? null,
    lines: [
      closeLine,
      ...(data?.prevClose ? [`Previous close: ${formatAssetValue(data.prevClose, asset)}`] : []),
    ],
  });
}
