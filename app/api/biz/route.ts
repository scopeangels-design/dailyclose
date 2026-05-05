import { NextResponse } from 'next/server';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  try {
    const res = await fetch('https://a.4cdn.org/biz/catalog.json', {
      next: { revalidate: 60 },
    });
    const data = await res.json();
    return NextResponse.json(data, { headers: noindexHeaders });
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch /biz/' },
      { status: 500, headers: noindexHeaders }
    );
  }
}

