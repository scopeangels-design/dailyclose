import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'How DailyClose defines daily, weekly and monthly closes';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Methodology',
    title: 'How DailyClose defines daily, weekly and monthly closes',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
