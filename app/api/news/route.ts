import { NextResponse } from 'next/server';
import { getNews } from '@/lib/news';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  const items = await getNews(10);

  if (items.length === 0) {
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 502, headers: noindexHeaders });
  }

  return NextResponse.json(items, { headers: noindexHeaders });
}
