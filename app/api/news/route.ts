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
      const errorText = await response.text().catch(() => '');
      console.error(`❌ FMP News API Error: Status ${response.status}`);
      console.error(`   Error Response: ${errorText.substring(0, 200)}`);
      
      // Try alternative endpoint if general-news fails
      if (response.status === 404) {
        console.log('⚠️ general-news endpoint not found, trying stock_news...');
        const altUrl = `${BASE_URL}/stock_news?limit=20&apikey=${FMP_API_KEY}`;
        const altResponse = await fetch(altUrl, {
          next: { revalidate: 300 },
        });
        
        if (altResponse.ok) {
          const altData = await altResponse.json();
          return NextResponse.json(Array.isArray(altData) ? altData : []);
        }
      }
      
      return NextResponse.json([]); // Return empty array instead of error
    }

    const data = await response.json();
    
    // FMP general-news returns an array of news items
    // Map to expected format if needed
    if (Array.isArray(data)) {
      return NextResponse.json(data);
    }
    
    // If it's an object with a data property, extract it
    if (data && Array.isArray(data.data)) {
      return NextResponse.json(data.data);
    }
    
    // Return empty array if structure is unexpected
    console.warn('⚠️ Unexpected FMP news response structure:', typeof data);
    return NextResponse.json([]);
  } catch (error) {
    console.error('❌ Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news' },
      { status: 500 }
    );
  }
}

