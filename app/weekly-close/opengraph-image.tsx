import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Bitcoin weekly close time: 00:00 UTC Monday';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Evergreen on purpose: preview images are cached for days, and the ET time changes with daylight saving time.
export default function Image() {
  return renderOgCard({
    eyebrow: 'Bitcoin weekly close',
    title: 'The Bitcoin weekly candle closes',
    value: '00:00 UTC Monday',
    lines: ['Sunday evening in the US · live countdown in your time zone', 'Plus the last 12 BTC weekly closes'],
  });
}
