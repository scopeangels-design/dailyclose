import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // NEW STABLE ENDPOINT
  const url = `https://financialmodelingprep.com/stable/social-sentiment/trending?type=bullish&source=twitter&apikey=${FMP_API_KEY}`;

  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 }, // Cache 1 hour
    });
    
    if (!res.ok) {
      throw new Error(`FMP Error: ${res.status}`);
    }
    
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Sentiment Fetch Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sentiment' },
      { status: 500 }
    );
  }
}
