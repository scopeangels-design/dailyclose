import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose disclaimer';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Disclaimer',
    title: 'DailyClose disclaimer',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
