import { NextResponse } from 'next/server';

const noindexHeaders = {
  'X-Robots-Tag': 'noindex, nofollow',
};

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500, headers: noindexHeaders }
    );
  }

  // The STABLE General News endpoint (Required for new accounts)
  const url = `https://financialmodelingprep.com/stable/news/general-latest?limit=20&apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
    });
    
    if (!res.ok) {
      throw new Error(`FMP Error: ${res.status}`);
    }
    
    const data = await res.json();
    return NextResponse.json(data, { headers: noindexHeaders });
  } catch (error) {
    console.error('News Fetch Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500, headers: noindexHeaders }
    );
  }
}
