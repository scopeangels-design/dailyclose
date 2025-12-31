import { NextResponse } from 'next/server';

const FMP_API_KEY = process.env.FMP_API_KEY;
const BASE_URL = 'https://financialmodelingprep.com/stable';

export async function GET() {
  if (!FMP_API_KEY) {
    console.error('❌ FMP_API_KEY is MISSING in process.env!');
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  try {
    // Use general-news endpoint instead of stock_news
    const url = `${BASE_URL}/general-news?limit=20&apikey=${FMP_API_KEY}`;
    
    const response = await fetch(url, {
      next: { revalidate: 300 }, // Cache for 5 minutes
    });

    if (!response.ok) {
      console.error(`❌ FMP News API Error: Status ${response.status}`);
      return NextResponse.json(
        { error: 'Failed to fetch news' },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    // Return the news data
    return NextResponse.json(data);
  } catch (error) {
    console.error('❌ Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

