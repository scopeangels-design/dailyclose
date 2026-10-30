import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'About DailyClose';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'About',
    title: 'About DailyClose',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
