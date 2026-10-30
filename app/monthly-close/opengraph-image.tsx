import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Bitcoin monthly close time: 00:00 UTC on the 1st';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

// Evergreen on purpose: preview images are cached for days, and the ET time changes with daylight saving time.
export default function Image() {
  return renderOgCard({
    eyebrow: 'Bitcoin monthly close',
    title: 'The Bitcoin monthly candle closes',
    value: '00:00 UTC on the 1st',
    lines: ['Evening of the last day of the month in the US', 'Monthly, quarterly & yearly close countdowns'],
  });
}
