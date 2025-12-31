import { NextResponse } from 'next/server';

const FMP_API_KEY = process.env.FMP_API_KEY;
const BASE_URL = 'https://financialmodelingprep.com/api/v4';

export async function GET() {
  if (!FMP_API_KEY) {
    console.error('❌ FMP_API_KEY is MISSING in process.env!');
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    // FMP Trending Sentiment endpoint
    const url = `${BASE_URL}/social-sentiment/trending?apikey=${FMP_API_KEY}`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      console.error(`❌ FMP Sentiment API Error: Status ${response.status}`);
      const errorText = await response.text().catch(() => 'Unknown error');
      console.error(`   Error Response: ${errorText.substring(0, 200)}`);
      return NextResponse.json(
        { error: 'Failed to fetch sentiment data' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Return the sentiment data
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching sentiment:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sentiment data' },
      { status: 500 }
    );
  }
}

