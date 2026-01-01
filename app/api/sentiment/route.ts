import { NextResponse } from 'next/server';

export async function GET() {
  const FMP_API_KEY = process.env.FMP_API_KEY;
  
  if (!FMP_API_KEY) {
    return NextResponse.json(
      { error: 'Server configuration error' },
      { status: 500 }
    );
  }

  // FMP Social Sentiment endpoint - try v4 first
  // Note: This endpoint may require a higher subscription tier
  const url = `https://financialmodelingprep.com/api/v4/social-sentiment/trending?apikey=${FMP_API_KEY}`;
  
  try {
    const res = await fetch(url, {
      next: { revalidate: 3600 }, // Cache 1 hour
    });
    
    const response = await res;
    
    if (!response.ok) {
      // If endpoint doesn't exist or requires premium, return empty array
      if (response.status === 404 || response.status === 402 || response.status === 403) {
        console.warn(`⚠️ FMP Sentiment API not available (${response.status}) - may require premium subscription`);
        return NextResponse.json([]); // Return empty array so UI doesn't break
      }
      
      const errorText = await response.text().catch(() => '');
      console.error(`FMP Sentiment API Error ${response.status}:`, errorText.substring(0, 200));
      return NextResponse.json([]); // Return empty array on error
    }
    
    const data = await response.json();
    return NextResponse.json(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error('Sentiment Fetch Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sentiment' },
      { status: 500 }
    );
  }
}
