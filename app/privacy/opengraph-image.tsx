import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose privacy policy';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Privacy',
    title: 'DailyClose privacy policy',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
