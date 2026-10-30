import { OG_CONTENT_TYPE, OG_SIZE, renderOgCard } from '@/lib/og';

export const alt = 'Top crypto and market headlines';
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgCard({
    eyebrow: 'Market news',
    title: 'Top crypto and market headlines',
    lines: ['Daily close times for crypto, stocks & macro'],
  });
}
