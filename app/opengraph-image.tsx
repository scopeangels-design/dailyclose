import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose: daily close times for crypto, stocks and macro markets';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Evergreen on purpose: preview images are cached for days, so no live prices or US-local times.
export default function Image() {
  return renderOgCard({
    eyebrow: 'Market close reference',
    title: 'Daily close times for crypto, stocks & macro',
    lines: ['Crypto daily close: 00:00 UTC · NYSE close: 4:00 PM ET', 'Live countdowns in your time zone'],
  });
}
