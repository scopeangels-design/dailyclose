import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'DailyClose terms of use';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Terms',
    title: 'DailyClose terms of use',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
