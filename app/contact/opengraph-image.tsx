import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Contact DailyClose';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Contact',
    title: 'Contact DailyClose',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
