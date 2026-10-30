import { ASSET_MAP, getAssetFromSlug } from '@/lib/data';
import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose asset daily close time';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// No live prices or US-local times here: X and other apps cache preview images for days, so the card
// only shows facts that stay true (the close time in UTC or ET market terms).
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const assetKey = getAssetFromSlug(slug);
  const asset = assetKey ? ASSET_MAP[assetKey] : null;

  if (!asset) {
    return renderOgCard({ eyebrow: 'DailyClose', title: 'Daily close times for crypto, stocks & macro' });
  }

  const close =
    asset.type === 'crypto'
      ? { value: '00:00 UTC', line: 'Every day · live countdown in your time zone' }
      : asset.type === 'stock'
        ? { value: '4:00 PM ET', line: 'NYSE regular session · holiday-aware countdown' }
        : { value: '5:00 PM ET', line: 'Futures session close · live countdown' };

  return renderOgCard({
    eyebrow: `${asset.name} daily close`,
    title: `${asset.name} daily close time`,
    value: close.value,
    lines: [close.line, 'Previous close and live price at dailyclose.com'],
  });
}
