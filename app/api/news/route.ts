import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // Using v3 General News (Included in Starter Plan)
  const url = `https://financialmodelingprep.com/api/v3/general_news?limit=20&apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 300 },
    });
    
    if (!res.ok) {
      throw new Error(`FMP Error: ${res.status}`);
    }
    
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}
